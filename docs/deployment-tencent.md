# 腾讯云部署记录

## 当前正式版本（2026-12-12） · 题字校正

- 北京时间 18 时 08 分切换到 `/opt/fanren/releases/aea491d780223ff7e6f51d4917cf94c387b2d2fa`。公网版本与服务器部署记录一致，[自动检查](https://github.com/fujianwei/fanren-wiki/actions/runs/48961390943) 通过。
- 检查时 fanren 与 nginx 均 active，NRestarts 为 0。回滚版本为 f5e37eb08cc3c091dfd810b8181b054564d4a0ca。正式站 [20 组排版检查](verification/title-2026-12-12.json) 通过。

## 历史版本（2026-12-12） · 一炷浮生

- 北京时间 17 时 45 分部署到 `/opt/fanren/releases/f5e37eb08cc3c091dfd810b8181b054564d4a0ca`。GitHub [自动检查](https://github.com/fujianwei/fanren-wiki/actions/runs/48959338270) 成功。正式域名与旧 Vercel 页面均已确认标题。
- 公网 /version.json 和服务器记录一致，fanren、nginx 均 active，检查时 NRestarts 为 0。已确认上版 db8137b 保留。回滚旧版会恢复旧标题。
- 部分新连接出现重置，验收包括开启正常 TLS 验证的浏览器重试。具体情况见开发记录。

## 历史版本（2026-12-12） · 预览图优化

- 腾讯云于北京时间 17 时 28 分切换到 `/opt/fanren/releases/db8137bf343c3f74fdf6c54c5f4cf3c303013353`。首页直达游戏，保留原域名、进度和图鉴。
- GitHub [自动检查](https://github.com/fujianwei/fanren-wiki/actions/runs/48957792183) 成功。公网 /version.json 与部署日志一致，fanren 和 nginx 为 active，检查时 NRestarts 为 0。
- 可回滚至 `/opt/fanren/releases/23c37a828b076dd04ba30f61a564d55cbedaafe4`，该版本已包含界面重构。重构前版本为 83680868。
- 本机访问正式域名期间部分新连接出现 TLS 重置，浏览器重试后能验证版本。未跳过证书验证。详情见开发记录。

## 历史版本（2026-11-08）

- 应用 commit：`83680868b41064fda567a12523ac5fb998d8d7a0`，由 GitHub 已提交源码经仓库发布脚本部署。
- 当前发布目录：`/opt/fanren/releases/83680868b41064fda567a12523ac5fb998d8d7a0`；构建目录使用同一 SHA。
- 发布时间：2026-11-08 18:16（北京时间）；`https://fanrenxx.top/version.json` 已确认。
- GitHub CI、服务器构建、正式站三种宽度的音频与五年存档验收通过；21 个音频在线 SHA256 与仓库一致，服务 active、NRestarts=0。
- 旧发布目录 `/opt/fanren/releases/20261107-2340` 保留；发布回执和边界见 `DEVELOPMENT_LOG.md`、`verification/audio-2026-11-08.json`。
- 下文未另注明的初始目录、包哈希及首次验收数据属于首次部署历史，不代表当前应用版本。

## 入口与运行方式

- 游戏：https://fanrenxx.top/game
- 首页：https://fanrenxx.top/
- 服务器：101.34.235.5，OpenCloudOS 9.4，x86_64，约 2 GB 内存。
- Node.js 22.23.1、Next.js 16.4.6、Nginx 1.29.8。
- Nginx 接收公网 HTTPS，转发到仅监听 `127.0.0.1:3000` 的 Next.js standalone 服务。
- HTTP 和 www 地址统一跳转至 `https://fanrenxx.top`，避免不同来源产生分散存档。
- 不依赖 Vercel，不使用 Docker。176 个图片资源随项目部署，不依赖外部图片服务。

## 账号与目录

- 运维使用现有 root SSH 密钥登录；本次未创建或修改登录密码。
- `fanren` 是专用运行账号，登录 shell 为 `/sbin/nologin`，不能交互登录。
- 发布目录：`/opt/fanren/releases/20261107-2340`。
- 当前版本软链接：`/opt/fanren/current`。
- 构建源码：`/opt/fanren/builds/20261107-2340`。
- 上传的初始源码包：`/opt/fanren-server-20261107.tar.gz`。
- 初始源码包 SHA256：`a4f63198839f253610e571aa723342d7d33ce0b502f71cc8b50a7632b9f4e796`。
- 初始包之后，Nginx 配置另行更新为仓库 `deploy/fanren.nginx.conf` 中的 HTTPS 配置。
- 私钥、Git 凭据和本地环境变量未放入源码包。

## 服务与证书

- 服务配置：`/etc/systemd/system/fanren.service`，源文件见 `deploy/fanren.service`。
- Nginx 网站配置：`/etc/nginx/conf.d/fanren.conf`，源文件见 `deploy/fanren.nginx.conf`。
- `fanren` 和 `nginx` 已启用开机自启动；游戏进程异常退出时自动重启。
- 应用运行文件由 root 持有，服务账号只能写入运行时缓存；启用 NoNewPrivileges、ProtectSystem、ProtectHome。
- Let's Encrypt 证书覆盖 `fanrenxx.top` 和 `www.fanrenxx.top`。
- 初始证书到期日：2027-02-05；证书目录 `/etc/letsencrypt/live/fanrenxx.top/`。
- `certbot-renew.timer` 已启用；续期钩子 `/etc/letsencrypt/renewal-hooks/deploy/reload-nginx.sh` 先校验 Nginx 配置，再重新加载证书。
- 2026-11-08 模拟续期成功。后续发布入口、记录和回滚流程见 `REMOTE_DEVELOPMENT.md`；应用版本以正式站 `/version.json` 为准。
- 云防火墙需要保留 TCP 80（跳转与证书续期）、443（网站）；3000 无须对公网开放。

## 验证

- 服务器 Linux 生产构建和 TypeScript 检查通过。
- 本地游戏测试 6 个套件、78 项通过；动效组件 ESLint 和 `git diff --check` 通过。
- 公网不经过代理访问 HTTPS `/game` 返回 200；HTTP、www 返回正确的 301 跳转。
- 后台 Chrome 对正式域名验证：390×844、1440×900、844×390，以及 320×568 减少动态效果、WebGL 不可用的 SVG 回退。
- 抽灵根过场、音效开关、跳过、再次抽取、进入游戏通过；无页面脚本异常。
- 引导流程在 320、390、844、1440 像素宽度通过：完整原文保留、回看步骤、选择生活重心、五年只推进一次、刷新保留存档。
- 服务启动后读取到 176 个图片文件；检查时 NRestarts 为 0。
- 浏览器测试为尺寸模拟，不代表已覆盖所有真实手机。

## 运维

```sh
systemctl status fanren nginx
journalctl -u fanren -n 100 --no-pager
nginx -t
systemctl list-timers --all | grep certbot
certbot renew --dry-run
```

后续发布使用 `deploy/publish.sh`，在新的构建目录完成依赖安装和生产构建，将 standalone、public、.next/static 放入新的发布目录，通过检查后再切换 current 并重启 fanren。脚本记录 current 原目标并保留旧发布目录，健康检查失败时回切；历史版本保留在 `/opt/fanren/releases/`。

游戏存档保存在浏览器 localStorage。旧 Vercel 地址与新域名的存储彼此隔离，不会自动迁移；服务器部署不会删除旧地址存档。SSH 私钥只保存在用户电脑，不写入本文档或仓库。
