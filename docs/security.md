English | [中文](security.zh-CN.md)

# Security and privacy

- **Without cloud saves** (an empty `.env`, or a player without a password) no data leaves the device: no server, analytics, ads or external files. Some browsers may use an online service for speech; the lines are fixed game text and never contain the player's name.
- **With cloud saves** Supabase stores only the player name, avatar and progress, plus a hash of the password (by Supabase Auth) and of the recovery code. No e-mail address or real name; the forms ask for a nickname.
- **Passwords** go straight to the login service. They are never written to localStorage, logs or our tables.
- **Access rules**: Row Level Security limits a player to their own row; tested with a second player, see [testing](testing.md). The secret key exists only inside Supabase; the build refuses it.
- **Guessing**: per-player lock after 5 wrong passwords, see [cloud](cloud.md). Creating a player shows whether a name exists.
- **Players without a password** can be opened by anyone using the same browser.
- **Save codes** contain the nickname and progress, readable by anyone who has the code.
- **Input**: names and codes are validated and shown as plain text, never as HTML.
- **Shared address**: all GitHub Pages sites of one user share `https://<user>.github.io`, so other sites of the same user can read this storage, including the login session.
- **Deployment**: the workflow uses GitHub's short-lived token; there are no secrets in the repository. Actions are pinned to major versions, not commits.
- `npm audit` reported 0 vulnerabilities on 2026-12-29.
- **CORS**: the Edge Function accepts every origin. It uses no cookies, so another site gains nothing without the password.
