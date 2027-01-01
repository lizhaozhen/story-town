[English](operations.md) | 中文

# 运维

| 命令 | 作用 |
|---|---|
| `npm ci` | 按 `package-lock.json` 安装确定的版本 |
| `npm run dev` | 开发服务器，http://localhost:5180 |
| `npm test` | 单元测试 |
| `npm run build` | 类型检查，然后构建到 `dist/` |
| `npm run dev:cloud` | 在 http://localhost:5181 打开游戏，配一个临时的 Supabase 替身（端口 5182）。需要 Node.js 22.18+ 或 23.6+ |
| `npm run check:cloud` | 测试 `.env` 里的真实 Supabase 项目。Node.js 版本要求相同 |
| `npm run preview` | 用本地服务器打开 `dist/` |

## 配置

[.env](../.env) 里有两个环境变量，都是公开的，构建时读取：

| 变量 | 默认值 | 影响 |
|---|---|---|
| `VITE_CLOUD_URL` | `https://evyveomhulifzsgbwowa.supabase.co` | Supabase 项目网址。两个都填了才会打开云端存档 |
| `VITE_CLOUD_KEY` | `sb_publishable_…`, 本来就是公开的 | publishable key；填 secret key 会停止构建 |

| 设置 | 位置 | 值 |
|---|---|---|
| 基础路径 | [vite.config.ts](../vite.config.ts) 的 `base` | `./`，仓库叫什么名字都能用 |
| 开发端口 | [vite.config.ts](../vite.config.ts) 的 `server.port` 和 `.claude/launch.json` | 5180 |
| 任务数量、糖果目标（三只小猪） | [src/core/story.ts](../src/core/story.ts) | `QUESTS`、`CANDY_GOAL` |
| 手指可以离魔法符号多远 | [src/magic/signs.ts](../src/magic/signs.ts) | `REACH`，方框 300 单位里的 38；越大越容易 |
| 配方、搅拌圈数 | [src/magic/potion.ts](../src/magic/potion.ts) | `RECIPES`；`TURNS`，3 |
| 飞行课的星星数、送上高塔的光、多近算接到 | [src/magic/flight.ts](../src/magic/flight.ts) | `FLY_STARS`，10；`FLY_LIGHTS`，6；`CATCH`，74，越大越容易 |
| 找影子：多近、停多久、多久后帮忙 | [src/magic/night.ts](../src/magic/night.ts) | `NEAR`，100，越大越容易；`LOOK`，600 毫秒；`HELP`，9,000 毫秒 |
| 星星糖总数、贴纸需要几颗 | [src/magic/story.ts](../src/magic/story.ts) | `STAR_TOTAL`，20（同时在 [layout.ts](../src/magic/layout.ts) 的 `STARS` 里加位置）；`STAR_GOAL`，12 |
| 数字岛：每关有哪些难度、贴纸需要几颗星星 | [src/math/questions.ts](../src/math/questions.ts)、[src/math/story.ts](../src/math/story.ts) | `CLIMB` 和 `CLIMB_IN_MIX`，每题一个难度；`CHALLENGES`，3；`STAR_STICKER`，60 |
| 图片 | [src/game/art.ts](../src/game/art.ts) | 把某一项换成自己的 SVG；在 `/samples/pictures.html` 看全部图片，用 `?q=pig&k=2` 只看一部分（名字、放大倍数） |

## 部署到 GitHub Pages

每次推送到 `main`，[.github/workflows/deploy.yml](../.github/workflows/deploy.yml) 会自动测试、构建和发布。

1. 把项目推送到 GitHub 仓库的 `main` 分支。
2. 在仓库里打开 **Settings → Pages**，把 **Source** 设为 **GitHub Actions**。
3. 如果第一次运行因为第 2 步没做而失败，重新运行一次。

网址是 `https://<用户名>.github.io/<仓库名>/`；本项目是 <https://lizhaozhen.github.io/story-town/>，仓库是 [lizhaozhen/story-town](https://github.com/lizhaozhen/story-town)。GitHub 免费版要求仓库是公开的。

## 常见问题

| 现象 | 原因 | 解决 |
|---|---|---|
| `Port 5180 is already in use` | 端口被其他程序占用 | 改 `server.port` |
| `npm i` 报错 `Cannot read properties of null (reading 'edgesOut')` | npm 10.9.2 解析新依赖时的问题 | `npm ci` 正常；要加依赖用 `npm i --legacy-peer-deps` |
| Pages 部署步骤失败 | 没有设置 Pages 来源 | 做上面的第 2 步 |
| 进度不见了 | 无痕窗口、清除了浏览器数据，或换了浏览器或网址 | 使用存档码 |
| 没有语音 | 设备没有所选语言的语音 | 在系统设置里安装；文字始终会显示 |
| 在 Claude 桌面应用的浏览器面板里，有音效但不朗读 | 面板能列出语音，但每句话一发出就立刻结束，没有念（2026-12-31 实测；同样的话在 Chrome 里能念） | 用 Chrome 玩；用存档码把进度带过去 |
| 标签页在后台时很慢 | 浏览器会限制后台标签页 | 把标签页切到前面 |
