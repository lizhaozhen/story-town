[English](README.md) | 中文

# 故事小镇：三只小猪

给小朋友玩的网页小游戏。小水獭在小镇里走来走去，帮三只小猪找材料、盖房子，再一起面对大灰狼。游戏文字是中文。故事来自传统民间故事，这里的画面、台词和声音都是原创的。

- 有任务和指路箭头，20 颗糖果，5 张贴纸，不会失败
- 一台设备最多 6 个玩家账号，各自自动存档
- 支持鼠标、触屏和键盘；平板、手机、电脑都能玩
- 纯静态网站：没有服务器，不做跟踪，可直接放到 GitHub Pages

## 快速开始

需要 Node.js 22.12 或更新版本。

```bash
npm ci
```

```bash
npm run dev
```

打开 http://localhost:5180。

## 文档

| 主题 | 文件 |
|---|---|
| 架构、技术栈、代码结构 | [docs/architecture.zh-CN.md](docs/architecture.zh-CN.md) |
| 游戏规则 | [docs/game-rules.zh-CN.md](docs/game-rules.zh-CN.md) |
| 账号和存档数据 | [docs/save-data.zh-CN.md](docs/save-data.zh-CN.md) |
| 运行、配置、部署、排查问题 | [docs/operations.zh-CN.md](docs/operations.zh-CN.md) |
| 测试和性能 | [docs/testing.zh-CN.md](docs/testing.zh-CN.md) |
| 安全和隐私 | [docs/security.zh-CN.md](docs/security.zh-CN.md) |
| 决策和限制 | [docs/decisions.zh-CN.md](docs/decisions.zh-CN.md) |
| 变更记录 | [docs/changelog.zh-CN.md](docs/changelog.zh-CN.md) |

本项目没有 HTTP API 和数据库，所以没有这两份文档；存储的数据格式见“账号和存档数据”。
