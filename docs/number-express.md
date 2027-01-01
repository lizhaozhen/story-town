English | [中文](number-express.zh-CN.md)

# The Number Express / 数学列车

The fourth story of Story Town: school math for grades 1 to 6, told as a train journey. Status: complete. It covers 5 central topics per grade, not the whole curriculum. Characters, story, pictures and questions are our own.

Source: [src/train](../src/train). Tests: [tests/train.test.ts](../tests/train.test.ts).

## The story in short

One morning fog covers the railway. The lamps of six stations are out, and even the numbers get muddled. Chestnut the red panda drives the little train Toot from station to station; whenever something is understood, the fog opens a little. Behind each lamp waits a clue, and they lead to Fuzzy, a little cloud. She did not understand something in class and did not dare to ask, and when she is confused, fog comes out of her. The friends explain it all to her, and the fog becomes rain and a rainbow.

**What it is about:** not knowing only means not knowing *yet*; asking is fine, and explaining helps you understand.

## Stations and lessons

| Grade | Station, friend | 1 | 2 | 3 | 4 | 5 |
|---|---|---|---|---|---|---|
| 1 | Apple, Cotton the rabbit | Number bonds | Adding by making ten | Subtracting through ten | Tens and ones | Yuan and jiao |
| 2 | Pinecone, Bean the squirrel | Adding and subtracting to 100 | What multiplying means | Times tables | Sharing and dividing | Division with a remainder |
| 3 | Brick, Bruno | Multiplying bigger numbers | Two digits times two digits | Perimeter | Area | First fractions |
| 4 | Snow, Snowball | Big numbers | Dividing by two digits | Clever calculating | Angles of a triangle | Decimals |
| 5 | Windmill, Curly the sheep | Multiplying decimals | Simple equations | Areas of polygons | Factors and multiples | Adding unlike fractions |
| 6 | Star, Bo the elephant | Multiplying and dividing fractions | Ratios | Circles | Percentages | Cylinders and cones |

Stop 6 of every station is a mixed test that lights its lamp.

## Course of the game

```mermaid
stateDiagram-v2
  [*] --> opening
  opening --> station: choose a grade
  station --> story: one of 5 lessons
  story --> blackboard
  blackboard --> questions: 6 questions
  questions --> station: stars
  station --> test: after the 5 lessons
  test --> station: 10 questions, lamp and clue
  station --> fuzzy: all 6 lamps
  fuzzy --> [*]: rainbow
```

- **Order**: every lesson of every grade is open from the start. Only the mixed test waits for its 5 lessons, and the end for all 6 lamps.
- **Blackboard**: the explanation comes in steps with a drawing each. Some steps have a blank to fill in before going on. The explanation can be skipped.
- **Questions**: 2 easy, 2 middle and 2 hard ones, made by chance, so they differ every time. Answers are typed on the number pad or the keyboard, or chosen.
- **A wrong answer** gives a hint. After the second mistake the answer is shown and worked out, and a similar question is added at the end (3 at most).
- **Repeating** a lesson, the child chooses the story, the explanation or only the questions.
- **Leaving** a stop keeps everything except the answers of that stop.

## Stars and stickers

| Questions with a mistake | Stars |
|---|---|
| None | 3 |
| Up to a third | 2 |
| More | 1 |

The best result counts; 108 stars in all. 8 stickers: one per lamp (`apple`, `pinecone`, `bricks`, `snow`, `windmill`, `telescope`), `rainbow` for the end and `stars` for 54 stars. Playing again puts out the lamps; stars and stickers stay.

## Adding or changing a lesson

A lesson is one object in [src/train/lessons](../src/train/lessons): `name`, `story`, `teach` (the steps on the blackboard), `tip` and `make(tier, r)`, which makes one question with its answer, hint and worked explanation. Drawings come from [board.ts](../src/train/board.ts). Another number of lessons per grade also changes the numbering of stops in the save; see [save data](save-data.md).
