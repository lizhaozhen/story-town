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
| `VITE_CLOUD_URL` | 空 | Supabase 项目网址。两个都填了才会打开云端存档 |
| `VITE_CLOUD_KEY` | 空 | publishable key；填 secret key 会停止构建 |

| 设置 | 位置 | 值 |
|---|---|---|
| 基础路径 | [vite.config.ts](../vite.config.ts) 的 `base` | `./`，仓库叫什么名字都能用 |
| 开发端口 | [vite.config.ts](../vite.config.ts) 的 `server.port` 和 `.claude/launch.json` | 5180 |
| 任务数量、糖果目标 | [src/core/story.ts](../src/core/story.ts) | `QUESTS`、`CANDY_GOAL` |
| 图片 | [src/game/art.ts](../src/game/art.ts) | 把某一项换成自己的 SVG；在 `/samples/pictures.html` 看全部图片，用 `?q=pig&k=2` 只看一部分（名字、放大倍数） |

## 部署到 GitHub Pages

每次推送到 `main`，[.github/workflows/deploy.yml](../.github/workflows/deploy.yml) 会自动测试、构建和发布。

1. 把项目推送到 GitHub 仓库的 `main` 分支。
2. 在仓库里打开 **Settings → Pages**，把 **Source** 设为 **GitHub Actions**。
3. 如果第一次运行因为第 2 步没做而失败，重新运行一次。

网址是 `https://<用户名>.github.io/<仓库名>/`。GitHub 免费版要求仓库是公开的。

## 常见问题

| 现象 | 原因 | 解决 |
|---|---|---|
| `Port 5180 is already in use` | 端口被其他程序占用 | 改 `server.port` |
| `npm i` 报错 `Cannot read properties of null (reading 'edgesOut')` | npm 10.9.2 解析新依赖时的问题 | `npm ci` 正常；要加依赖用 `npm i --legacy-peer-deps` |
| Pages 部署步骤失败 | 没有设置 Pages 来源 | 做上面的第 2 步 |
| 进度不见了 | 无痕窗口、清除了浏览器数据，或换了浏览器或网址 | 使用存档码 |
| 没有语音 | 设备没有所选语言的语音 | 在系统设置里安装；文字始终会显示 |
| 标签页在后台时很慢 | 浏览器会限制后台标签页 | 把标签页切到前面 |
