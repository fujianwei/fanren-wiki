# 开发与发布记录

每次提交必须同时修改本文；记录验证事实，不把计划、推送与部署混为一谈。应用发布后追加回执，写明运行的应用 commit。纯文档回执 commit 可以晚于线上应用 commit。

## 2026-11-08 — 正式发布回执

- 应用 commit：`83680868b41064fda567a12523ac5fb998d8d7a0`，已推送 GitHub `origin/main`。
- GitHub 自动检查成功：[Project checks #42470638476](https://github.com/fujianwei/fanren-wiki/actions/runs/42470638476)，覆盖逐提交开发记录、82 项测试、ESLint 和生产构建。
- 通过仓库 `deploy/publish.sh` 上传已提交源码；服务器 Linux 构建通过，2026-11-08 18:16（北京时间）切换至 `/opt/fanren/releases/83680868b41064fda567a12523ac5fb998d8d7a0`。原版本 `/opt/fanren/releases/20261107-2340` 保留供回滚。
- 正式入口：<https://fanrenxx.top/game>；`/version.json` 返回上述应用 commit。`fanren`、`nginx` 均 active，检查时应用 NRestarts=0；服务器部署日志已写入版本与旧目录。
- 正式域名后台 Chrome 验收 320、390、1440 宽全部通过，涵盖静音访问、显式开启、音量记忆、隐藏信号暂停/恢复、场景切换、兽战/斗法及回合音效、五年只推进一次与刷新存档。页面错误和音频 HTTP 错误为零。
- 通过正式 HTTPS 在浏览器逐一读取 21 个音频并计算 SHA256，与仓库 manifest 全部一致；统计回执见 [音频验收记录](verification/audio-2026-11-08.json)。
- 本机 Node/curl 的部分直连 TLS 请求曾连接重置；Chrome 直连页面和全部音频核验成功，未关闭 HTTPS 证书校验。自动化模拟尺寸仍不等于真实手机和所有运营商线路覆盖，主观音色需实机试听。
- 本次回执只更新文档，不重建已验收的应用；线上应用 SHA 与之后的文档提交 SHA 不同属于预期。音乐默认静音，用户点击“开启声音”后播放。
- 继续开发从 `CONTINUATION.md`、`REMOTE_DEVELOPMENT.md` 和本日志进入；后续每个提交仍须同步开发记录。

## 2026-11-08 — 全场景声音、觉醒过场与远程交接

### 问题与结果

- 原灵根火焰缺少层次与转场节奏：改为 WebGL 流动灵焰，扩张、收束、一次白光与仙境显现；无 WebGL 时显示 SVG，减少动态效果时简化演出。
- 游戏没有循环配乐和情境音效：接入 6 首 CC0 配乐、15 个 CC0 短音效；166 个场景逐一映射，区分友善灵兽与袭击、野兽战斗与修士斗法、温和机遇与离别。
- 音乐与音效独立开关、音量记忆、跨路由保持、首次静音/点击恢复、隐藏页面暂停、切换淡入淡出、重要音效压低音乐；不修改概率、文案、战斗规则或存档结构。
- 素材成品、来源、许可、原件/成品哈希、处理脚本进入仓库；不包含《不凡》或动画主题曲录音、旋律改编与采样。
- 增加开发记录检查与 GitHub Actions；以提交 SHA 命名的服务器发布目录、健康检查、失败回滚、`/version.json` 和部署日志，替代依赖单台电脑的临时交付方式。

### 关联文件

- `components/game/SpiritFlame.tsx`、`SpiritAwakening.tsx`、`GameAudio.tsx`。
- `lib/game/audio-engine.ts`、`audio-config.ts`、`audio-config.test.ts`。
- `content/game/scene-audio.json`、`public/audio/`、`scripts/prepare-audio.py`、`scripts/build-scene-audio.mjs`。
- `deploy/`、`.github/workflows/quality.yml`、`scripts/check-change-record.mjs`。
- 设计/交接：`AUDIO_DESIGN.md`、`REMOTE_DEVELOPMENT.md`、`deployment-tencent.md`、`CONTINUATION.md`。

### 验证与状态

- 7 个测试套件、82 项测试通过，包括 166 场景完整映射、关键语义例外、21 素材存在性/哈希、偏好值边界。
- 全项目 ESLint、TypeScript、最终生产构建和 `git diff --check` 通过。Windows 构建一度因缓存损坏失败，清理 `.next/cache` 后原构建命令成功。
- 后台 Chrome 在 320、390、1440 像素宽度通过：首次不请求音频、显式开启、音乐开关、27% 音量记忆、静音恢复、模拟隐藏页面信号暂停/恢复、多个重心切换、兽战/斗法配乐与回合音效、五年推进与刷新存档；320 宽还启用了减少动态效果。无页面脚本和音频请求错误；音乐元素始终为两个。
- 21 个音频逐一解码成功、无削波；校准过小的拔剑与过场音效，拔剑峰值从 -31.8 dBFS 调整为 -7.8 dBFS，成品哈希同步更新。
- 测试期间发现固定全局随机数会干扰 React 交互，已移除测试替身；未为测试改变游戏概率。补齐灵市交易、档案与储物袋面板声音。
- 发布脚本 Bash 语法检查通过；已核对本地与远端 main 起点一致。GitHub 推送、腾讯云版本切换和线上复测在提交后执行，结果以之后的发布回执为准。
- 音频审美需用户在真实手机/耳机试听；自动化检查覆盖播放行为与资源完整性，不宣称代表人工听感。

### 已完成的服务器基础部署

- 正式域名 `https://fanrenxx.top/game`，服务器 `101.34.235.5`，OpenCloudOS 9.4、Node.js 22、Nginx、systemd。
- 初始发布目录 `/opt/fanren/releases/20261107-2340`；该版本由本地待提交工作区的校验源码包构建，已成功提供网站，后续正式更新改用应用 commit 命名。
- HTTPS 80/443 入口正常，HTTP/www 统一跳转；证书自动续期计时器已启用，`certbot renew --dry-run --no-random-sleep-on-renew` 模拟续期成功。
- 现有 176 个图像资源完整。初始网站的动效 5 组显示模式、引导流程 4 个宽度测试通过；这些检查不替代本次新增音频验收。
- 没有重设 SSH 密码；使用现有 root 密钥登录，fanren 是不可登录的运行账号；私钥没有进入 Git 或上传到网站目录。

### 延续事项

- 新域名与旧 Vercel 地址的浏览器存档独立，不自动迁移；旧网站未删除。
- 每次提交须带开发记录。CI 会报告遗漏，但仓库分支保护是否强制此检查由仓库所有者设置。
- GitHub 推送不会自动连接腾讯云；执行仓库内 publish 脚本并确认 version.json 后，才算服务器发布成功。
