English | [中文](cloud.zh-CN.md)

# Cloud players: API, database and sync

Status: finished in code and tested against a local stand-in (see [testing](testing.md)). Connected on 2026-12-31 to the Supabase project [evyveomhulifzsgbwowa](https://supabase.com/dashboard/project/evyveomhulifzsgbwowa), region `eu-west-1` (Ireland); all 17 checks of `npm run check:cloud` passed. While `.env` is empty the game keeps all players on the device. Setup: [cloud-setup](cloud-setup.md).

```mermaid
flowchart LR
  Game[Game on GitHub Pages] -- name + password --> Fn[Edge Function player]
  Fn -- secret key --> Auth[Supabase Auth]
  Fn -- secret key --> DB[(Postgres)]
  Fn -- session --> Game
  Game -- session + publishable key --> RLS[REST with Row Level Security] --> DB
```

## Name and password

Supabase Auth logs in with an e-mail address or phone number, not a name. Each player therefore gets a random hidden address (`<uuid>@players.invalid`) that never receives mail. The Edge Function finds it by name. The address is not sent out before a correct login, so nobody can skip the function and guess passwords at Supabase Auth directly.

| Rule | Value |
|---|---|
| Name | 1-8 characters, unique in the whole game. `Emma`, `emma` and `Ｅｍｍａ` count as the same |
| Password | 8-64 letters, digits or symbols, no spaces. Refused: fewer than 4 different characters, runs such as `12345678`, birthdays, very common passwords, the name plus up to 4 characters |
| "帮我想一个" button | Two short words and four digits: pinyin in Chinese (`mao-yu-4827`), English words in English (`cat-fish-4827`) (about 10 million combinations) |
| Wrong passwords | After 5 in a row the player is locked for 15 minutes; after that one try per 15 minutes until a login works |
| Recovery code | 16 characters (80 random bits), shown once, only its SHA-256 hash is stored. Using it sets a new password, unlocks the player, logs out other devices and gives a new code |
| New players | At most 20 per hour and 500 in total, for the whole project |
| Staying logged in | One player per device. Leaving through the menu logs out; closing the page does not |

Anyone who knows a name can lock that player for 15 minutes. Devices already logged in are not affected, and the recovery code unlocks at once.

## API: `POST /functions/v1/player`

Source: [supabase/functions/player/index.ts](../supabase/functions/player/index.ts). JSON body up to 20,000 characters, header `apikey: <publishable key>`. CORS allows every origin; no cookies are used.

| `action` | Fields besides `name` | Answer |
|---|---|---|
| `create` | `password`, `avatar`, `progress` | `session`, `player`, `recoveryCode` |
| `login` | `password` | `session`, `player` |
| `recover` | `code`, `password` (the new one) | `session`, `player`, `recoveryCode` |
| `new-code` | `password` | `session`, `player`, `recoveryCode`; the old code stops working |
| `remove` | `password` | `{"removed": true}`; deletes the player everywhere |

`session` is `{access_token, refresh_token}`; `player` is `{id, name, avatar, progress}`. No action is idempotent: repeating `create` answers `taken`, and each login starts a new session.

Errors look like `{"error": "locked", "seconds": 900}`:

| `error` | Status | Meaning |
|---|---|---|
| `name`, `weak`, `input` | 400 | Name, password or request not valid (`input` is also 405 and 413) |
| `wrong` | 401 | Unknown name or wrong password; the answer does not say which |
| `code` | 401 | Name and recovery code do not belong together |
| `taken` | 409 | Name in use |
| `locked` | 429 | Too many wrong passwords; `seconds` to wait |
| `busy` | 429 | Limit of new players, or Supabase's own rate limit |
| `server` | 500, 502 | Something failed in Supabase; see the function's logs |

## Database

Source: [supabase/migrations/0001_players.sql](../supabase/migrations/0001_players.sql), which is the full DDL, and [0002_function_reads_players.sql](../supabase/migrations/0002_function_reads_players.sql): `grant select on public.players to service_role`. New Supabase projects give no role access to new tables, so without it creating a player and logging in end with `server` (502).

```mermaid
erDiagram
  AUTH_USERS ||--|| PLAYERS : "id, on delete cascade"
  PLAYERS ||--|| LOGINS : "player_id, on delete cascade"
```

| `public.players` | Type | Meaning |
|---|---|---|
| `id` | uuid, primary key | The Supabase Auth user |
| `name` | text, 1-8 characters | Player name |
| `avatar` | text, one of 6 | Avatar |
| `progress` | jsonb, object with `version`, at most 8,192 bytes | The saves of all stories, see [save-data](save-data.md). With everything found: about 1,200 bytes |
| `revision` | bigint, default 1 | Raised by a trigger on every update |
| `created_at`, `updated_at` | timestamptz, default `now()` | Times |

| `private.logins` | Type | Meaning |
|---|---|---|
| `player_id` | uuid, primary key | Player |
| `name_key` | text, unique | Lower-case NFKC name; serves login and uniqueness |
| `login_email` | text, unique | Hidden address |
| `recovery_hash` | text | SHA-256 of the recovery code |
| `failed` | integer, default 0 | Wrong passwords in a row |
| `locked_until` | timestamptz, may be null | End of the lock |

| Role | May do |
|---|---|
| Not logged in (`anon`) | Nothing |
| Player (`authenticated`) | Read their own row; update only `progress` in it |
| Edge Function (`service_role`) | Everything, including the six `player_*` functions that are closed to the others |

All queries use a primary key or unique index, except the two counts for the new-player limit, which are limited to 500 rows. Change the format with a new numbered file in `supabase/migrations`; do not edit one that has already been run.

## Sync

Source: [src/core/sync.ts](../src/core/sync.ts). Every change is written to the device first. Progress is uploaded 1.5 seconds later, a position alone after 15 seconds. The cloud is read again on start, when the page becomes visible and when the network returns; after an error it is tried again every 30 seconds.

```mermaid
sequenceDiagram
  participant G as Game
  participant C as Cloud
  G->>C: update where revision = 7
  alt nobody else wrote
    C-->>G: revision 8
  else another device was first
    C-->>G: no row
    G->>C: read again
    G->>G: mergeProgress
    G->>C: update where revision = 8
  end
```

Every story is merged on its own:

| Merged part | Rule |
|---|---|
| Candies, stickers | Everything from both devices |
| Things found (`found`) | Everything from both devices in the same round; otherwise those of the later round |
| Story | The later replay (`round`), then the later chapter, then the later step |
| Materials for the same house | Everything from both devices, up to the number needed |
| Potions cooked (`brewed`), spells for the signal (`helped`) | Follow the story used; in the same round and chapter that is the higher number |
| Teacups (`cups`) | Everything from both devices in the same round; otherwise those of the story used |
| Lit lanterns (`lit`) | Everything from both devices in the same round and chapter; otherwise those of the story used |
| Position, choices | From the device whose story is used; when equal, this device |

A save written by a newer game version is never read or overwritten; the player is asked to reload the page.
