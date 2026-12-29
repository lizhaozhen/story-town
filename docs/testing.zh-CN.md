[English](testing.md) | 中文

# 测试和性能

`npm test` 运行 3 个文件里的 13 个测试，不需要浏览器。

| 文件 | 覆盖内容 |
|---|---|
| [tests/story.test.ts](../tests/story.test.ts) | 完整故事、顺序不对的步骤、重复操作、糖果贴纸、重玩、损坏的存档 |
| [tests/accounts.test.ts](../tests/accounts.test.ts) | 存档互相独立、名字、数量上限、存档码、删除、存储损坏或已满 |
| [tests/layout.test.ts](../tests/layout.test.ts) | 物品数量、id 唯一、没有物品卡在树、池塘或房子里 |

测试自己生成数据，没有造数据脚本。

## 0.1.0 版手动检查过的内容

在 Claude 桌面应用的浏览器（Chromium）里，用 1180 x 820 和 375 x 812 两种尺寸检查了：创建账号、刷新后继续、点小猪、拖动和点击零件、完整故事到结局、13 颗糖果、贴纸册、存档码导出和导入、重玩、切换和删除玩家，以及放在子目录下的正式构建。故事的一部分由脚本把小水獭移到每个物品旁完成。

**没有检查**：真实的 iPad 或手机、Safari 和 Firefox、语音和音效听起来的效果、GitHub 上的部署流程。

## 体积

来自 0.1.0 版的 `npm run build`：

| 文件 | 大小 | Gzip |
|---|---|---|
| JavaScript（大部分是 Phaser） | 1,252 kB | 348 kB |
| CSS | 6.2 kB | 2.0 kB |
| HTML | 0.8 kB | 0.5 kB |

没有测帧率，因为测试窗口在后台被限速。下一步：在孩子自己的平板上测。
