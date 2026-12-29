[English](save-data.md) | 中文

# 账号和存档数据

源码：[src/core/accounts.ts](../src/core/accounts.ts)。账号是保存在这个浏览器里的玩家档案，没有密码，也不会云端同步。

## 账号规则

| 规则 | 值 |
|---|---|
| 每个浏览器的账号数 | 6 |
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
| `story-town:v1` | 所有账号和存档（见下） |
| `story-town:sound` | `on` 或 `off` |

```json
{
  "version": 1,
  "accounts": [
    {
      "id": "my88ms4zojwqrf",
      "name": "小米",
      "avatar": "otter",
      "createdAt": 1798520438770,
      "updatedAt": 1798520438770,
      "save": {
        "version": 1, "chapter": 0, "phase": "meet", "collected": [], "candies": [],
        "stickers": [], "guess": null, "ending": null, "x": 760, "y": 700
      }
    }
  ]
}
```

| 存档字段 | 含义 |
|---|---|
| `chapter`、`phase` | 故事进度，见[游戏规则](game-rules.zh-CN.md) |
| `collected` | 当前小猪的材料，例如 `straw-3` |
| `candies`、`stickers` | 已经得到的 |
| `guess`、`ending` | 大灰狼环节的选择 |
| `x`、`y` | 在 2400 x 1500 地图上的位置 |

每次读取都会检查数据：不认识的 id 会去掉，数字限制在有效范围内，损坏的存档会变成新存档。

## 存档码

`ST1.` 加上 JSON `{name, avatar, save}` 的 Base64。实测一份通关存档的长度是 460 个字符。导入时最多接受 10,000 个字符，并且总是新增账号；重名时加数字（`小米2`）。存档码是一份复制品，两台设备之后不会同步。

## 修改格式

提高 `version`，在 `sanitizeSave` 里转换旧格式，并加测试。不认识的版本会当作新游戏。
