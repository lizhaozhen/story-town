[English](cloud.md) | 中文

# 云端玩家：API、数据库和同步

状态：代码已完成，并在本机替身上测试过（见[测试](testing.zh-CN.md)）。2026-12-31 已连接 Supabase 项目 [evyveomhulifzsgbwowa](https://supabase.com/dashboard/project/evyveomhulifzsgbwowa)，地区 `eu-west-1`（爱尔兰）；`npm run check:cloud` 的 17 项检查全部通过。`.env` 为空时，所有玩家只存在设备上。设置步骤：[云端设置](cloud-setup.zh-CN.md)。

```mermaid
flowchart LR
  Game[GitHub Pages 上的游戏] -- 玩家名和密码 --> Fn[云函数 player]
  Fn -- secret key --> Auth[Supabase Auth]
  Fn -- secret key --> DB[(Postgres)]
  Fn -- 会话 --> Game
  Game -- 会话和 publishable key --> RLS[带行级权限的 REST] --> DB
```

## 玩家名和密码

Supabase Auth 用邮箱或手机号登录，不支持用户名。所以每个玩家有一个随机的隐藏地址（`<uuid>@players.invalid`），它不会收到邮件，由云函数按玩家名查找。登录成功之前不会发出这个地址，所以没有人能绕过云函数，直接向 Supabase Auth 猜密码。

| 规则 | 值 |
|---|---|
| 玩家名 | 1～8 个字符，整个游戏里唯一。`Emma`、`emma` 和 `Ｅｍｍａ` 算同一个 |
| 密码 | 8～64 个字母、数字或符号，不能有空格。会拒绝：不同字符少于 4 种、`12345678` 这样连着的、生日、很常见的密码、名字加最多 4 个字符 |
| “帮我想一个”按钮 | 两个短词加四个数字：中文界面用拼音（`mao-yu-4827`），英文界面用英文单词（`cat-fish-4827`）（约 1000 万种组合） |
| 输错密码 | 连续 5 次后锁定 15 分钟；之后每 15 分钟只能试一次，直到登录成功 |
| 恢复码 | 16 个字符（80 位随机数），只显示一次，只保存 SHA-256 哈希。使用后会设新密码、解除锁定、让其他设备退出，并给一个新恢复码 |
| 新玩家 | 整个项目每小时最多 20 个，总共最多 500 个 |
| 保持登录 | 每台设备一个玩家。从菜单退出会登出；只关网页不会 |

知道玩家名的人可以让这个玩家锁定 15 分钟。已经登录的设备不受影响，用恢复码可以马上解锁。

## API：`POST /functions/v1/player`

源码：[supabase/functions/player/index.ts](../supabase/functions/player/index.ts)。JSON 请求体最多 20,000 个字符，请求头 `apikey: <publishable key>`。CORS 允许所有来源；不使用 cookie。

| `action` | 除 `name` 外的字段 | 响应 |
|---|---|---|
| `create` | `password`、`avatar`、`progress` | `session`、`player`、`recoveryCode` |
| `login` | `password` | `session`、`player` |
| `recover` | `code`、`password`（新密码） | `session`、`player`、`recoveryCode` |
| `new-code` | `password` | `session`、`player`、`recoveryCode`；旧恢复码失效 |
| `remove` | `password` | `{"removed": true}`；彻底删除这个玩家 |

`session` 是 `{access_token, refresh_token}`；`player` 是 `{id, name, avatar, progress}`。所有操作都不是幂等的：重复 `create` 会返回 `taken`，每次登录都会建立新会话。

错误格式如 `{"error": "locked", "seconds": 900}`：

| `error` | 状态码 | 含义 |
|---|---|---|
| `name`、`weak`、`input` | 400 | 玩家名、密码或请求不合格（`input` 也可能是 405 和 413） |
| `wrong` | 401 | 玩家名不存在或密码错误；不说明是哪一种 |
| `code` | 401 | 玩家名和恢复码对不上 |
| `taken` | 409 | 玩家名已被使用 |
| `locked` | 429 | 密码错误次数太多；`seconds` 是要等的秒数 |
| `busy` | 429 | 达到新玩家上限，或 Supabase 自己的频率限制 |
| `server` | 500、502 | Supabase 内部出错；看云函数日志 |

## 数据库

源码：[supabase/migrations/0001_players.sql](../supabase/migrations/0001_players.sql)，也就是完整 DDL；另有 [0002_function_reads_players.sql](../supabase/migrations/0002_function_reads_players.sql)：`grant select on public.players to service_role`。Supabase 新项目不会让任何角色自动访问新表，缺少这一条时，建玩家和登录都会返回 `server`（502）。

```mermaid
erDiagram
  AUTH_USERS ||--|| PLAYERS : "id，级联删除"
  PLAYERS ||--|| LOGINS : "player_id，级联删除"
```

| `public.players` | 类型 | 含义 |
|---|---|---|
| `id` | uuid，主键 | Supabase Auth 用户 |
| `name` | text，1～8 个字符 | 玩家名 |
| `avatar` | text，6 选 1 | 头像 |
| `progress` | jsonb，必须是含 `version` 的对象，最多 8,192 字节 | 所有故事的存档，见[存档数据](save-data.zh-CN.md)。全部找到时约 1,200 字节 |
| `revision` | bigint，默认 1 | 每次更新由触发器加一 |
| `created_at`、`updated_at` | timestamptz，默认 `now()` | 时间 |

| `private.logins` | 类型 | 含义 |
|---|---|---|
| `player_id` | uuid，主键 | 玩家 |
| `name_key` | text，唯一 | 小写并做 NFKC 规范化的玩家名；用于登录和保证唯一 |
| `login_email` | text，唯一 | 隐藏地址 |
| `recovery_hash` | text | 恢复码的 SHA-256 |
| `failed` | integer，默认 0 | 连续输错次数 |
| `locked_until` | timestamptz，可空 | 锁定结束时间 |

| 角色 | 能做什么 |
|---|---|
| 未登录（`anon`） | 什么都不能做 |
| 玩家（`authenticated`） | 读自己的一行；只能更新其中的 `progress` |
| 云函数（`service_role`） | 全部，包括对其他角色关闭的 6 个 `player_*` 函数 |

所有查询都走主键或唯一索引，只有检查新玩家上限的两次计数例外，它们最多数 500 行。改表结构时在 `supabase/migrations` 里新增编号文件，不要改已经运行过的文件。

## 同步

源码：[src/core/sync.ts](../src/core/sync.ts)。每次变化先写到设备上。进度 1.5 秒后上传，只有位置变化时 15 秒后上传。启动、页面重新显示、网络恢复时会重新读取云端；出错后每 30 秒重试。

```mermaid
sequenceDiagram
  participant G as 游戏
  participant C as 云端
  G->>C: 更新，条件 revision = 7
  alt 没有别人写过
    C-->>G: revision 8
  else 另一台设备先写了
    C-->>G: 没有匹配的行
    G->>C: 重新读取
    G->>G: mergeProgress
    G->>C: 更新，条件 revision = 8
  end
```

每个故事单独合并：

| 合并内容 | 规则 |
|---|---|
| 糖果、贴纸 | 两台设备的全部保留 |
| 找到的东西（`found`） | 同一轮：两台设备的都保留；不同轮：用较新一轮的 |
| 故事 | 重玩次数（`round`）多的优先，然后是章节靠后的，然后是步骤靠后的 |
| 同一座房子的材料 | 两台设备的全部保留，最多到需要的数量 |
| 煮好的药水（`brewed`）、大信号的魔法（`helped`） | 跟随被采用的那份故事；同一轮同一章时取较大的数 |
| 茶杯（`cups`） | 同一轮：两台设备的都保留；否则跟随被采用的那份故事 |
| 点亮的灯笼（`lit`） | 同一轮同一章：两台设备的都保留；否则跟随被采用的那份故事 |
| 位置、选择 | 跟随被采用的那份故事；一样时用本机的 |

新版本游戏写的存档，旧版本不会读取，也不会覆盖，会提示刷新网页。
