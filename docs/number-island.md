English | [中文](number-island.zh-CN.md)

# Number Island / 数字岛大冒险

The third story of Story Town: a math adventure with levels, for about 3 to 8 years. Status: complete. Learning by doing (counting, matching, building, reasoning) wrapped in a story, in the manner of math-thinking apps for children; characters, story, pictures and questions are our own.

Source: [src/math](../src/math). Tests: [tests/math.test.ts](../tests/math.test.ts).

## The story in short

The lighthouse on Number Island has 5 glowing pearls. One night they are gone. Millet the hamster visits 5 small islands; on each one a friend needs help with number puzzles, and at the end a pearl is found, with a clue. The clues lead to Inky, a small octopus who can never count his own arms. He had wanted to put one pearl on each arm to see them better. Millet teaches him: 8 arms and only 5 pearls, 3 too few. Inky puts the pearls back, and the light returns.

**What it is about:** when you do not know something, just ask.

| Name | Who | Clue |
|---|---|---|
| Millet / 米粒 | Hamster with a red backpack, played by the child | - |
| Clip / 夹夹 | Crab, Shell Beach | Rows of small round marks in the sand |
| Prickle / 刺刺 | Hedgehog, Shape Forest | "1, 2, 3, 5, 4..." in purple ink |
| Croak / 呱呱 | Frog, Plus-Minus Pond | A small voice: "I forgot again. Start over..." |
| Slowpoke / 慢慢 | Snail, Measure Hill | Somebody with very long, trembling arms |
| Hoo / 咕咕 | Owl, Riddle Tree | Solves it: a small octopus |
| Inky / 墨墨 | Small octopus | - |

## Course of the game

```mermaid
stateDiagram-v2
  [*] --> opening
  opening --> age: 4 pages, can be skipped
  age --> island: 3-4, 5-6 or 7-8 years
  island --> island: levels 1 to 4 of an island
  island --> pearl: level 5, sticker and clue
  pearl --> island: next island
  pearl --> lighthouse: after level 25
  lighthouse --> done: count the 8 arms, sticker
  done --> opening: play again
```

- **Map**: 5 islands with 5 levels each, then the lighthouse. It scrolls sideways by touch, mouse wheel or scroll bar. Millet stands on the next level. Finished levels can be repeated at any time; later ones are closed. Tapping the task at the top brings the next level into view.
- **Levels**: 5 questions of one kind, from easy to very hard; see "How hard" below. The last level of an island is the pearl challenge with 6: one of each of its 4 kinds and 2 more of them, also climbing. Questions are made by chance, so they differ on every replay.
- **A wrong answer** wobbles and gives a hint, spoken and written. Things to count get numbers after the first mistake, and for ages 7-8 a sum then also shows its pictures. After the second mistake the right answer glows (not in "Fill the basket", "Balance the scale", "Find the way" and the 3 hard questions at the end). Nothing is lost and there is no time limit.
- **Leaving** a level with "Map" keeps everything except the answers of that level.
- **Hear it again** reads the question aloud once more.

### Stars and stickers

| Mistakes in a level | Stars |
|---|---|
| 0 | 3 |
| 1 or 2 | 2 |
| 3 or more | 1 |

Mistakes in the last 3 questions do not count. The best result of a level counts; 75 stars in all. In "Balance the scale" trying out is not a mistake. In "Find the way" a step into a stone or the edge, or a plan that does not arrive, is one.

7 stickers: one per island (`shell`, `shape`, `pond`, `hill`, `riddle`), `light` for the lighthouse, and `stars` for 60 stars.

### How hard

Every level starts with what a child of that age can do and climbs to what makes most grown-ups think. Tiers 0, 1 and 2 are the three ages, 3 is hard at school, 4 is for math contests, 5 is the hardest.

| Age | The 5 of a level | The 6 of a pearl challenge |
|---|---|---|
| 3-4 | 0, 1, 2, 4, 5 | 0, 1, 2, 3, 4, 5 |
| 5-6 | 1, 2, 3, 4, 5 | 1, 1, 2, 3, 4, 5 |
| 7-8 | 2, 3, 4, 5, 5 | 2, 2, 3, 4, 5, 5 |

- **The last 3 are a challenge**, marked with 🔥. Children are not expected to solve them, so mistakes cost no star, and the right answer does not start to glow.
- **No guessing**: most hard questions have no options; the answer is typed on a number pad or a keyboard.
- **Show the answer** appears after one mistake or 25 seconds in a challenge, and after two mistakes elsewhere. It shows the answer, reads out how to get there, and goes on. So nobody is stuck, and the story always continues.

### Age

Asked once, and can be changed at the bottom right of the map at any time; stars and levels stay. Playing the story again also keeps the age, stars and stickers, and closes the levels.

## The 20 kinds of questions

| Level | Kind | Played | 3-4 years | 5-6 years | 7-8 years |
|---|---|---|---|---|---|
| 1 | `count` | Tap the number | 1 to 5 | 4 to 10 | 8 to 15 |
| 2 | `give` | Put things into the basket | 2 to 5 | 4 to 10 | Fill up to 8 to 15 |
| 3 | `compare` | Tap the plate with more or fewer | Differ by 2 | Differ by 1 to 3 | How many more? 1 to 5 |
| 4 | `order` | Tap numbers in order | 3 to 5 neighbours | 5 of 1 to 10, up or down | 6 of 1 to 50, up or down |
| 6 | `find` | Tap all that fit | A shape | A shape in one color | Shapes with 3 to 6 sides |
| 7 | `shadow` | Whose shadow? | 3 choices | 4 choices | 5 choices, shadow turned |
| 8 | `drawing` | Count shapes in a picture | 3 choices | 4 choices | 4 choices |
| 9 | `pattern` | What comes next? | AB, AAB, ABB | ABC, AABB, ABAC, AAB | Numbers in steps of 2, 3, 4, 5 or 10 |
| 11 | `add` | How many together? | Up to 5 | Up to 10, with sum | Up to 20, sum only |
| 12 | `hidden` | How many under the hat? | Up to 5 | Up to 10 | Up to 20 |
| 13 | `takeaway` | How many stay? | Up to 5 | Up to 10 | Up to 20 |
| 14 | `balance` | Put weights on the scale | 3 to 5, two weights | 6 to 10, two weights | 11 to 20, up to three weights |
| 16 | `size` | Tap by height | 3 | 4, up or down | 5, up or down |
| 17 | `position` | Who is number 3? | 4 animals, from the left | 5 animals, from either side | 6 animals, 1 or 2 places left or right of one of them |
| 18 | `weigh` | Read the seesaws | 1 seesaw | 2 seesaws | 3 seesaws |
| 19 | `walk` | Bring Millet to the shell | 4 x 3, step by step | 4 x 4, plan first | 5 x 5, plan first |
| 21 | `odd` | Odd one out | Food, animals, homes | Also: who cannot fly? | Odd and even numbers |
| 22 | `sudoku` | Fill in pictures | 3 x 3, 3 empty | 4 x 4 with boxes, 5 empty | 4 x 4 with boxes, 8 empty |
| 23 | `clues` | Which one do I mean? | 4 cards, 2 clues | 6 cards, 2 clues, also "not" | 8 cards, 3 clues, also "not" |
| 24 | `clock` | What time is it? | Full hours | Also half hours | Quarter hours, as 3:15 |

Levels 5, 10, 15, 20 and 25 are the pearl challenges.

### Hard questions

| Kind | Tier 3 | Tier 4 | Tier 5 |
|---|---|---|---|
| `count` | Rows, some missing | Multiples of either of two numbers | Multiples of none of three |
| `give` | Several baskets, how many missing | Two remainders, smallest number | Three remainders (Chinese remainder theorem) |
| `compare` | So many times as many | Still more after giving some away | Three friends doubling in turn, backwards |
| `order` | Products | Fractions | Large powers |
| `find` | Sticks that make a triangle | Right triangles | Larger right triangles |
| `shadow` | Pole and tree | Shadow climbing a wall | Height of a street lamp |
| `drawing` | Count triangles | Count rectangles | Triangles in a triangular grid |
| `pattern` | Growing differences | Two rows mixed | Made from the two before |
| `add` | Three two-digit numbers | Arithmetic series | Sum of squares or of neighbours multiplied |
| `hidden` | Work backwards | Heads and legs | Heads, legs and wings of three insects |
| `takeaway` | Three steps | Half and one more every day | Frogs sharing seeds at night |
| `balance` | 3 of 6 weights | 4 of 8 | 5 of 10 |
| `size` | Clues about 4 animals | 5, with "so many between" | 6, less direct |
| `position` | Counted from both sides | How many between two | Counting out in a circle (Josephus) |
| `weigh` | Trading | Weighed in pairs | Three equations |
| `walk` | A 7 x 7 map | How many ways | How many ways around stones |
| `odd` | Not a multiple | Not a prime | Another remainder |
| `sudoku` | 4 x 4, 11 blank | 6 x 6, 23 blank | 9 x 9, 52 blank |
| `clues` | A two-digit number | 4 animals, 1 true sentence | 6 animals, 2 to 4 true sentences |
| `clock` | Minutes between two times | Angle of the hands | A clock that runs fast |

**What every question guarantees** (checked for 400 questions of every kind in tiers 0 to 2, and for 15 to 150 in tiers 3 to 5, where the tests work out the answer again in another way): exactly one option is right and no two look the same; a scale can always be balanced, but never with a single weight; there is always a way around the stones, 2 to 9 steps long; a sudoku has exactly one solution; clues fit exactly one card, and none is unnecessary; squares and rectangles never appear in the same "find" question, because a square is a rectangle too.

## How it is built

| File | Job |
|---|---|
| [story.ts](../src/math/story.ts) | Levels, stars, stickers, save type, repair, merging. No page code |
| [questions.ts](../src/math/questions.ts) | Makes the questions; chance comes in as a function, so tests can repeat it. No page code |
| [hard.ts](../src/math/hard.ts) | Questions of tiers 3 to 5, each with the way to its answer |
| [tale.ts](../src/math/tale.ts) | All story text |
| [play.ts](../src/math/play.ts) | A level on the screen; one function for each of the 8 ways to answer |
| [figures.ts](../src/math/figures.ts) | Shapes, clocks and shape pictures |
| [IslandMap.ts](../src/math/IslandMap.ts) | Map, age, results, story scenes |
| [pictures.ts](../src/math/pictures.ts) | SVG drawings of characters and islands |
| [math.css](../src/math/math.css) | Styles |

```mermaid
sequenceDiagram
  participant M as IslandMap
  participant P as play.ts
  participant Q as questions.ts
  participant R as story.ts
  participant S as Session
  M->>P: playLevel(level, age)
  P->>Q: makeLevel(level, age, random)
  Q-->>P: 5 or 6 questions
  P-->>M: stars, or null after leaving
  M->>R: finishLevel(save, level, stars)
  M->>S: set(save)
```

**Adding a kind of question:** add its name to `KINDS`, a maker for it, a hard one in `hard.ts`, its title in `kindNames`, and a test. If it is answered in a new way, add a type to `Question` and a function to `play.ts`; the type check names what is missing. `KINDS` must keep 4 kinds per island, in the order of the levels.

## Limits

- Results show only stars; there is no report for parents about which kinds are hard.
- The age is chosen by hand; questions do not adapt to mistakes.
- Some questions need color: `find` for ages 5-6 (red or green squares, for example) and `clues` for all ages. That is hard for color-blind children.
