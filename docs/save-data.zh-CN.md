[English](save-data.md) | 中文

# 账号和存档数据

源码：[src/core/accounts.ts](../src/core/accounts.ts)。玩家保存在这个浏览器里。打开云端存档后，玩家还可以有密码和云端副本；游戏始终以设备上的这份为工作副本，见[云端玩家](cloud.zh-CN.md)。

## 账号规则

| 规则 | 值 |
|---|---|
| 每个浏览器的账号数 | 6；登录云端玩家不受限制 |
| 名字 | 1～8 个字符，去掉首尾空格，同一设备上不能重名 |
| 头像 | `otter`、`pig-straw`、`pig-wood`、`pig-brick`、`wolf`、`candy` |
| 删除 | 要答对一道乘法题，不能恢复 |

## 自动存档

| 时机 | 内容 |
|---|---|
| 捡到糖果或材料、完成一步任务 | 立刻写入 |
| 走动时 | 位置，移动超过 4 像素时约每 2 秒一次 |
| 标签页隐藏或关闭 | 位置 |

## localStorage 里的键

| 键 | 内容 |
|---|---|
| `story-town:v2` | 所有玩家和存档（见下） |
| `story-town:v1` | 0.1.0 版的玩家。只在没有 `v2` 时读取，从不修改，相当于备份 |
| `story-town:player` | 已登录的云端玩家 id |
| `story-town:auth` | Supabase 会话（令牌，绝不含密码） |
| `story-town:lang` | `zh` 或 `en` |
| `story-town:sound` | `on` 或 `off` |

```json
{
  "version": 2,
  "accounts": [
    {
      "id": "my88ms4zojwqrf",
      "name": "小米",
      "avatar": "otter",
      "createdAt": 1798520438770,
      "updatedAt": 1798520438770,
      "save": {
        "version": 3, "round": 0, "chapter": 0, "phase": "meet", "collected": [], "candies": [],
        "found": [], "stickers": [], "guess": null, "ending": null, "x": 760, "y": 700
      },
      "cloud": null
    }
  ]
}
```

| 存档字段 | 含义 |
|---|---|
| `round` | 重玩过几次；版本 2 新增，转换来的存档是 `0` |
| `chapter`、`phase` | 故事进度，见[游戏规则](game-rules.zh-CN.md) |
| `collected` | 当前小猪的材料，例如 `straw-3` |
| `candies`、`stickers` | 已经得到的 |
| `found` | 这一轮找到的东西，版本 3 新增：`duck-0..2`（小鸭子）、`clue-0..2`（画的碎片）、`gift-0..2`（礼物）、`nest-0`（小鸭子回家了） |
| `guess`、`ending` | 大灰狼环节的选择 |
| `x`、`y` | 在 2400 x 1500 地图上的位置 |

`cloud` 是 `null` 或 `{"id", "pending"}`；`pending` 表示这台设备还有没上传的进度。

每次读取都会检查数据：不认识的 id 会去掉，数字限制在有效范围内，损坏的存档会变成新存档。

## 存档码

`ST1.` 加上 JSON `{name, avatar, save}` 的 Base64。0.1.0 版实测一份通关存档的长度是 460 个字符。导入时最多接受 10,000 个字符，并且总是新增账号；重名时加数字（`小米2`）。存档码是一份复制品，两台设备之后不会同步。

## 修改格式

| 原版本 | 转换方式 |
|---|---|
| 1 | `round` 设为 `0`，然后同版本 2 |
| 2 | `found` 设为空。第 4 章以前是结束，现在是新的最后一章，所以已通关的玩家可以接着玩。糖果和贴纸保留 |

提高 `SAVE_VERSION`，在 `sanitizeSave` 里转换所有旧版本，在 `mergeSaves` 和 `sameSave` 里加上新字段，并加测试。只改数字会让旧存档全部重置。设备上不认识的版本会变成新游戏；云端更新的版本绝不会被覆盖。
