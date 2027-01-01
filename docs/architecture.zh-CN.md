[English](architecture.md) | 中文

# 架构

```mermaid
flowchart LR
  UI[HTML 界面 src/ui] --> Main[src/main.ts]
  Main --> Game[Phaser 场景 src/game、src/magic、src/red]
  Main --> Page[普通网页：数字岛 src/math，数学列车 src/train]
  Page --> UI
  Page --> Session
  Game --> UI
  Game --> Session[Session]
  Session --> Rules[Progress：每个故事的规则]
  Session --> Store[AccountStore]
  Store --> LS[(localStorage)]
  Main --> Sync[CloudSync]
  Sync --> Session
  Sync --> Cloud[src/cloud]
  Cloud -.-> SB[(Supabase，可选)]
```

全部在浏览器里运行。没有打开云端存档时，网页加载完以后没有任何网络请求。打开后，只有 [src/cloud](../src/cloud) 会联网，见[云端玩家](cloud.zh-CN.md)。

## 技术栈

| 工具 | 版本 | 用途 | 为什么选它 |
|---|---|---|---|
| Phaser | 3.90.0 | 地图、镜头、碰撞、动画、拖动 | 完整的 2D 引擎，支持触屏；自己写代码更多 |
| TypeScript | 7.1.2 | 全部代码 | 能查出任务和存档数据里的错误 |
| Vite | 7.3.8 | 开发服务器和构建 | 快，输出静态文件，支持相对路径 |
| Vitest | 4.1.12 | 单元测试 | 和 Vite 共用配置 |
| supabase-js | 2.121.0 | 登录会话和玩家自己的一行数据；打开云端存档时才加载 | 官方客户端，会正确续期会话 |
| Supabase CLI | 3.8.0 | 更新云端项目的数据库、设置和云函数；只在开发时用 | 改动都留在仓库的文件里，而不是在后台手动点 |
| PGlite | 0.6.4 | 只用于测试：在 Node 里运行真正的 Postgres | 不需要账号和 Docker 就能测试权限规则 |
| HTML/CSS | - | 菜单、表单、对话 | 文字输入、焦点、读屏不用额外写代码 |

## 代码结构

| 文件 | 职责 |
|---|---|
| [src/main.ts](../src/main.ts) | 入口：先选玩家，再选故事，然后启动这个故事的场景；负责关闭场景和处理窗口大小变化 |
| [src/core/progress.ts](../src/core/progress.ts) | 一个玩家的全部进度：每个故事一份存档；负责转换、合并和比较 |
| [src/core/story.ts](../src/core/story.ts) | 三只小猪：规则、任务台词、存档类型、存档修复 |
| [src/core/accounts.ts](../src/core/accounts.ts) | 账号、localStorage、存档码 |
| [src/core/session.ts](../src/core/session.ts) | 当前玩家的进度，每次变化都写入。`game(id)` 只把一个故事自己的部分交给它 |
| [src/core/i18n.ts](../src/core/i18n.ts) | `t('中文', 'English')`：两种语言在代码里并排写 |
| [src/ui/language.ts](../src/ui/language.ts) | 切换并记住语言 |
| [src/core/sync.ts](../src/core/sync.ts) | 什么时候上传、冲突、重试；不含 Supabase 代码 |
| [src/cloud/cloud.ts](../src/cloud/cloud.ts) | 唯一和 Supabase 通信的文件 |
| [src/cloud/key.ts](../src/cloud/key.ts) | 拒绝 secret key，构建时也检查 |
| [src/cloud/password.ts](../src/cloud/password.ts) | 帮忙想密码 |
| [supabase](../supabase) | 数据库脚本和云函数 |
| [scripts](../scripts) | `dev:cloud` 和 `check:cloud` |
| [src/game/art.ts](../src/game/art.ts) | 全部图片的名字和尺寸清单；渲染成 canvas |
| [src/game/pictures](../src/game/pictures) | SVG 画面：`characters`（角色）、`houses`（房子）、`nature`（植物、物品、地面、标题背景）、`props`（小动物、信、画、帐篷、食物、气泡）和 `brush`（毛发、稻草、草叶、光影） |
| [src/game/WalkScene.ts](../src/game/WalkScene.ts) | 两张地图共用的部分：走路、镜头、眨眼、保存位置、点朋友、剧情里的镜头移动 |
| [src/game/layout.ts](../src/game/layout.ts) | 三只小猪：房子、材料、糖果、景物的位置 |
| [src/game/WorldScene.ts](../src/game/WorldScene.ts) | 三只小猪：地图、捡东西、所有剧情 |
| [src/game/Guide.ts](../src/game/Guide.ts) | 等待的朋友头上的气泡，和带路的小鸟或发光树叶 |
| [src/game/Ducks.ts](../src/game/Ducks.ts) | 鸭妈妈和跟着小水獭走的小鸭子 |
| [src/game/BuildScene.ts](../src/game/BuildScene.ts) | 盖房子界面 |
| [src/magic/story.ts](../src/magic/story.ts) | 云朵魔法学校：规则、存档类型、修复、合并 |
| [src/magic/signs.ts](../src/magic/signs.ts) | 魔法符号，以及跟随手指画线；不含网页和 Phaser 代码 |
| [src/magic/potion.ts](../src/magic/potion.ts) | 配方、放材料、计算勺子转了几圈；不含网页和 Phaser 代码 |
| [src/magic/flight.ts](../src/magic/flight.ts) | 星星和云朵飞在哪里，以及漏掉星星后的帮助；不含 Phaser 代码 |
| [src/magic/night.ts](../src/magic/night.ts) | 影子躲在哪里，以及光在一个影子上停了多久；不含 Phaser 代码 |
| [src/magic/layout.ts](../src/magic/layout.ts) | 花园里的位置，以及穿过大门的路线 |
| [src/magic/MagicScene.ts](../src/magic/MagicScene.ts) | 花园地图和剧情 |
| [src/magic/FlyScene.ts](../src/magic/FlyScene.ts) | 飞行：飞行课，以及把光送上高塔 |
| [src/magic/NightScene.ts](../src/magic/NightScene.ts) | 一圈光和四个影子 |
| [src/magic/SignalScene.ts](../src/magic/SignalScene.ts) | 歌声或彩虹，以及毛毛雨的妈妈 |
| [src/magic/stage.ts](../src/magic/stage.ts) | 这三个场景共用的部分：盖在隐藏的地图上、适应各种屏幕的全屏画面 |
| [src/magic/games.ts](../src/magic/games.ts) | 小游戏：给大门挠痒痒、画符号、煮药水 |
| [src/magic/pictures.ts](../src/magic/pictures.ts) | 云朵魔法学校的 SVG 画面：场景、小枫、苔奶奶、灯笼 |
| [src/magic/lessons.ts](../src/magic/lessons.ts) | 第 2 和第 3 章的 SVG 画面：扣扣、风阿姨、厨房、扫帚、天上的星星 |
| [src/magic/dragons.ts](../src/magic/dragons.ts) | 第 4 和第 5 章的 SVG 画面：毛毛雨、他的妈妈、影子、茶杯、夜晚、信号和礼物 |
| [src/math/story.ts](../src/math/story.ts) | 数字岛：关卡、星星、存档类型、修复、合并 |
| [src/math/questions.ts](../src/math/questions.ts) | 随机出所有的题；不含网页代码 |
| [src/math/tale.ts](../src/math/tale.ts) | 故事文字 |
| [src/math/play.ts](../src/math/play.ts) | 屏幕上的一关，以及 7 种答题方式 |
| [src/math/figures.ts](../src/math/figures.ts) | 网页上的图形、时钟和图形画 |
| [src/math/IslandMap.ts](../src/math/IslandMap.ts) | 小岛地图、年龄、成绩、剧情 |
| [src/math/pictures.ts](../src/math/pictures.ts) | 数字岛的 SVG 画面 |
| [src/math/math.css](../src/math/math.css) | 数字岛的样式 |
| [src/train/story.ts](../src/train/story.ts) | 数学列车：站点、星星、存档类型、修复、合并 |
| [src/train/lessons](../src/train/lessons) | 30 课的故事、讲解和出题规则；不含网页代码 |
| [src/train/lesson.ts](../src/train/lesson.ts) | 一课和一道题由什么组成 |
| [src/train/board.ts](../src/train/board.ts) | 黑板上的图，输出 SVG 文字；不含网页代码 |
| [src/train/play.ts](../src/train/play.ts) | 屏幕上的一课：黑板、题目、数字键盘 |
| [src/train/TrainMap.ts](../src/train/TrainMap.ts) | 车厢、车站、成绩、剧情 |
| [src/train/tale.ts](../src/train/tale.ts)、[pictures.ts](../src/train/pictures.ts)、[train.css](../src/train/train.css) | 故事文字、SVG 画面、样式 |
| [src/red/story.ts](../src/red/story.ts) | 小红帽：规则、存档类型、修复、合并 |
| [src/red/puzzles.ts](../src/red/puzzles.ts) | 跳石头和分饼干的规则；不含网页和 Phaser 代码 |
| [src/red/layout.ts](../src/red/layout.ts) | 森林里的位置，以及过石头、绕开障碍的路线 |
| [src/red/RedScene.ts](../src/red/RedScene.ts) | 森林地图和故事场景 |
| [src/red/games.ts](../src/red/games.ts) | 小游戏：装篮子、聪明的回答、跳石头、仔细看、哨子、暗号、分饼干 |
| [src/red/people.ts](../src/red/people.ts), [pictures.ts](../src/red/pictures.ts), [red.css](../src/red/red.css) | SVG 画面、样式 |
| [src/ui/ui.ts](../src/ui/ui.ts) | HTML 界面：任务栏、对话、菜单 |
| [src/ui/stories.ts](../src/ui/stories.ts) | `STORIES`：每个故事的名字、封面、任务、糖果和贴纸；选故事的页面 |
| [src/ui/games.ts](../src/ui/games.ts) | 绘本页面和小游戏：砖头图案、关门窗、煮汤 |
| [src/ui/accounts.ts](../src/ui/accounts.ts) | 标题页：创建、登录、找回、管理玩家 |
| [src/ui/sound.ts](../src/ui/sound.ts) | 合成音效和浏览器语音 |
| [src/ui/dom.ts](../src/ui/dom.ts) | 创建元素的小工具 |
| [src/style.css](../src/style.css) | 样式 |

`src/core`，以及 `src/magic` 里的 `story.ts`、`signs.ts`、`potion.ts`、`flight.ts` 和 `night.ts`，`src/math` 里的 `story.ts` 和 `questions.ts`，都不依赖 Phaser 和网页，可以单独测试。规则函数接收一个存档，返回新存档；如果这一步不允许，就返回原对象。

## 从标题页到故事

```mermaid
flowchart LR
  T[标题页：玩家] --> P[play：会话和同步] --> C[choose：showStories]
  C -->|pigs| W[WorldScene]
  C -->|magic| M[MagicScene]
  C -->|red| H[RedScene]
  H -->|菜单：换一个故事| C
  C -->|math| I[IslandMap]
  C -->|train| E[TrainMap]
  E -->|一课| B[playStop]
  B --> E
  E -->|菜单：换一个故事| C
  I -->|一关| Q[playLevel]
  Q --> I
  I -->|菜单：换一个故事| C
  M -->|第 3 和第 5 章| F[FlyScene]
  M -->|第 4 章| N[NightScene]
  M -->|第 5 章| G[SignalScene]
  F --> M
  N --> M
  G --> M
  W -->|菜单：换一个故事| C
  M -->|菜单：换一个故事| C
  C -->|换一个玩家| T
```

**增加一个故事：** 写好规则和存档类型，在 [progress.ts](../src/core/progress.ts) 的 `Progress` 里加上它的部分，在 `STORIES` 里加一项，写一个继承 `WalkScene` 的场景，并把场景加到 [main.ts](../src/main.ts) 的 `SCENES`。不用 Phaser 的故事加到那里的 `PAGES`，例如 `IslandMap` 和 `TrainMap`；它的图片在 [art.ts](../src/game/art.ts) 里标上 `page`，就不会为它们生成 canvas。类型检查会指出还缺哪些地方。只有现有部分换了位置时，才提高 `PROGRESS_VERSION`。

## 捡东西的流程

```mermaid
sequenceDiagram
  participant W as WorldScene
  participant R as story.ts
  participant S as Session
  participant A as AccountStore
  participant H as Hud
  W->>R: collectMaterial(save, id)
  R-->>W: 新存档
  W->>S: set(save)
  S->>A: updateSave(id, progress)
  A->>A: 写入 localStorage
  S->>H: update(save)
```

`AccountStore` 和 `Session` 返回 Promise，但写入 localStorage 发生在返回之前，所以关闭网页不会丢进度。

## 错误处理

| 情况 | 行为 |
|---|---|
| 游戏无法启动 | 显示说明和“再试一次”按钮 |
| 存储被禁用或已满 | 继续在内存里玩；账号页会提示进度会消失 |
| 账号在另一个标签页被删除 | 下一次存档时回到账号页 |
| 名字或存档码不对 | 在输入框旁显示 `AccountError` 的内容 |
| 没有网络 | 继续玩；底部提示进度先存在这台设备，之后自动上传 |
| 登录过期或密码被改 | 继续玩；底部提示重新登录 |
