-- New Supabase projects give no role access to new tables. The "player" function reads the player
-- it has just created or logged in, so its role needs this.
grant select on public.players to service_role;
