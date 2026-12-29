English | [中文](decisions.zh-CN.md)

# Decisions and limitations

| Decision | Alternative | Why |
|---|---|---|
| Cloud saves with Supabase, optional | Firebase; own server | Login, Postgres and server functions in one free plan; access rules are plain SQL and can be tested here. Own server: more to run |
| Login through our own Edge Function | Address made from the name | Supabase limits wrong passwords only per network address (its per-account hook needs the Team plan), and an address made from the name could be attacked directly |
| Printed recovery code (chosen by the parent) | Code sent to a parent's e-mail | No e-mail address is stored and no mail service is needed. If the code is lost, only the project owner can help |
| Password for every player (chosen by the parent) | One parent account with avatars | Each child opens only their own game |
| Merge both devices | Last one wins | A child must never lose candies or stickers |
| Working copy on the device | Cloud only | Play goes on without a network |
| Original characters and art | Characters from a TV show or film | Those belong to others; the folk tale itself is free to use |
| Both languages next to each other in the code | A translation library or files | One small helper; a missing translation is found by a test |
| Pictures drawn in code | Image files | No downloads, sharp on tablets, easy to recolour. Fur, straw and grass are drawn as many small strokes from a fixed random start, so they look the same every time |
| Map positions in a TypeScript file | Tiled editor | One small map does not need an editor |
| Bubbles and a bird instead of arrows (asked for by the parent) | Arrows; a small map | The child looks at the town and the characters, and still gets help when stuck |
| Small games without losing or time limits | Points, lives, timers | Young children can try again calmly |
| HTML for text and forms | Drawing them in Phaser | Better input, focus and accessibility |
| Browser speech for now | macOS system voices; an open model such as Qwen3-TTS | The macOS licences found (older versions) allow system voices only for personal, non-commercial use, not for sharing. Qwen3-TTS (Apache 2.0) would be suitable; its 3.1 GB download was put off by the parent |

## Not done yet

| Item | Plan |
|---|---|
| Connect the real Supabase project | [cloud-setup](cloud-setup.md), then `npm run check:cloud` |
| A separate voice per character | Sample lines first, then all lines |
| Recorded voices (parent or child) | Play an audio file per line, with browser speech as backup |
| Background music | Original music with its own switch |
| More stories: Little Red Riding Hood, an original river-crossing story | Reuse accounts, dialogue and tasks; turn `QUESTS` into one set per story |
| Playing offline | Add a service worker |
