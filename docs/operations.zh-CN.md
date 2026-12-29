[English](operations.md) | 中文

# 运维

| 命令 | 作用 |
|---|---|
| `npm ci` | 按 `package-lock.json` 安装确定的版本 |
| `npm run dev` | 开发服务器，http://localhost:5180 |
| `npm test` | 单元测试 |
| `npm run build` | 类型检查，然后构建到 `dist/` |
| `npm run preview` | 用本地服务器打开 `dist/` |

## 配置

没有环境变量。

| 设置 | 位置 | 值 |
|---|---|---|
| 基础路径 | [vite.config.ts](../vite.config.ts) 的 `base` | `./`，仓库叫什么名字都能用 |
| 开发端口 | [vite.config.ts](../vite.config.ts) 的 `server.port` 和 `.claude/launch.json` | 5180 |
| 任务数量、糖果目标 | [src/core/story.ts](../src/core/story.ts) | `QUESTS`、`CANDY_GOAL` |
| 图片 | [src/game/art.ts](../src/game/art.ts) | 把某一项 SVG 换成自己的 |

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
| 没有语音 | 设备没有中文语音 | 在系统设置里安装；文字始终会显示 |
| 标签页在后台时很慢 | 浏览器会限制后台标签页 | 把标签页切到前面 |
