# 在任意电脑继续开发

## 项目入口

- 仓库：https://github.com/fujianwei/fanren-wiki ，主分支 `main`。
- 正式游戏：https://fanrenxx.top/game ，服务器 101.34.235.5。
- 先读 `CONTINUATION.md` 和 `DEVELOPMENT_LOG.md`；音频设计见 `AUDIO_DESIGN.md`；服务器配置见 `deployment-tencent.md`。
- 166 张场景图、10 张图标、21 个成品音频都在 Git 中。正常开发无需原开发电脑、原始下载缓存或转码工具。

## 本地或远程工作区

安装 Node.js 22、Git 后：

```sh
git clone https://github.com/fujianwei/fanren-wiki.git
cd fanren-wiki
npm ci
npm run dev
```

更新代码前先检查 `git status`，不要覆盖他人的未提交改动。玩法随机数、概率、原有完整文案不属于音频修改范围。

## 每次提交

1. 修改代码时同步更新 `docs/DEVELOPMENT_LOG.md`，写明问题、变更、验证、发布状态和后续事项。
2. 新增图片必须补音频映射；更换音频必须补来源、许可、哈希。
3. 运行 `npm test -- --runInBand`、`npm run lint`、`npm run build`、`git diff --check`。
4. 明确暂存本次文件，运行 `node scripts/check-change-record.mjs --staged`，再提交、推送。GitHub Actions 会检查新增提交是否附带开发记录，并运行测试和构建。
5. 不得把“已推送”写成“已部署”；两个结果分别确认。CI 检查不等于仓库已设置分支保护，也不会自动取得服务器权限。

## 发布到现有腾讯云服务器

只需 Bash（Windows 可用 Git Bash）、Git、OpenSSH 和管理员授予的 SSH 密钥。私钥通过安全方式交给获授权维护者，不存入仓库，不贴在工单或聊天记录里。当前 SSH 管理账号是 root；没有为本次部署新设登录密码。

先以正常 SSH 流程核对服务器主机指纹并保存到 known_hosts。然后在干净的已提交仓库执行：

```sh
bash deploy/publish.sh root@101.34.235.5 /secure/path/server-key.pem
```

如果使用独立 known_hosts 文件，设置 `SSH_KNOWN_HOSTS=/secure/path/known_hosts`。脚本只上传 `git archive HEAD`，服务器按 commit SHA 新建目录、安装锁定依赖、构建、切换 current、检查健康；失败时回切上一发布版本。首次装机仍按 `deployment-tencent.md` 配置 Node.js 22、Nginx、服务账号、证书和 systemd。

发布后检查：

```sh
curl -fsS https://fanrenxx.top/version.json
curl -I https://fanrenxx.top/game
```

返回的 commit 必须与刚发布的 SHA 一致。再检查移动端进入、声音开关、一个完整五年阶段和刷新存档。发布回执以单独的文档提交补入开发日志，记录运行的应用 commit；这种纯文档回执不需要重建服务器应用。

## 回滚与交接

服务器的 `/opt/fanren/deployments.log` 记录每次版本和 previous 路径。确认旧路径仍在 `/opt/fanren/releases/` 且包含 server.js 后，将 current 软链接切回旧目录并 `systemctl restart fanren`，验证 `/version.json` 和游戏响应。不要删除旧目录后再尝试回滚。

部署脚本不会修改云防火墙、重置 SSH 密码、删除旧版、上传服务器密钥或停用 Vercel。云账号权限仍由所有者管理；游戏存档属于各玩家浏览器，不能用服务器目录迁移代替。
