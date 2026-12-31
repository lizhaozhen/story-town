English | [中文](cloud-setup.zh-CN.md)

# Turning on cloud saves

This project is already connected (2026-12-31). The steps are for a new Supabase project: in the browser as below, or [with the CLI](#with-the-cli). Never put a password, a secret key or the `service_role` key into a chat, a file or a commit. Menu names follow Supabase's documentation of 2026-12-29 and may change.

1. **Account and project.** Sign up at [supabase.com](https://supabase.com) and create a project on the Free plan. Choose a region near you. Let the page generate the database password and keep it in your password manager; the game does not need it.
2. **Database.** Open **SQL Editor**, paste all of [0001_players.sql](../supabase/migrations/0001_players.sql), press **Run** once. Do the same with [0002_function_reads_players.sql](../supabase/migrations/0002_function_reads_players.sql). Both should finish without an error.
3. **Edge Function.** Open **Edge Functions → Deploy a new function → Via Editor**. Name it exactly `player`. Replace the sample code with all of [index.ts](../supabase/functions/player/index.ts) and press **Deploy function**. Supabase supplies the secret key itself; nothing has to be entered.
4. **Login settings.** In the **Authentication** settings switch **Allow new users to sign up** off (the function can still create players), and set the minimum password length to 8.
5. **Two public values.** In **Settings → API Keys** copy the **publishable** key (`sb_publishable_...`), and copy the project URL from the **Connect** window. Put both into [.env](../.env):

   ```
   VITE_CLOUD_URL=https://<project>.supabase.co
   VITE_CLOUD_KEY=sb_publishable_...
   ```

   Both are public by design. The build stops if a secret key is entered.
6. **Check.** This creates two random test players, proves that neither can read or change the other, tests recovery and locking, and removes them again:

   ```bash
   npm run check:cloud
   ```

## With the CLI

Steps 2 to 4 without the browser. The CLI is a development dependency; the settings are in [config.toml](../supabase/config.toml), and settings not written there stay as they are. Every command that changes the project asks first.

| Command | Effect |
|---|---|
| `npx supabase login` | Once per computer; the token stays outside the project |
| `npx supabase link --project-ref <ref>` | Chooses the project |
| `npx supabase db push --dry-run --remote`, then without `--dry-run` | Shows, then runs the migrations that are missing |
| `npx supabase config diff`, then `npx supabase config push` | Shows, then sets sign-up off and 8 characters |
| `npx supabase functions deploy player --use-api` | Uploads the function; Docker is not needed |

A change to the database is a new file from `npx supabase migration new <name>`; never edit a migration that has run.

## Good to know

| Topic | Detail |
|---|---|
| Pausing | A free project with little use for 7 days is paused. Supabase sends an e-mail first; **Resume project** in the Dashboard restores it for up to 1 year. The game goes on from the device meanwhile |
| Lost recovery code | While the password is known: title screen → 管理 → 换一个新的恢复码. If both are lost, run the SQL below to set a new recovery code, then use 忘记密码了 in the game |
| Function errors | Dashboard → Edge Functions → `player` → Logs |

Setting a recovery code by hand (choose your own 16 characters from `0-9` and `A-Z` without `I`, `L`, `O`, `U`, without dashes). Afterwards the game replaces it with a new random one:

```sql
update private.logins
set recovery_hash = encode(sha256('<16 characters>'::bytea), 'hex'), failed = 0, locked_until = null
where name_key = lower('<player name>');
```
