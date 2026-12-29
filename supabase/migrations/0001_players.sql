-- Story Town cloud saves. Paste the whole file into Supabase > SQL Editor and run it once.
-- Players can read their own row and change only its progress. Everything else goes through the
-- "player" Edge Function, which uses the secret key on the server.

create schema if not exists private;
revoke all on schema private from public;

create table public.players (
  id uuid primary key references auth.users (id) on delete cascade,
  name text not null check (char_length(name) between 1 and 8),
  avatar text not null check (avatar in ('otter', 'pig-straw', 'pig-wood', 'pig-brick', 'wolf', 'candy')),
  progress jsonb not null check (jsonb_typeof(progress) = 'object' and progress ? 'version' and octet_length(progress::text) <= 8192),
  revision bigint not null default 1,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);

-- Never readable by players: the hidden login address, the recovery code's hash and failed logins.
create table private.logins (
  player_id uuid primary key references public.players (id) on delete cascade,
  name_key text not null unique,
  login_email text not null unique,
  recovery_hash text not null,
  failed integer not null default 0,
  locked_until timestamptz
);

alter table public.players enable row level security;
alter table private.logins enable row level security;

revoke all on public.players from public, anon, authenticated;
revoke all on private.logins from public, anon, authenticated;
grant select on public.players to authenticated;
grant update (progress) on public.players to authenticated;

create policy "Players read their own row" on public.players
  for select to authenticated using ((select auth.uid()) = id);
create policy "Players update their own row" on public.players
  for update to authenticated using ((select auth.uid()) = id) with check ((select auth.uid()) = id);

create function private.touch_player() returns trigger
language plpgsql set search_path = '' as $$
begin
  new.revision := old.revision + 1;
  new.updated_at := now();
  return new;
end $$;
create trigger touch_player before update on public.players
  for each row execute function private.touch_player();

-- 'ok', 'taken' or 'busy'. The limits stop a script from filling the project with players.
create function public.player_can_create(p_key text) returns text
language sql security definer set search_path = '' as $$
  select case
    when exists (select 1 from private.logins where name_key = p_key) then 'taken'
    when (select count(*) from public.players) >= 500 then 'busy'
    when (select count(*) from public.players where created_at > now() - interval '1 hour') >= 20 then 'busy'
    else 'ok' end;
$$;

-- Returns false when somebody took the name a moment earlier.
create function public.player_create(p_id uuid, p_name text, p_key text, p_avatar text, p_progress jsonb, p_email text, p_recovery text)
returns boolean language plpgsql security definer set search_path = '' as $$
begin
  insert into public.players (id, name, avatar, progress) values (p_id, p_name, p_avatar, p_progress);
  insert into private.logins (player_id, name_key, login_email, recovery_hash) values (p_id, p_key, p_email, p_recovery);
  return true;
exception when unique_violation then
  return false;
end $$;

-- Counts the try before the password is checked, so many tries at the same moment do not slip through.
-- After 5 wrong passwords in a row: one try every 15 minutes until a login works.
create function public.player_begin_login(p_key text) returns jsonb
language plpgsql security definer set search_path = '' as $$
declare l private.logins;
begin
  select * into l from private.logins where name_key = p_key for update;
  if not found then return jsonb_build_object('status', 'none'); end if;
  if l.locked_until > now() then
    return jsonb_build_object('status', 'locked', 'seconds', ceil(extract(epoch from l.locked_until - now())));
  end if;
  update private.logins set failed = l.failed + 1,
    locked_until = case when l.failed + 1 >= 5 then now() + interval '15 minutes' end
    where player_id = l.player_id;
  return jsonb_build_object('status', 'ok', 'id', l.player_id, 'email', l.login_email);
end $$;

-- p_ok: the password was right. Otherwise the check itself failed (network), so the try is given back.
create function public.player_end_login(p_id uuid, p_ok boolean) returns void
language sql security definer set search_path = '' as $$
  update private.logins set failed = case when p_ok then 0 else greatest(failed - 1, 0) end, locked_until = null
  where player_id = p_id;
$$;

create function public.player_by_recovery(p_key text, p_hash text) returns jsonb
language sql security definer set search_path = '' as $$
  select jsonb_build_object('id', player_id, 'email', login_email) from private.logins
  where name_key = p_key and recovery_hash = p_hash;
$$;

-- A new recovery code replaces the old one, and unlocks the player.
create function public.player_set_recovery(p_id uuid, p_hash text) returns void
language sql security definer set search_path = '' as $$
  update private.logins set recovery_hash = p_hash, failed = 0, locked_until = null where player_id = p_id;
$$;

revoke all on function public.player_can_create(text) from public, anon, authenticated;
revoke all on function public.player_create(uuid, text, text, text, jsonb, text, text) from public, anon, authenticated;
revoke all on function public.player_begin_login(text) from public, anon, authenticated;
revoke all on function public.player_end_login(uuid, boolean) from public, anon, authenticated;
revoke all on function public.player_by_recovery(text, text) from public, anon, authenticated;
revoke all on function public.player_set_recovery(uuid, text) from public, anon, authenticated;
grant execute on function public.player_can_create(text) to service_role;
grant execute on function public.player_create(uuid, text, text, text, jsonb, text, text) to service_role;
grant execute on function public.player_begin_login(text) to service_role;
grant execute on function public.player_end_login(uuid, boolean) to service_role;
grant execute on function public.player_by_recovery(text, text) to service_role;
grant execute on function public.player_set_recovery(uuid, text) to service_role;
