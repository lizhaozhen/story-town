[English](README.md) | 中文

# 故事小镇：三只小猪

给小朋友玩的网页小游戏。小水獭在小镇里走来走去，帮三只小猪找材料、盖房子，再一起面对大灰狼。游戏可以用中文或英文玩。故事来自传统民间故事，这里的画面、台词和声音都是原创的。

- 绘本一样的故事，藏着一个小谜题；每一章玩法不同，还有支线任务、20 颗糖果、7 张贴纸，不会失败
- 没有箭头：小气泡表示谁在等你，小鸟会来带路
- 一台设备最多 6 个玩家账号，各自自动存档
- 可选的云端存档：每个玩家有自己的名字和密码，在任何电脑上都能接着玩（[还没有连接](docs/cloud-setup.zh-CN.md)）
- 文字和朗读都有中文和英文；在标题页或菜单里切换
- 支持鼠标、触屏和键盘；平板、手机、电脑都能玩
- 纯静态网站：不做跟踪，可直接放到 GitHub Pages；只有云端存档需要外部服务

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
| 云端玩家：API、数据库、同步 | [docs/cloud.zh-CN.md](docs/cloud.zh-CN.md) |
| 打开云端存档的步骤 | [docs/cloud-setup.zh-CN.md](docs/cloud-setup.zh-CN.md) |
| 运行、配置、部署、排查问题 | [docs/operations.zh-CN.md](docs/operations.zh-CN.md) |
| 测试和性能 | [docs/testing.zh-CN.md](docs/testing.zh-CN.md) |
| 安全和隐私 | [docs/security.zh-CN.md](docs/security.zh-CN.md) |
| 决策和限制 | [docs/decisions.zh-CN.md](docs/decisions.zh-CN.md) |
| 变更记录 | [docs/changelog.zh-CN.md](docs/changelog.zh-CN.md) |

想在一页里看到游戏的全部图片：运行 `npm run dev`，打开 http://localhost:5180/samples/pictures.html（[源文件](samples/pictures.html)）。
