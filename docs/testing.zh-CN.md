[English](testing.md) | 中文

# 测试和性能

`npm test` 运行 6 个文件里的 48 个测试，不需要浏览器。

| 文件 | 覆盖内容 |
|---|---|
| [tests/story.test.ts](../tests/story.test.ts) | 完整故事、顺序不对的步骤、重复操作、糖果贴纸、重玩、损坏的存档、版本 1 的转换、合并（500 组随机存档，顺序任意） |
| [tests/accounts.test.ts](../tests/accounts.test.ts) | 存档互相独立、名字、数量上限、存档码、删除、存储损坏或已满、版本 1 的玩家、本地玩家并入云端玩家 |
| [tests/sync.test.ts](../tests/sync.test.ts) | 上传时机、两台设备同时玩、断网、更新的游戏版本 |
| [tests/cloud.test.ts](../tests/cloud.test.ts) | 创建、登录、锁定、找回、删除；另一个玩家读不到也改不了；弱密码；secret key |
| [tests/i18n.test.ts](../tests/i18n.test.ts) | 代码里每处中文都有英文；切换；英文的密码建议 |
| [tests/layout.test.ts](../tests/layout.test.ts) | 物品数量、id 唯一、没有物品卡在树、池塘或房子里 |

测试自己生成数据，没有造数据脚本。[tests/fake-supabase.ts](../tests/fake-supabase.ts) 在真正的 Postgres（PGlite）里运行真实的数据库脚本，并运行真实的云函数代码；但 Supabase Auth 和网关是模仿的。

## 0.2.0 版检查过的内容

在 Claude 桌面应用的浏览器（Chromium）里，用 `npm run dev:cloud` 检查了：给版本 1 的玩家设密码并保留进度；游戏中由第二个会话加入糖果，两边的都保留；断网、退出、重新登录后补传；输错 5 次后锁定；恢复码；刷新后保持登录；新玩家从第一句话玩到结局（大部分在 375 x 812 下）。操作由脚本完成：小水獭真的走到每个物品旁，点击真实的对话按钮，房子零件用模拟点击放好。

英文版：新玩家从第一句话玩到结局，屏幕上和送去朗读的 42 句话里都没有残留中文；游戏中途切回中文；375 x 812 下的标题页和菜单。

**没有检查**：真实的 Supabase 项目、真实的 iPad 或手机、Safari 和 Firefox、语音和音效听起来的效果、GitHub 上的部署流程、打印恢复码。

## 0.1.0 版手动检查过的内容

在 Claude 桌面应用的浏览器（Chromium）里，用 1180 x 820 和 375 x 812 两种尺寸检查了：创建账号、刷新后继续、点小猪、拖动和点击零件、完整故事到结局、13 颗糖果、贴纸册、存档码导出和导入、重玩、切换和删除玩家，以及放在子目录下的正式构建。故事的一部分由脚本把小水獭移到每个物品旁完成。

**没有检查**：真实的 iPad 或手机、Safari 和 Firefox、语音和音效听起来的效果、GitHub 上的部署流程。

## 体积

来自 0.2.0 版的 `npm run build`，云端存档关闭。打开后会多一个 230 kB 的单独文件（gzip 61 kB）：

| 文件 | 大小 | Gzip |
|---|---|---|
| JavaScript（大部分是 Phaser） | 1,272 kB | 356 kB |
| CSS | 6.8 kB | 2.2 kB |
| HTML | 0.8 kB | 0.5 kB |

没有测帧率，因为测试窗口在后台被限速。下一步：在孩子自己的平板上测。
