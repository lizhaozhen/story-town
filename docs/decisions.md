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
| One repository for all games | One repository per game | Players, saves, languages, sound and drawing tools are written once; one address and one deployment. Split only for a different technology or a different team |
| One save with a part per story | One save file per story; one shared set of fields | Password, sync, save code and backup stay the same for every story, and one story cannot damage another |
| Signs are followed point by point | Recognising a finished drawing | The child sees the line grow, may stop and go on, and can never draw it wrong |
| Both languages next to each other in the code | A translation library or files | One small helper; a missing translation is found by a test |
| Pictures drawn in code | Image files | No downloads, sharp on tablets, easy to recolour. Fur, straw and grass are drawn as many small strokes from a fixed random start, so they look the same every time |
| Map positions in a TypeScript file | Tiled editor | One small map does not need an editor |
| Bubbles and a bird instead of arrows (asked for by the parent) | Arrows; a small map | The child looks at the town and the characters, and still gets help when stuck |
| Help in the flying lesson fades one step per star caught | Setting it back to none after each star | A child who does not steer yet would miss several stars again after every catch; now all 10 take 27 seconds |
| Number Island as an HTML page, without Phaser | A third map to walk on | Questions are buttons, text and pictures: focus, screen readers and small screens work without extra code, and it opens without waiting for the maps' pictures |
| Questions made by chance from rules | A fixed list | Levels can be repeated without learning answers by heart; tests check the rules on thousands of questions |
| The Number Express as a fourth story | More islands for older children | Number Island is thinking by doing; school math needs an explanation first, and its own order by grade |
| Little Red Riding Hood without anybody being eaten; the danger is a stranger with questions | The old ending with the hunter | A password, saying no and getting help are useful to a child, and the wolf fits the rest of the town |
| All lessons of all grades open from the start; only the mixed test waits for its 5 lessons | One lesson opens the next | A child can look up just what school is teaching now, or fill a gap from an earlier grade |
| After two mistakes the answer is worked out, and a similar question comes at the end | Trying until it is right | Guessing teaches little; the second chance shows whether the explanation helped |
| The parent or child chooses the age | Adapting to mistakes | Simple and predictable; adapting can follow when it is known what is too hard |
| Night shown by dimming a full picture around a circle of light | A black screen with a spotlight | The child always sees the outlines and where to go; it stays cosy |
| Small games without losing or time limits | Points, lives, timers | Young children can try again calmly. Number Island has stars, but every finished level gives at least one |
| HTML for text and forms | Drawing them in Phaser | Better input, focus and accessibility |
| Browser speech for now | macOS system voices; an open model such as Qwen3-TTS | The macOS licences found (older versions) allow system voices only for personal, non-commercial use, not for sharing. Qwen3-TTS (Apache 2.0) would be suitable; its 3.1 GB download was put off by the parent |

## Not done yet

| Item | Plan |
|---|---|
| A separate voice per character | Sample lines first, then all lines |
| Recorded voices (parent or child) | Play an audio file per line, with browser speech as backup |
| Background music | Original music with its own switch |
| More stories: an original river-crossing story | Reuse accounts, dialogue and `WalkScene`; see [adding a story](architecture.md#from-the-title-screen-to-a-story) |
| Number Island: a page for parents (which kinds are hard), adapting to mistakes | Save right and wrong answers per kind |
| The Number Express: more lessons per grade (clocks, decimals divided, positive and negative numbers, statistics...) | Add a lesson to its grade; the numbering of stops in the save has to grow with it |
| Playing offline | Add a service worker |
