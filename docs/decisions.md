English | [中文](decisions.zh-CN.md)

# Decisions and limitations

| Decision | Alternative | Why |
|---|---|---|
| Accounts on the device | Cloud accounts (Supabase, Firebase) | GitHub Pages has no server. Cloud accounts would need an outside service, passwords and storing a child's data |
| Original characters and art | Characters from a TV show or film | Those belong to others; the folk tale itself is free to use |
| Pictures drawn in code | Image files | No downloads, sharp on tablets, easy to recolour |
| Map positions in a TypeScript file | Tiled editor | One small map does not need an editor |
| HTML for text and forms | Drawing them in Phaser | Better input, focus and accessibility |
| Browser speech | Recorded voices | No audio files; quality depends on the device |

## Not done yet

| Item | Plan |
|---|---|
| Cloud sync | Replace the storage behind `AccountStore` when a service is chosen |
| Recorded voices (parent or child) | Play an audio file per line, with browser speech as backup |
| Background music | Original music with its own switch |
| More stories: Little Red Riding Hood, an original river-crossing story | Reuse accounts, dialogue and tasks; turn `QUESTS` into one set per story |
| Playing offline | Add a service worker |
