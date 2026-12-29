English | [中文](security.zh-CN.md)

# Security and privacy

- **No data leaves the device.** The game has no server, analytics, ads or external files. Some browsers may use an online service for speech; the lines read aloud are fixed game text and never contain the player's name.
- **Accounts are not protected.** Anyone using the same browser can open any player. Use a nickname, not a full name.
- **Save codes** contain the nickname and progress, readable by anyone who has the code.
- **Input**: names and codes are validated and shown as plain text, never as HTML.
- **Shared address**: all GitHub Pages sites of one user share `https://<user>.github.io`, so other sites of the same user can read this storage.
- **Deployment**: the workflow uses GitHub's short-lived token; there are no secrets in the repository. Actions are pinned to major versions, not commits.
- `npm audit` reported 0 vulnerabilities on 2026-12-29.
- There is no CORS setup because there is no API.
