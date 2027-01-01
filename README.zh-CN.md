[English](README.md) | 中文

# 故事小镇

在线玩：<https://lizhaozhen.github.io/story-town/>

给小朋友玩的网页小游戏，可以用中文或英文玩。画面、台词和声音都是原创的。选好玩家后，再选一个故事：

| 故事 | 内容 | 状态 |
|---|---|---|
| 三只小猪 | 小水獭帮三只小猪盖房子，并弄明白大灰狼为什么吹倒房子。来自传统民间故事 | 完整 |
| 小红帽 | 穿过森林去看外婆：家庭暗号、聪明地回答陌生人，还有一只学会开口问的狼。传统民间故事，重新讲述 | 完整 |
| 云朵魔法学校 | 小狐狸在云朵上的学校学魔法。原创故事 | 完整 |
| 数字岛大冒险 | 数学闯关：小仓鼠在 5 座岛上解难题，帮灯塔找回光珠。原创故事 | 完整 |
| 数学列车 | 小学 1 到 6 年级数学：小熊猫开着小火车去 6 个车站，每一课都有故事、黑板讲解和习题。原创故事 | 完整 |

- 三只小猪：一个小谜题，每一章玩法不同，还有支线任务、20 颗糖果、7 张贴纸
- 小红帽：猜谜语、聪明的回答、跳石头记忆、仔细观察、公平分享、两个结局、送信支线、20 颗草莓、8 张贴纸
- 云朵魔法学校：给瞌睡的大门挠痒痒，用手指画魔法符号，数着材料煮泡泡药水，骑扫帚飞行，用一圈光找影子，用歌声或彩虹发大信号，追逃跑的茶杯，20 颗星星糖、8 张贴纸
- 数字岛大冒险：25 关、20 种题（数数、图形、加减、比较、推理），分 3-4、5-6 和 7-8 岁三档，75 颗星星、7 张贴纸
- 数学列车：30 课和 6 次综合闯关，题目随机生成，答错两次就一步步讲解，108 颗星星、8 张贴纸
- 不会失败。没有箭头：小气泡表示谁在等你，小鸟或发光的树叶会来带路
- 一台设备最多 6 个玩家账号，每个故事各自自动存档
- 可选的云端存档：每个玩家有自己的名字和密码，在任何电脑上都能接着玩（[设置步骤](docs/cloud-setup.zh-CN.md)）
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
| 游戏规则：三只小猪 | [docs/game-rules.zh-CN.md](docs/game-rules.zh-CN.md) |
| 小红帽：故事、章节、规则 | [docs/red-hood.zh-CN.md](docs/red-hood.zh-CN.md) |
| 游戏规则和故事大纲：云朵魔法学校 | [docs/magic-school.zh-CN.md](docs/magic-school.zh-CN.md) |
| 数字岛大冒险：故事、关卡、题型 | [docs/number-island.zh-CN.md](docs/number-island.zh-CN.md) |
| 数学列车：故事、课程、题目 | [docs/number-express.zh-CN.md](docs/number-express.zh-CN.md) |
| 账号和存档数据 | [docs/save-data.zh-CN.md](docs/save-data.zh-CN.md) |
| 云端玩家：API、数据库、同步 | [docs/cloud.zh-CN.md](docs/cloud.zh-CN.md) |
| 打开云端存档的步骤 | [docs/cloud-setup.zh-CN.md](docs/cloud-setup.zh-CN.md) |
| 运行、配置、部署、排查问题 | [docs/operations.zh-CN.md](docs/operations.zh-CN.md) |
| 测试和性能 | [docs/testing.zh-CN.md](docs/testing.zh-CN.md) |
| 安全和隐私 | [docs/security.zh-CN.md](docs/security.zh-CN.md) |
| 决策和限制 | [docs/decisions.zh-CN.md](docs/decisions.zh-CN.md) |
| 变更记录 | [docs/changelog.zh-CN.md](docs/changelog.zh-CN.md) |

想在一页里看到游戏的全部图片：运行 `npm run dev`，打开 http://localhost:5180/samples/pictures.html（[源文件](samples/pictures.html)）。
