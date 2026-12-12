# 一炷浮生

一个以“命格、阶段重心与长期因果”为核心的修仙人生模拟器。

正式游戏：[fanrenxx.top/game](https://fanrenxx.top/game)。开发/发布历史见 [开发记录](docs/DEVELOPMENT_LOG.md)，换电脑或远程协作请先读 [远程开发说明](docs/REMOTE_DEVELOPMENT.md)。每次提交同步更新记录。

场景声音：6 首 CC0 配乐、15 个音效，覆盖 166 个场景，支持音乐/音效独立开关。详见 [声音设计](docs/AUDIO_DESIGN.md) 与 [素材鸣谢](public/audio/CREDITS.md)。

## 游戏入口

打开 [首页](https://fanrenxx.top/) 即可进入游戏主菜单。初次游玩可选“开启新生”或“今日同命”，已有进度可选“继续此生”。存档保存在当前域名的浏览器中，清除站点数据前注意保留进度。

- 主菜单、开局与场景切换见 `components/game/GameTitle.tsx`。界面样式见 `app/journey.css`。
- 场景右上角可展开原画。手机底栏可打开命途、行囊、灵市、历练、择道和图鉴。
- 题字采用 [Ma Shan Zheng](https://github.com/google/fonts/tree/main/ofl/mashanzheng) 的本地 WOFF2 子集，许可见 [SIL OFL 1.1](public/fonts/OFL.txt)。

## 核心体验

- 抽灵根，得一句待验证的命格谶语。
- 立下本心，决定这一世最初想追求什么。
- 每 5–80 年选择一个阶段重心，再决定留力、如常或倾力。推演前可比较修为、灵石、天命和受伤风险，事后可展开回顾。
- 经历世情、宗门、亲族、冒险与命运线。
- 死亡后获得组合命盘，并留下一个带入下一世的执念。
- 每日天象会改变本日事件倾向，可随时进入“今日同命”。
- 出生后可立下命誓，死亡时揭示是否得偿。
- 命途图鉴记录已见、得偿、断裂与从未靠近的命运。
- 连续三世后，由“三生镜”照见你反复做出的选择。

灵根只决定起点、修炼效率与风格，不限制机缘、禁术、乱海与飞升。
冒险与平淡都能形成完整人生。

## 交接与美术生产

- 当前状态、未完成项和续接步骤：[`docs/CONTINUATION.md`](docs/CONTINUATION.md)
- **176 张完整美术总入口**：[`docs/image-prompts/full-pack-176/00-README.md`](docs/image-prompts/full-pack-176/00-README.md)
- **GPT 总任务提示词**：[`docs/image-prompts/full-pack-176/GPT-MASTER-PROMPT.md`](docs/image-prompts/full-pack-176/GPT-MASTER-PROMPT.md)
- **GPT 一键执行指令**：[`docs/image-prompts/full-pack-176/GPT-EXECUTE-COMMAND.md`](docs/image-prompts/full-pack-176/GPT-EXECUTE-COMMAND.md)
- 176 张分批索引：[`docs/image-prompts/full-pack-176/05-batch-index.md`](docs/image-prompts/full-pack-176/05-batch-index.md)
- 55 张快速上线包：[`docs/image-prompts/core-pack/00-README.md`](docs/image-prompts/core-pack/00-README.md)

> 176 张正式美术已经完成并接入运行逻辑：事件按事件 ID、命运线按三幕阶段、开场/重心/结局按对应类型读取 WebP。缺失专属图时会自动回退到由 GPT 新图映射的 29 张通用场景 WebP。

## 开发

```bash
npm ci
npm run dev
npm test -- --runInBand
npm run lint
npm run build
```

更新生活重心或命运线首幕原画后，运行 `node scripts/build-previews.mjs`，将 public/game/previews 下生成的 WebP 一起提交。该脚本使用项目依赖中的 sharp。

## 技术结构

- `lib/game/reducer.ts`：主状态机
- `lib/game/lifecycle.ts`：年龄、阶段、重心与结算
- `lib/game/event-pool.ts`：条件事件池与命运线抽取
- `lib/game/narrative.ts`：叙事轴、命运线、命盘与执念
- `lib/game/relations.ts`：关系生成与漂移
- `lib/game/mirror.ts`：三生镜
- `lib/game/simulation.ts`：1000 局平衡模拟
