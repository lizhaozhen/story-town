English | [中文](red-hood.zh-CN.md)

# Little Red Riding Hood / 小红帽

The fifth story of Story Town: the traditional folk tale, told again for children of about 3 to 8 years. Status: complete. Pictures, dialogue and games are our own.

Source: [src/red](../src/red). Tests: [tests/red.test.ts](../tests/red.test.ts).

## What is different from the old tale

Nobody is eaten and nobody is hurt. The story is about three things a child can really use:

- a **family password**: who does not know it is not believed, whoever they say they are
- **not telling a stranger** that you are alone, where you live or where you are going, and not going along
- **getting help** from a grown-up when something feels wrong

The wolf Ash, a cousin of the Big Bad Wolf in the town, only wanted some cake and had never been invited. He learns to ask, says sorry, and does something good for everybody.

## Chapters

| `chapter` | What happens | Game | Sticker |
|---|---|---|---|
| 0 | Mum packs a basket and tells the password, moon strawberry | 3 riddles: what belongs in the basket? | `basket` |
| 1 | A strange wolf asks questions, and reads the card on the basket | Choose the wise answer, 3 times | `clever` |
| 2 | Bellflowers for Grandma; Uncle Badger, the forest ranger, gives a whistle | Pick 5 of 7 flowers in the meadow | `flower` |
| 3 | The bridge is broken; Croaky the frog shows the way | Remember 3, 4 and 5 jumps | `frog` |
| 4 | "Grandma, why are your ears so big?" The wolf does not know the password | Find what is strange, blow the whistle 3 times, knock on the furniture, say the password | `whistle` |
| 5 | Ash says sorry | Share 8 biscuits among 4; choose: mend the bridge or make a picnic | `friend` |
| 6 | Finished. Ash offers the other ending, Croaky the jumping game | | |

Side quest, at any time: the hedgehog postman has 3 letters for 3 mushroom houses (`post`). The third is across the stream. 20 strawberries lie in the forest; 12 give the sticker `berry`.

## Rules

- Nothing can be lost and nothing has a time limit. A wrong choice gets a hint, and the child tries again.
- After two slips on the stones, the order stays visible as numbers.
- Steps in the wrong order, and repeated ones, change nothing.
- The stream can only be crossed at the ford, and only from chapter 4 on. If a save puts Little Red on the far side too early, she starts at home.
- A tap makes her walk around trees, houses and friends (`around` and `via` in [layout.ts](../src/red/layout.ts)). With the keys she is stopped by them.
- Starting again keeps stickers and strawberries.

The save is described in [save data](save-data.md).
