[English](save-data.md) | 中文

# 账号和存档数据

源码：[src/core/accounts.ts](../src/core/accounts.ts)、[src/core/progress.ts](../src/core/progress.ts)。玩家保存在这个浏览器里。打开云端存档后，玩家还可以有密码和云端副本；游戏始终以设备上的这份为工作副本，见[云端玩家](cloud.zh-CN.md)。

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
| `story-town:v3` | 所有玩家和存档（见下） |
| `story-town:v2`、`story-town:v1` | 加入第二个故事之前的玩家，和 0.1.0 版的玩家。只在没有 `v3` 时读取其中较新的一份；两份都从不修改，相当于备份 |
| `story-town:player` | 已登录的云端玩家 id |
| `story-town:auth` | Supabase 会话（令牌，绝不含密码） |
| `story-town:lang` | `zh` 或 `en` |
| `story-town:sound` | `on` 或 `off` |

```json
{
  "version": 3,
  "accounts": [
    {
      "id": "my88ms4zojwqrf",
      "name": "小米",
      "avatar": "otter",
      "createdAt": 1798520438770,
      "updatedAt": 1798520438770,
      "save": {
        "version": 4,
        "pigs": {
          "version": 3, "round": 0, "chapter": 0, "phase": "meet", "collected": [], "candies": [],
          "found": [], "stickers": [], "guess": null, "ending": null, "x": 760, "y": 700
        },
        "magic": {
          "version": 3, "round": 0, "chapter": 0, "met": false, "lit": [], "brewed": 0, "helped": 0, "signal": null,
          "cups": [], "candies": [], "stickers": [], "x": 850, "y": 1170
        },
        "math": {
          "version": 1, "round": 0, "met": false, "level": 0, "ended": false,
          "stars": [0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0, 0],
          "grade": null, "chosen": 0, "stickers": []
        }
      },
      "cloud": null
    }
  ]
}
```

`save` 里每个故事一份，所以玩一个故事不会改动另一个。`pigs` 是三只小猪，`magic` 是云朵魔法学校，`math` 是[数字岛大冒险](number-island.zh-CN.md)，`train` 是[数学列车](number-express.zh-CN.md)，`red` 是[小红帽](red-hood.zh-CN.md)。每一份有自己的版本号。

| `pigs` 的字段 | 含义 |
|---|---|
| `round` | 重玩过几次；版本 2 新增，转换来的存档是 `0` |
| `chapter`、`phase` | 故事进度，见[游戏规则](game-rules.zh-CN.md) |
| `collected` | 当前小猪的材料，例如 `straw-3` |
| `candies`、`stickers` | 已经得到的 |
| `found` | 这一轮找到的东西，版本 3 新增：`duck-0..2`（小鸭子）、`clue-0..2`（画的碎片）、`gift-0..2`（礼物）、`nest-0`（小鸭子回家了） |
| `guess`、`ending` | 大灰狼环节的选择 |
| `x`、`y` | 在 2400 x 1500 地图上的位置 |

| `magic` 的字段 | 含义 |
|---|---|
| `round` | 重玩过几次 |
| `chapter` | 0：大门还睡着。1：点灯魔法。2：泡泡药水。3：飞天扫帚。4：夜里的影子。5：大信号。6：全部完成 |
| `met` | 苔奶奶已经讲过点灯魔法 |
| `lit` | 这一轮点亮的灯笼：`circle`、`wave`、`star` |
| `brewed` | 这一轮煮好的配方数，0 到 2；版本 2 新增 |
| `helped` | 为大信号准备好的魔法数，0 到 3，顺序是星星、泡泡、飞行；版本 3 新增 |
| `signal` | 第 5 章结束前是 `null`，之后是 `song`（歌声）或 `rainbow`（彩虹）；版本 3 新增 |
| `cups` | 这一轮找到的茶杯：`cup-0..2`，回到扣扣身边后加上 `home`；版本 3 新增 |
| `candies` | `star-0` 到 `star-19` |
| `stickers` | `leaf`、`lantern`、`bubble`、`broom`、`moon`（勇敢的夜晚）、`dragon`（毛毛雨）、`teacup`、`candy` |
| `x`、`y` | 在 1700 x 1300 地图上的位置 |

| `math` 的字段 | 含义 |
|---|---|
| `round` | 重玩过几次 |
| `met` | 看过开头的绘本 |
| `level` | 这一轮玩完的关数，0 到 25；下一关是打开的 |
| `ended` | 墨墨数清了手臂，灯塔亮了 |
| `stars` | 25 关各自的最好成绩，0 到 3 |
| `grade` | 选年龄之前是 `null`，之后是 `0`（3-4 岁）、`1`（5-6 岁）或 `2`（7-8 岁） |
| `chosen` | 选过几次年龄；合并两台设备时，次数多的说了算 |
| `stickers` | `shell`、`shape`、`pond`、`hill`、`riddle`、`light`、`stars` |

| `train` 的字段 | 含义 |
|---|---|
| `round` | 重玩过几次 |
| `met` | 看过开头的绘本 |
| `done` | 这一轮完成的站点：年级（0 到 5）* 6 + 课（0 到 4，5 是综合闯关） |
| `ended` | 糊糊听懂了，雾散了 |
| `stars` | 36 个站点各自的最好成绩，0 到 3 |
| `grade` | 屏幕上的车站，0 到 5；选之前是 `null` |
| `chosen` | 选过几次车站；合并两台设备时，次数多的说了算 |
| `stickers` | `apple`、`pinecone`、`bricks`、`snow`、`windmill`、`telescope`、`rainbow`、`stars` |

| `red` 的字段 | 含义 |
|---|---|
| `round` | 故事重新开始过几次 |
| `chapter` | 0：装篮子。1：陌生的狼。2：采花。3：小溪。4：外婆家。5：和好。6：结束 |
| `flowers` | 第 2 章采到的风铃花，`bell-0..6`；扎成花束后清空 |
| `ending` | 第 5 章结束前是 `null`，之后是 `bridge` 或 `picnic` |
| `letters` | 这一轮里：`bag`（拿到信）、`post-0..2`（已送到）、`home`（已告诉邮差） |
| `berries` | `berry-0` 到 `berry-19` |
| `stickers` | `basket`、`clever`、`flower`、`frog`、`whistle`、`friend`、`post`、`berry` |
| `x`、`y` | 在 2300 x 1250 地图上的位置 |

`cloud` 是 `null` 或 `{"id", "pending"}`；`pending` 表示这台设备还有没上传的进度。

每次读取都会检查数据：不认识的 id 会去掉，数字限制在有效范围内，损坏的存档会变成新存档。

## 存档码

`ST1.` 加上 JSON `{name, avatar, save}` 的 Base64。五个故事的东西全部找到时，存档码约 2,720 个字符。加入第二到第五个故事之前的存档码仍然可用。导入时最多接受 10,000 个字符，并且总是新增账号；重名时加数字（`小米2`）。存档码是一份复制品，两台设备之后不会同步。

## 修改格式

| `save.version` | 转换方式 |
|---|---|
| 1 到 3 | 整份存档成为 `pigs` 部分（再按下表转换）；`magic` 和 `math` 从头开始 |
| 4，没有 `red` | `red` 从头开始，其他都不变 |
| 4，没有 `train` | `train` 同样从头开始 |
| 4，没有 `math` | `math` 从头开始；版本号仍是 4，因为现有的部分没有变 |

| `pigs.version` | 转换方式 |
|---|---|
| 1 | `round` 设为 `0`，然后同版本 2 |
| 2 | `found` 设为空。第 4 章以前是结束，现在是新的最后一章，所以已通关的玩家可以接着玩。糖果和贴纸保留 |

| `magic.version` | 转换方式 |
|---|---|
| 1 | `brewed` 设为 `0`，然后同版本 2。第 2 章以前是结束，现在是泡泡药水，所以已玩完的玩家可以接着玩 |
| 2 | `helped` 设为 `0`，`signal` 设为 `null`，`cups` 设为空。第 4 章以前是结束，现在是夜晚，所以已玩完的玩家可以接着玩。糖果和贴纸保留 |

修改一个故事时，提高它自己的版本号（`SAVE_VERSION`、`MAGIC_VERSION` 或 `MATH_VERSION`），在 `sanitizeSave`、`sanitizeMagic` 或 `sanitizeMath` 里转换所有旧版本，在合并和比较的函数里（`mergeSaves`、`sameSave`；`mergeMagic`、`sameMagic`；`mergeMath`、`sameMath`）加上新字段，并加测试。只改数字会让旧存档全部重置。设备上不认识的版本会变成新游戏；云端更新的版本，不管是整份还是其中一个故事，都绝不会被覆盖。
