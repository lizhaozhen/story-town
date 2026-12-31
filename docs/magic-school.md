English | [中文](magic-school.zh-CN.md)

# The Cloud School / 云朵魔法学校

The second story of Story Town; the first is described in [game-rules](game-rules.md). **Status: complete**, chapters 0 to 6 with the side quest ([rules](#what-can-be-played)).

## What can be played

Source: [src/magic/story.ts](../src/magic/story.ts), [src/magic/signs.ts](../src/magic/signs.ts), [src/magic/potion.ts](../src/magic/potion.ts), [src/magic/flight.ts](../src/magic/flight.ts), [src/magic/night.ts](../src/magic/night.ts), [src/magic/MagicScene.ts](../src/magic/MagicScene.ts), [src/magic/FlyScene.ts](../src/magic/FlyScene.ts), [src/magic/NightScene.ts](../src/magic/NightScene.ts), [src/magic/SignalScene.ts](../src/magic/SignalScene.ts), [src/magic/games.ts](../src/magic/games.ts).

```mermaid
stateDiagram-v2
  [*] --> asleep
  asleep --> awake: tickle the gate, leaf sticker
  awake --> lesson: Grandma Moss explains
  lesson --> allLit: draw 3 signs, any order
  allLit --> potion: tell Grandma Moss, lantern sticker
  potion --> potion: first recipe, the spoon hiccups
  potion --> broom: second recipe, bubble sticker
  broom --> night: catch 10 stars, broom sticker
  night --> signal: find 4 shadows, brave night sticker
  signal --> signal: star, then bubbles, then flight
  signal --> done: song or rainbow, Drizzle sticker
  done --> asleep: play again
```

| State | `chapter` | `met` | `lit` | `brewed` | `helped` | `signal` |
|---|---|---|---|---|---|---|
| asleep | 0 | false | 0 | 0 | 0 | null |
| awake | 1 | false | 0 | 0 | 0 | null |
| lesson | 1 | true | 0 to 2 | 0 | 0 | null |
| allLit | 1 | true | 3 | 0 | 0 | null |
| potion | 2 | true | 3 | 0 or 1 | 0 | null |
| broom | 3 | true | 3 | 2 | 0 | null |
| night | 4 | true | 3 | 2 | 0 | null |
| signal | 5 | true | 3 | 2 | 0 to 3 | null |
| done | 6 | true | 3 | 2 | 3 | `song` or `rainbow` |

- **Start**: a storybook of 4 pages, shown whenever the story is opened while the gate is asleep. It can be skipped.
- **Gate**: 3 laughing spots, one after another. Until it wakes, the hedge and the gate close off the garden; afterwards a tap on the other side leads through the gate.
- **Signs**: the line follows the finger from where the child begins, in either direction, up to 38 of the box's 300 units away from it. Lifting the finger is fine, and nothing drawn is taken away. The dots can also be tapped one after another, and the button "Go to the next dot" works with the keyboard.
- **Potion**: the recipe shows pictures and is followed from the left. Every ingredient put in is counted aloud. A wrong one, or one too many, wobbles, never falls into the pot, and the hint says what is needed now. Then 3 turns of the spoon with a finger, in either direction, or 6 presses of the button "Stir".

| Recipe | In the pot | Result |
|---|---|---|
| 1 | 2 blueberries, 1 mint leaf, 3 honey | The spoon gets the hiccups |
| 2 | 3 mint leaves, 2 moon sweets, 1 honey, 4 feathers | Bubbles to pop; one of them carries Button |

- **Broom**: it follows the finger while the screen is touched, or the arrow keys and W, A, S, D. 10 stars end the lesson. Every missed star brings the next one closer to the broom, after 3 it comes straight at it; every catch takes back one step of this help. A child who does nothing had all 10 after 27 seconds. From the third star on, every second one comes with a soft cloud that only pushes the broom aside.
- **Night**: from the end of the flight until the end of chapter 5 the garden lies in blue evening light. Grandma Moss starts the walk. A circle of light follows the mouse, the finger or the arrow keys. A shadow is found when the light rests within 100 units of it for 0.6 seconds. Three can be found in any order; the fourth, Drizzle, appears only then. After 9 seconds without a find the nearest shadow rustles and sparkles. Drizzle gives the light back, so the wave lantern shines again, and stays near it.

| Shadow | Looks like | Is |
|---|---|---|
| `can` | A monster with a long nose | A watering can |
| `laundry` | A ghost | Laundry on a line |
| `nibbler` | Something with spikes | Button, looking for a snack |
| `drizzle` | A sniffling shadow | Drizzle, a lost baby dragon |

- **The big signal**: three spells in a fixed order: draw a star at the star lantern, cook the second potion again with Button, and catch 6 bubbles of light on the broom and bring them to the tower. Then Drizzle asks: a song or a rainbow? Every friend is tapped once, in any order, or with the button "Next friend"; each adds a tone or a stripe. The biggest cloud opens its eyes: Drizzle's mother.
- **Drizzle's gift** lies beside him afterwards: a shell that plays a tune (song) or a drop that makes a rainbow. Talking to him again allows the other signal, and the gift changes with it.
- **Runaway teacups**: 3, at any time once the gate is open. Within 150 px of Maple a cup runs once to a second place; there it waits and joins her within 62 px. The cups follow her until she brings all three within 90 px of Button.
- **Clues**: after the lesson the wave lantern goes out by itself and a puddle appears; after the potion there are wet footprints near Button; after the flight a trail of light leads away from the dark lantern. They are gone once Drizzle is found.
- **Star candies**: 20, seven of them in front of the gate, available at any time. The candy sticker comes at 12.
- **For fun**: shining lanterns can be drawn again at any time after the lesson, the second potion and the flight repeated after their chapters, and the night walk and the signal after the end. Nothing is lost or counted.
- **Meeting**: starts within 70 px of whoever is waiting, or after tapping the gate, a friend or a lantern. The same one starts again by itself only after walking 170 px away.
- **Finding the way**: bubbles as in the first story; a glowing leaf flies ahead instead of the bird.
- **Small surprises**: 24 flowers change colour and 5 little clouds squeak when tapped. They are not saved.
- **Leaving** during a small game: that one starts again next time. A finished recipe, a finished spell for the signal and a found teacup stay.
- **Playing again** resets the gate, the lessons, the lanterns, the clues, the signal, the teacups and the position; stickers and star candies stay.

## The story in short

A glowing leaf floats through the window of Maple, a little fox: an invitation to the school on the clouds. Maple learns three spells there. But every night some of the school's lanterns go dark. Who is taking the light? It is Drizzle, a lost baby dragon, who is gathering light to make a signal his mother can see. With the three spells, the whole school makes a signal bigger than he ever could alone, and Drizzle's mother finds him.

**What it is about:** somebody who seems naughty may need help, and small skills together do something big.

## Characters

| Name | Who | Character |
|---|---|---|
| Maple / 小枫 | Little fox, played by the child | Curious; a little nervous on the first day |
| Grandma Moss / 苔奶奶 | Old tortoise, head of the school, teaches light | Slow, warm; small lanterns grow on her shell |
| Button / 扣扣 | Hedgehog, first friend, loves cooking potions | Always hungry; things stick to the spines |
| Auntie Gust / 风阿姨 | Goose, teaches flying | Loud and funny; lands badly every time |
| Drizzle / 毛毛雨 | Baby dragon, blue and round | Shy; when he tries to breathe fire, only a small rain cloud comes out |
| Drizzle's mother | Very large cloud dragon | Gentle; at first looks like an ordinary cloud |

## Chapters

| Chapter | Place | What happens | What is played | Practises | Sticker |
|---|---|---|---|---|---|
| 0. The glowing leaf | Maple's home, then the school gate | The leaf arrives and carries Maple up. The gate is asleep and wants to be tickled | Tap the gate 3 times where it giggles | Getting to know the controls | Leaf |
| 1. The light spell | Lantern garden | Grandma Moss teaches the first spell. At the end one lantern goes out by itself | Draw 3 signs with a finger: circle, wave, star. Each lights a lantern | Fine movement, shapes | Lantern |
| 2. The bubble potion | Kitchen | Button wants bubbles strong enough to carry things. The first try only makes the spoon hiccup | Follow a picture recipe twice: right ingredient, right number (1 to 4), then stir | Counting, order | Bubble |
| 3. The broom | Sky above the school | Auntie Gust teaches flying. From above, a trail of light can be seen | Steer the broom and collect 10 stars; clouds are soft and only bounce | Steering, looking ahead | Broom |
| 4. Who takes the light? | Garden at night | Maple follows the trail. Strange shadows turn out to be a watering can, laundry and Button looking for a snack. The last is Drizzle, crying a little rain | Move a circle of light through the dark and find 4 shadows | Looking closely, courage | Brave night |
| 5. The big signal | School tower | Everybody helps to call Drizzle's mother. The biggest cloud opens its eyes | All three spells again: draw a star, make the potion, fly the lights up to the tower | Remembering what was learned | Drizzle |
| 6. Finished | Everywhere | Free walking and flying | All small games can be played again | - | - |

```mermaid
flowchart LR
  L[0 Glowing leaf] --> A[1 Light spell] --> B[2 Bubble potion] --> C[3 Broom] --> D[4 Shadows at night] --> E[5 Big signal] --> F[6 Free play]
  A -. used again .-> E
  B -. used again .-> E
  C -. used again .-> E
```

**The child's choice in chapter 5:** should the signal be a *song* or a *rainbow*? Both work. The choice changes the finale and Drizzle's gift.

## Clues

After each lesson, one thing hints at Drizzle. No clue is needed to go on.

| After chapter | Clue |
|---|---|
| 1 | A lantern goes out, and there is a small puddle under it |
| 2 | There are wet little footprints near Button |
| 3 | From the broom: a trail of light leading into the garden |

## Optional things

- **Side quest:** 3 teacups have run away from the kitchen on little legs. Bringing them back to Button gives the teacup sticker.
- **Star candies:** 20; the candy sticker comes at 12, as in the first game.
- **Things that react:** flowers change colour and clouds squeak when tapped.

Stickers: 8 in all (6 from chapters 0 to 5, 1 teacup, 1 candy).

## Sample lines

| Who | English | 中文 |
|---|---|---|
| Leaf | Dear Maple, there is a chair waiting for you on the clouds. | 亲爱的小枫，云朵上有一把小椅子在等你。 |
| Grandma Moss | Magic does not need to be fast. Look at me! | 魔法不用快。你看我就知道啦！ |
| Button | I followed the recipe! Well... I ate a bit of it. | 我是照着配方做的！嗯……就是吃掉了一点点。 |
| Auntie Gust | Watch my perfect landing! ... Nobody saw that, right? | 看我完美降落！……刚才没人看见吧？ |
| Drizzle | I did not want to steal. I only wanted Mum to see me. | 我不是想偷东西。我只是想让妈妈看见我。 |
| Maple | Then let's make a light so big that she cannot miss it! | 那我们就做一个最大最大的光，让她一定看得见！ |

## Rules kept from the first game

- Nobody can lose; there are no time limits. A wrong answer wobbles and gives a hint.
- Chinese and English, text and voice. Every line can be heard, so reading is not needed.
- No arrows: bubbles show who is waiting, and a helper shows the way.
- Mouse, touch and keyboard. Drawing a sign also works by choosing its dots one after another.
- The night is blue and cosy, never black. No sudden noises, and nobody is chased.

## Keeping it original

Schools of magic, spells, potions and flying brooms are general ideas. Names, characters, plot, dialogue and pictures must be our own. **Do not use:** names or spells from Harry Potter, a boy with round glasses and a lightning scar, four school houses or a sorting ceremony, a ball sport on brooms, a hidden railway platform, letters brought by owls, or the look and music of the films.

## Building it

| Part | Reused | New |
|---|---|---|
| Players, passwords, cloud | Accounts and sync | Done: progress stored per story; existing Three Little Pigs progress is kept |
| Text and voice | `t()`, dialogue, story book | Done: all lines in both languages |
| Pictures | Brush tools | Done: fox, tortoise, hedgehog, goose, gate, school, lanterns, garden, kitchen, sky, two dragons, night |
| Small games | Panel, hints, sounds | Done: tickling, drawing signs, recipe with counting, flying, light in the dark, the signal |
| Start | - | Done: a page to choose the story |

Order: 1. approve this outline (done); 2. move shared code and separate the saves, with the first game unchanged (done); 3. chapters 0 and 1 as a playable sample (done); 4. chapters 2 and 3 (done); 5. chapters 4 and 5 and the optional things (done).

## Questions for the parent

The proposals are what the game does now; each can still be changed.

| Question | Proposal |
|---|---|
| Is the hero a fox or the otter from the first game? | The fox |
| Are the names right? | As in the table above |
| Is a mother and child being apart too sad for the child? | As soon as Drizzle is found, Grandma Moss says that she is surely looking for him too; they meet again on the same night |
