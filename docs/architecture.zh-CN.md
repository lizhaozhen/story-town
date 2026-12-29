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
```

全部在浏览器里运行。网页加载完以后没有任何网络请求。

## 技术栈

| 工具 | 版本 | 用途 | 为什么选它 |
|---|---|---|---|
| Phaser | 3.90.0 | 地图、镜头、碰撞、动画、拖动 | 完整的 2D 引擎，支持触屏；自己写代码更多 |
| TypeScript | 7.1.2 | 全部代码 | 能查出任务和存档数据里的错误 |
| Vite | 7.3.8 | 开发服务器和构建 | 快，输出静态文件，支持相对路径 |
| Vitest | 4.1.12 | 单元测试 | 和 Vite 共用配置 |
| HTML/CSS | - | 菜单、表单、对话 | 文字输入、焦点、读屏不用额外写代码 |

## 代码结构

| 文件 | 职责 |
|---|---|
| [src/main.ts](../src/main.ts) | 入口：启动和关闭游戏，处理窗口大小变化 |
| [src/core/story.ts](../src/core/story.ts) | 规则、任务台词、存档类型、存档修复 |
| [src/core/accounts.ts](../src/core/accounts.ts) | 账号、localStorage、存档码 |
| [src/core/session.ts](../src/core/session.ts) | 当前玩家的存档，每次变化都写入 |
| [src/game/art.ts](../src/game/art.ts) | 全部图片（SVG 字符串），渲染成 canvas |
| [src/game/layout.ts](../src/game/layout.ts) | 房子、材料、糖果、景物的位置 |
| [src/game/WorldScene.ts](../src/game/WorldScene.ts) | 地图、移动、捡东西、小猪、大灰狼结局 |
| [src/game/BuildScene.ts](../src/game/BuildScene.ts) | 盖房子界面 |
| [src/ui/ui.ts](../src/ui/ui.ts) | HTML 界面：账号、任务栏、对话、菜单 |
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

## 错误处理

| 情况 | 行为 |
|---|---|
| 游戏无法启动 | 显示说明和“再试一次”按钮 |
| 存储被禁用或已满 | 继续在内存里玩；账号页会提示进度会消失 |
| 账号在另一个标签页被删除 | 下一次存档时回到账号页 |
| 名字或存档码不对 | 在输入框旁显示 `AccountError` 的内容 |
