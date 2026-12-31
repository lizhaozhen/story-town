[English](cloud-setup.md) | 中文

# 打开云端存档

这个项目已经连接好（2026-12-31）。下面的步骤用于新的 Supabase 项目：可以在浏览器里做，也可以[用命令行](#用命令行)。不要把密码、secret key 或 `service_role` key 放进聊天、文件或提交。菜单名称依据 2026-12-29 的 Supabase 官方文档，以后可能会变。

1. **账号和项目。**在 [supabase.com](https://supabase.com) 注册，用免费方案建一个项目，地区选离你近的。数据库密码让网页自动生成，存进密码管理器；游戏用不到它。
2. **数据库。**打开 **SQL Editor**，粘贴 [0001_players.sql](../supabase/migrations/0001_players.sql) 的全部内容，点一次 **Run**。再用同样的方法运行 [0002_function_reads_players.sql](../supabase/migrations/0002_function_reads_players.sql)。两次都应该没有报错。
3. **云函数。**打开 **Edge Functions → Deploy a new function → Via Editor**。名字必须是 `player`。把示例代码全部换成 [index.ts](../supabase/functions/player/index.ts) 的内容，点 **Deploy function**。secret key 由 Supabase 自动提供，不用填。
4. **登录设置。**在 **Authentication** 的设置里关掉 **Allow new users to sign up**（云函数仍然能建玩家），并把最短密码长度设为 8。
5. **两个公开的值。**在 **Settings → API Keys** 复制 **publishable** key（`sb_publishable_...`），在 **Connect** 窗口复制项目网址。两个都填进 [.env](../.env)：

   ```
   VITE_CLOUD_URL=https://<project>.supabase.co
   VITE_CLOUD_KEY=sb_publishable_...
   ```

   这两个值本来就是公开的。如果误填 secret key，构建会停止。
6. **检查。**下面的命令会建两个随机测试玩家，验证它们互相读不到也改不了，测试找回和锁定，最后把它们删掉：

   ```bash
   npm run check:cloud
   ```

## 用命令行

不用浏览器完成第 2 到 4 步。命令行工具是开发依赖；设置写在 [config.toml](../supabase/config.toml)，没写在里面的设置保持不变。每个会改动项目的命令都会先询问。

| 命令 | 作用 |
|---|---|
| `npx supabase login` | 每台电脑一次；登录信息不存在项目里 |
| `npx supabase link --project-ref <ref>` | 选择项目 |
| `npx supabase db push --dry-run --remote`，再去掉 `--dry-run` | 先预览，再运行还没运行过的迁移 |
| `npx supabase config diff`，再 `npx supabase config push` | 先预览，再关闭注册、设置最短 8 位 |
| `npx supabase functions deploy player --use-api` | 上传云函数；不需要 Docker |

要改数据库，就用 `npx supabase migration new <名字>` 新建文件；不要修改已经运行过的迁移。

## 需要知道的

| 主题 | 说明 |
|---|---|
| 暂停 | 免费项目 7 天使用很少会被暂停。Supabase 会先发邮件；1 年内可以在后台点 **Resume project** 恢复。这期间游戏继续用设备上的存档 |
| 恢复码丢了 | 还记得密码：标题页 → 管理 → 换一个新的恢复码。两个都丢了：运行下面的 SQL 设一个新恢复码，再在游戏里点“忘记密码了” |
| 云函数报错 | 后台 → Edge Functions → `player` → Logs |

手动设恢复码（自己选 16 个字符，用 `0-9` 和 `A-Z`，不要 `I`、`L`、`O`、`U`，不带横线）。用过之后，游戏会换成新的随机恢复码：

```sql
update private.logins
set recovery_hash = encode(sha256('<16 characters>'::bytea), 'hex'), failed = 0, locked_until = null
where name_key = lower('<player name>');
```
