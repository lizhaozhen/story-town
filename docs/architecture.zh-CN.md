[English](architecture.md) | 中文

# 架构

```mermaid
flowchart LR
  UI[HTML 界面 src/ui] --> Main[src/main.ts]
  Main --> Game[Phaser 场景 src/game]
  Game --> UI
  Game --> Session[Session]
  Session --> Rules[故事规则 src/core]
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
| PGlite | 0.6.4 | 只用于测试：在 Node 里运行真正的 Postgres | 不需要账号和 Docker 就能测试权限规则 |
| HTML/CSS | - | 菜单、表单、对话 | 文字输入、焦点、读屏不用额外写代码 |

## 代码结构

| 文件 | 职责 |
|---|---|
| [src/main.ts](../src/main.ts) | 入口：启动和关闭游戏，处理窗口大小变化 |
| [src/core/story.ts](../src/core/story.ts) | 规则、任务台词、存档类型、存档修复 |
| [src/core/accounts.ts](../src/core/accounts.ts) | 账号、localStorage、存档码 |
| [src/core/session.ts](../src/core/session.ts) | 当前玩家的存档，每次变化都写入 |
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
| [src/game/layout.ts](../src/game/layout.ts) | 房子、材料、糖果、景物的位置 |
| [src/game/WorldScene.ts](../src/game/WorldScene.ts) | 地图、移动、捡东西、所有剧情 |
| [src/game/Guide.ts](../src/game/Guide.ts) | 等待的朋友头上的气泡，和带路的小鸟 |
| [src/game/Ducks.ts](../src/game/Ducks.ts) | 鸭妈妈和跟着小水獭走的小鸭子 |
| [src/game/BuildScene.ts](../src/game/BuildScene.ts) | 盖房子界面 |
| [src/ui/ui.ts](../src/ui/ui.ts) | HTML 界面：任务栏、对话、菜单 |
| [src/ui/games.ts](../src/ui/games.ts) | 绘本页面和小游戏：砖头图案、关门窗、煮汤 |
| [src/ui/accounts.ts](../src/ui/accounts.ts) | 标题页：创建、登录、找回、管理玩家 |
| [src/ui/sound.ts](../src/ui/sound.ts) | 合成音效和浏览器语音 |
| [src/ui/dom.ts](../src/ui/dom.ts) | 创建元素的小工具 |
| [src/style.css](../src/style.css) | 样式 |

`src/core` 不依赖 Phaser 和网页，可以单独测试。规则函数接收一个存档，返回新存档；如果这一步不允许，就返回原对象。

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
  S->>A: updateSave(id, save)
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
