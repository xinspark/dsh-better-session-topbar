# Changelog

All notable changes to this project are documented in this file.

The format is based on [Keep a Changelog](https://keepachangelog.com/en/1.1.0/),
and this project adheres to [Semantic Versioning](https://semver.org/spec/v2.0.0.html).

## [2.0.7] - 2027-01-01

### Changed

- **版本基线抬到 DSH NEXT 2.0.32-next / Harness 0.4.0-rc.2**（`dsh.verifiedAgainst` 从 `0.3.0-rc.1` 抬到 `0.4.0-rc.2`；README 中英验证基线、Issue 模板占位、`docs/reference/compatibility.md` 同步）。对账结论：**插件代码零改动** —— 顶栏相关的槽位与注册者（`header.actions`：`agent-preset@-10` + `agent-terminals`；`header.utilities`：`schedule@-5` / `session-panel@-10` / `liveshare@-7`）、chip 结构锚点、activity 图标、计数标记、i18n 键、顶栏 DOM 锚点、15 个 primitives 图标全部未变。
- **`tools/baseline/topbar.json` 推新基线**：`check:topbar` 报的 16 处差异里 3 处是实例身份（壳 / 内核 / asar sha），2 处是 CSS-Modules 前缀重建噪声（`wbbnAa` → `sGmPkG`），其余是 `session-panel` 的 i18n 键顺移并新增 `counted`、新包 `dsh-client-ui-worktree`（新会话 Git worktree 选项，注册 `plugins.row.config`，key 为 `dsh-client-ui-worktree#…`，与本插件的 `dsh-better-session-topbar#…` 不冲突）、`forge` 实验包两条注册消失、`mentionedBy` 重排 —— 均不影响本插件。`check:instance` **17/19 + 2 SKIP**（与 2.0.6 相同：chip 两项在本版本无对象）。


### Verified

- **实机验收（2027-01-01，DOM 级 + 视觉级）**：顶栏面包屑（文本态：工作区图标 + 工作区名 + `/` + 会话图标 + 会话标题）、工作区下拉（添加工作区 + 13 项与会话数）、会话下拉（新会话 + 当前会话与相对时间）、顶栏「更多操作」宿主菜单（portal 正常）、插件详情页 ⭐ 求星行在市场「查看仓库↗」上方、配置页两枚模式方块 + 探针日志开关。截图存 `docs-private/evidence/2027-01-01-topbar-live/`。

## [2.0.6] - 2026-12-13

### Changed

- **`check:instance` 引入第三种状态 `SKIP`**：`PASS` / `FAIL` / `SKIP` 三态，汇总写「17/19 项对账通过，2 项 SKIP（本版本无有效对象，未核）」，退出码只看 FAIL。起因是 `chip 文案关键字` 与 `chip 结构锚点` 两项——三枚 chip 连续两个大版本都不在顶栏，一个对象都核不到，却仍打印 `PASS`；用 PASS 表示「没核」比缺一条断言更糟。
- **`check:topbar` 的监视面跟上官方第二次搬家**：`WATCHED_SLOTS` 增加 `conversation.session.panel.activity.item.content` / `.details` / `.actions`。0.3.0 把会话面板再细化一层，子智能体 / 后台任务 / 团队都挂到 `activity.item.*`；不补这三个槽，`dsh-client-ui-agent-team` 会以「整包消失」的形式出现在差异里（它只是搬到了名单外）。基线重写为 `2.0.27-next / 0.3.0-rc.1`。
- **`dsh.verifiedAgainst` 抬到 `0.3.0-rc.1`**（2.0.5 时停在 `0.2.2-rc.5`）。规则定清楚：**alpha 不抬、rc 及正式版抬**；抬之前必须同时满足「`check:instance` 无 FAIL」与「`check:topbar` 零差异」。README 中英「验证基线」与 Issue 模板占位同步。

### Fixed

- 顶栏 DOM 契约与注入点在新内核上逐字未变，因此**插件运行时代码零改动**：`data-*` 属性集合、四个 header 类名、`renderSlot('conversation.session.header.actions', {})` 的渲染位置与 `kind: list / scope: session` 的槽声明，与 `0.2.3-alpha.4` 完全一致。

### Verified

- **实机验收已做（2026-12-13，DOM 级 + 视觉级）**：顶栏面包屑按「工作区图标 / 会话名」渲染（窄窗 877px 下两级都进图标态，`title` 与 `aria-label` 带全名）；工作区下拉出「添加工作区」+ 12 项与会话数；会话下拉出「新会话」+ 当前工作区会话与相对时间；顶栏「⋯」的宿主菜单 portal 到 `document.body` 未被层叠压住；详情页 ⭐ 求星行落在市场「查看仓库↗」上方；配置页两枚模式方块 + 探针日志开关正常。截图存 `docs-private/evidence/2026-12-13-topbar-live/`。
## [2.0.5] - 2026-12-12

### Changed

- **`require` 口径对齐官方：`…-ui-primitives` → `…-ui-primitives/client`**。0.2.3 起官方把包根 `lib/index.js` 让给 Host 半（从 599,429 B 的客户端全量导出缩成 797 B 的 `function apply() {}`），客户端导出搬到 `exports["./client"]`。两种写法在浏览器里等价（`dsh-client-modules` 的模块 id 就是包名，`resolveModuleId` 会 strip `/client`，0.2.2-rc.5 与 0.2.3-alpha.4 的 loader 都有这段），写 `/client` 是与官方口径一致、且不再依赖「包根正好也指向 client bundle」这件已经不存在的事。渲染冒烟的 stub 同时认两种 specifier。
- **对账判据不再写死产物路径**：新增 `tools/primitives.mjs`（`primitivesEntry` + `exportNamesOf`）给 `check-instance` 与 `topbar-drift` 共用 —— 文件按 `package.json#exports` 选（有 `./client` 用它），导出名同时认 ESM `export {}` 与 CJS `exports.X =`。此前两个脚本都写死读 `lib/index.js`，升级后把「官方搬家」报成「14 个图标全丢 / icons 全部消失」。
- **`check:topbar` 的监视面补进会话面板**：`WATCHED_SLOTS` 增加 `conversation.session.panel.activity.icon` / `.section` / `.section.actions` —— 否则官方把三枚 chip 搬进面板这件事，只能看到「顶栏少了两项」，看不到搬去了哪。基线已按 0.2.25-next / 0.2.3-alpha.4 重写。

### Fixed

- **`check:instance` 的两条判据在 0.2.3 上会把「搬家」判成「缺陷」**：primitives 导出（见上）与 chip 文案（jobs 的 8 语言词干随 chip 一起离开顶栏）。后者改成按包判：`chip 是否还注册进 conversation.session.header.actions`，并打出新家（`sub → conversation.session.panel.activity.icon / .section / .section.actions`）。
- **空过的门如实说空过**：三枚 chip 全部搬走后，本项原本仍会打印「21 个词干均在官方包里命中」——实际上一个都没核。现在写「本版本顶栏已无这 21 个词干可核对（全部搬走）」；结构锚点也在改判后仍真跑一次正则，把「锚点是否还在包里」一并说出来。

## [2.0.4] - 2026-11-19

### Changed

- **版本基线抬到 DSH NEXT 2.0.24-next / Harness 0.2.2-rc.5**（`package.json` 的 `dsh.verifiedAgainst`、README 中英「验证基线」、Issue 模板占位、`docs/reference/compatibility.md` 同步）。对账结论：**插件代码零改动** —— 本插件接触面 16 个官方包（conversation / subagent / agent-preset / agent-team / jobs / sidebar-terminal / primitives / locale / context-menu / workspace / plugin-manager / theme / sidebar-right / cordis-client-runner / client-modules / layout）在 `0.2.2-rc.3` → `0.2.2-rc.5` 之间逐文件 sha256 只有一个差异：`dsh-client-modules/lib/index.js` 里的构建 commit 常量（`6b729fe` → `3f85d88`）。
- **`tools/baseline/topbar.json` 推新基线**：`check:topbar` 报的 5 处差异里，3 处是实例身份（壳 / 内核 / asar sha），2 处是 CSS-Modules 前缀重建噪声（`aB2X2W` → `KK6qrW`）；槽位与注册者（`包#id@order`）、chip 结构锚点、activity 图标、计数标记、i18n 键、顶栏 DOM 锚点、15 个 primitives 图标**全部未变**。`check:instance` **19/19 PASS**。

## [2.0.3] - 2026-11-15

### Added

- **`npm run check:topbar`（官方顶栏漂移检测）**：把与顶栏有关的那一薄层指纹化，和基线比出「这一版变了什么」，不再靠人读 13MB 源码。覆盖 10 个槽位与**谁注册进这些槽**（`包#id@order`）、这些包 chip 的结构锚点（`aria-haspopup`）、activity 图标、计数节点标记、相关 i18n 键、顶栏 DOM 锚点与哈希类名、15 个本插件用到的 primitives 图标；基线在 `tools/baseline/topbar.json`。`--write` 推基线，`--fail-on-drift` 供定时任务用，`--json` 出机器可读结果。已做双向验证：基线不动 → 零差异；人为改 5 处 → 精确报 5 条。
- **`tools/asar.mjs`**：把 asar 读取与实例发现（`--asar` → `DSH_APP_ASAR` → `DSH_INSTALL_DIR` → 平台候选）抽成两个工具共用的一份。顺带修掉我在新工具里写错的数据区偏移（`16 + jsonLen` → `8 + headerPayload + 4`，pickle 会对齐补齐）。

### Changed

- **原生 chip 的识别改成「结构锚点优先、文案兜底」**：新增 `CHIP_ANCHORS`，子智能体那枚改认官方 trigger 上的 `aria-haspopup="dialog"`（该槽里只有它带这个属性，与语言无关）；锚点命中**唯一**时不经文案直接采信，命中多个时必须文案也对得上，否则这一轮放弃装饰 —— conversation 的 ContextMeter 同样用 `aria-haspopup="dialog"`，宁可少装饰一枚也不认错人。缓存复用条件同步放宽为「文案匹配 **或** 仍命中锚点」，避免靠锚点认出来的那枚每轮被丢弃。后台任务那枚官方没给结构锚点（只有 `aria-expanded` + i18n `aria-label`），仍走文案。
- **`check:instance` 新增「chip 结构锚点」一项**（期望值从 `lib/client.js` 的 `CHIP_ANCHORS` 抽取）；「原生会话菜单注册」并成「原生行内菜单注册（会话 · 工作区）」，同时核对 `target: session` 与 `target: workspace` 两组注册。现为 **19 项**。
- **`check:instance` 修掉两处假绿、冒烟新增一条行尾门**：① agent-team 包名在 rc.3 改为 `dsh-client-ui-agent-team`，旧脚本只认带 `experimental` 的老名，于是把「契约变了」写成「未安装跳过：team」—— 现在两条路径都试，并把「已移出顶栏（改挂 `subagent.footer` 任务板）」作为结论打出来；② 读 `lib/client.js` 统一走归一化入口（去 BOM + CRLF→LF），此前按行尾写的正则在工作树失配、且 git 把整文件算成改动（`lib/client.js` 的行尾曾被写成 CRLF，仓库约定 LF）。③ `test/render-smoke.cjs` 新增断言：`lib/client.js` 出现 `\r\n` 即红 —— 行尾漂移从此在提交前就可见。
- 文档同步：`docs/design.md` §2 改为两层识别 + rc.3 团队 chip 移出顶栏；`docs/reference/compatibility.md` 新增「官方顶栏自身的版本差异」表；README 中英的 chip 行、维护清单、已知限制更新；新增经验 07 / 08。
- **版本基线元数据对齐 0.2.2-rc.3**：`package.json` 的 `dsh.verifiedAgainst` 从 `0.2.2-rc.1` 抬到 `0.2.2-rc.3`（与 `docs/reference/compatibility.md`、`MAINTAINING.md` §6 记录的 2.0.2 对账基线一致），README 中英的「验证基线」一行同步为 DSH NEXT 2.0.23-next / Harness 0.2.2-rc.3。
- Issue 模板的两个占位版本号跟上现状：插件版本 `1.5.4` → `2.0.2`，DSH 版本 `2.0.22-next / 内核 0.2.2-rc.1` → `2.0.23-next / 内核 0.2.2-rc.3`。

### Fixed

- **面包屑的字形全部改用官方组件**：子智能体级从手抄 SVG（`SUBAGENT_SVG`，stroke 还被手调成 1.5）换成 **`IconUsersOutlineRegular`** —— 官方 `dsh-client-ui-subagent` 表达「子智能体」用的就是它（顶栏那枚 chip 同源）；上一版曾换成 `IconWorkspaceTreeOutlineRegular`，那是 `dsh-client-ui-workspace` 的「工作区树」，16px 下像一张小卡片，语义不对。窄屏标题态里被压成图标的父级换成 `IconChevronsUpDownOutlineRegular`。同排三级现在同一套 16 网格与 stroke；手抄的 `.bst-glyph` 包装层与样式一并删除；`check:instance` 的「primitives 导出」联动到 14/14。
- **chip 上的「两套图标」打架**：`::before + mask` 自绘的子智能体 / 后台任务图标已删除（保留 `SUBAGENT_SVG` 只给面包屑的子智能体级用）。历史上官方这两枚 trigger 不带图标，插件才补；0.2.2-rc.3 起官方在 `span.activitySlot` 里自带 14px 图标（`IconUsersOutlineRegular` / `IconLayersOutlineRegular`），再叠一枚自绘图标就成了「头一枚我们的、尾一枚官方的」。
- **不再用 flex `order` 挪动官方子节点**：原来的「运行圆点挪到统计数之后」实际挪走的是整块 `activitySlot`（官方图标 + `StateDot`），这是上面那个视觉错乱的另一半原因。现在 chip 保持官方顺序 `activitySlot · 文字 · (N) · 箭头`，`data-bst-chip-dot` 标记与配套 CSS、卸载清理里的 `bstChipDot` 一并移除。
- **`npm run check:instance` 在 DSH 会话里可以直接跑**：`tools/check-instance.mjs` 的实例发现新增 `DSH_INSTALL_DIR`（DSH 托管环境注入的「当前运行实例 app.asar」）优先于各平台硬编码候选路径，并同时接受 asar 文件与安装目录两种形态。此前本机实例装在多版本启动器的 `E:\FXS\APP\DSH NEXT\resources\app.asar`，不在候选列表里，只能手填 `--asar`；现在 `npm run check:instance` 开箱 **19/19 PASS**（`--asar` 与 `DSH_APP_ASAR` 仍最高优先，行为不变）。

## [2.0.2] - 2026-11-14

### Changed

- **对齐 DSH 0.2.2-rc.3（桌面壳 2.0.23-next）**：「⋯」与下拉行的右键 / `Shift+F10` / `ContextMenu` 键改走宿主根 prop `useContextMenu().getTriggerProps(target, handlers)` —— 原生负责聚焦、键盘场景坐标兜底与 `stopPropagation`，并保留插件自己的 `onClick`；行以 `tabIndex: -1` 绑定（容器不该成为 Tab 停靠点）。旧内核没有该 prop 时退回原自绘手势，行为不变。冒烟测试新增一条场景覆盖两条路径。
- `plugins.row.config` 的注册去掉槽 schema 不认的 `locale` 字段（该槽只声明 `key`；组件自己取词）。
- `tools/check-instance.mjs` 的两条判据改为**符号级正则**：rc.3 把 `provide("contextMenus")` 改成模板反引号、把 `target: "session"` 收紧，旧字符串精确匹配会把「契约没变」误报成 FAIL。

### Fixed

- 升级后 `check:instance` 不再因引号风格变化假报 2 项 FAIL；同一实例现为 **18/18 PASS**。

## [2.0.1] - 2026-11-06

### Changed

- **求星行改挂官方 `plugins.detail.section`**（`id: bst-star`、`order: 80`，小于市场来源行 `dsh-market-source` 的 90）：不再塞进配置页，组件 `BstStarSection` 按 `subject.pkg.name` 自过滤（别人的插件页返回 `null`），所以它出现在「查看仓库」上方而不是之后；旧内核没有该槽时只是少一行。冒烟测试覆盖本插件 / 其他包 / `item` / 无 `subject` 四种输入，并断言 `order < 90`。

## [2.0.0] - 2026-11-05

**行内「更多」交给宿主**：不再自己实现会话/工作区菜单，改为调用 DSH 0.2.2-rc.1 起的 `contextMenus` 服务。插件删掉五个动作、两套重命名/删除对话框与权限判断；菜单条目、顺序、权限门控、快捷键、对话框全部由 ui-workspace 渲染。

### Added

- **置顶 / 取消置顶**、**复制 Session ID**（宿主会弹「已复制」提示）、**取消归档** —— 之前要么没有、要么是插件自己的实现；现在与侧栏右键菜单同源。
- **下拉的键盘操作与原生 `Menu` 一致**：打开即聚焦首行，`ArrowUp`/`ArrowDown`/`Home`/`End` 轮巡，`Tab` 收起菜单，`Esc` 收起并把焦点还给触发按钮；触发按钮补 `aria-haspopup="menu"`，行尾「⋯」改为合法的第二个 `menuitem`（不再是 `menuitem` 里嵌 `button`）。
- **权限门控**：没有某项权限时该条目不会出现（自建菜单做不到）。
- **快捷键键帽**：菜单里直接显示官方当前绑定（`session.rename` / `session.fork` / `session.archive`），随用户改键变化。
- **三枚原生 chip 的识别扩到官方 8 种语言**（中/英/日/德/西/法/葡/俄）：`CHIP_HINTS` 从 zh/en 扩到全部语言，统计数提取不再只认「以数字开头」（官方把数字放在词尾的语言同样认得出），并新增 `SWITCHER_HINTS`，避免把「切换子智能体：{标题}」标题里的数字当成计数。
- **多语言适配全量扩到 8 种官方语言**：插件自有文案的 37 个键在日本语 / 德语 / 西班牙语 / 法语 / 葡萄牙语 / 俄语下补齐（八本字典键集完全一致，locale 服务按语言链逐键回退）；`locale/*.json` 的 `meta.title` / `meta.description` 也补齐 6 份。**6 种新增语言为机器翻译（人工粗校）**，README「已知限制」已注明并欢迎纠正。冒烟测试新增四道门：八本字典键集一致、zh/en 一致、设置页键全覆盖、8 份 meta 完整且 en 无 CJK。
- **插件详情页底部的求星提示**：配置区之后一行「⭐ 用着顺手？给个 Star 支持一下」；星形就是 Unicode 字符（不自绘图标），「查看仓库」沿用宿主页脚，本行不新增链接（侵入度最低）。文案走 locale；冒烟测试断言该行与文案存在。
- `tools/check-instance.mjs` 新增三项对账：`contextMenus` 服务（`open(target, point)`）、ui-workspace 的原生会话菜单注册、8 语言 chip 文案关键字（官方改译文时会先红）；服务方法期望值改为从 `lib/client.js` **实际调用**处抽取（注释先剔除），删掉调用时对账表自动跟着缩。

### Changed

- **行内「更多」= 宿主菜单**：插件只把 `{kind: 'session'|'workspace', value}` 目标与视口坐标交给 `contextMenus.open(...)`；下拉全部关闭时显式收走浮层（我们的下拉根节点是 `role="menu"`，宿主的外部关闭会把它当成「菜单内部」）。
- **与原生 sidebar 完全同一条调用路径**：坐标取触发按钮的 `left/bottom`（不再自己 +4）、先聚焦触发按钮（官方 close 时把焦点还回去）、同目标再次打开由宿主按「4px 内」判 toggle；行内右键也与原生行一致，在指针位置打开同一份菜单。
- **移除 `sessions` 硬依赖**：重命名会话已交给宿主，`inject` 缩到 `slots` / `workspaces` / `uiWorkspace` / `locale`；`contextMenus` 是可选注入，缺席时（0.2.1 及更早）行尾不渲染「⋯」，侧栏仍是完整入口。
- **团队 chip 的运行圆环改用槽 props 的 `useSessionStatus`**（与官方 agent-team 同源）：圆环状态与会话状态同一时刻，不再滞后一个摘要快照周期；老内核自动退回 `byId[...].running`。
- 基线抬到 **DSH NEXT 2.0.22-next / Harness 0.2.2-rc.1**；README 中英、`lib/client.js` 顶部注释同步。
- **工程习惯对齐官方/同行**：host 与 client 的 `name` 改为包名（中文标题只留在 `locale/*.json` 的 `meta.title`）；`settings.configure` 改传**插件自身**的 fiber；字典注册交给 `ctx.effect` 并在卸载时自动注销；locale 命名空间从旧包名 `better-session-title` 统一为 `dsh-better-session-topbar`；服务改为官方写法直接读 `ctx.<service>`（删掉 `ctx.get` 的服务缺失分支）；`package.json` 补 `dsh.verifiedAgainst: 0.2.2-rc.1`；槽位注册去掉不起作用的 `registrant` 字段。
- **文档规范化（参照 `apps/dsh-next-multi-launcher` 的结构）**：`docs/` 分为导航 / 设计 / 参考 / 指南 / 经验 / 验收；新增 `docs/README.md`、`docs/design.md`、`docs/reference/{architecture,compatibility}.md`、`docs/guide/{configuration,troubleshooting}.md`、`docs/testing.md`、`docs/experience/`（6 条：症状→根因→证据）；`docs/RELEASE.md` 归档为 `docs/archive/release-1.2.0.md`；新增 `CONTRIBUTING.md`、`SECURITY.md`、Issue/PR 模板、`.editorconfig`、CI（push/PR 跑 `npm test`）；新增 `tools/check-docs.mjs` 校验相对链接与锚点并接入 `npm test`。**公开/私有的分工**：公开只记已发生的事实；路线图、决策记录、调研、本机环境、发版清单进 `docs-private/`（仅入口 README 入库，其余被 `.gitignore` 排除），结论稳定后再升级为公开文档。

### Removed

- 自建「更多」菜单与 `Menu` / `Input` 依赖、`wsRename` / `wsDelete` / `ssRename` 三套对话框、`forkSession` / `archiveSession` / `togglePin` / `copySessionId` / `renameKeyDown` 与相关 18 个文案键。
- `lib/client.js` 里 `sessions` 服务、`useShortcut` 与 `.bst-more-menu` 兼容样式。

### Notes

- **老内核降级**：0.2.1-rc.4 及更早没有 `contextMenus`，面包屑与两个下拉照常工作，只是行尾没有「⋯」；这是刻意的（不保留第二套菜单）。
- 测试：`test/render-smoke.cjs` 现在覆盖「有/无 `contextMenus`」两种场景，并断言会话/工作区行携带正确的目标形状、旧 `actions` 字段已不存在。

## [1.5.4] - 2026-10-30

**跟随本地实例升级（DSH NEXT 2.0.21-next / DeepSeek Harness 0.2.1-rc.4）**：逐项对账结论是**零迁移** —— 界面行为与 1.5.3 完全相同，代码只动注释；新增一条可复跑的对账命令，把「升级后人工核对 10 类耦合点」变成一次执行。

### Added

- **`npm run check:instance`**（`tools/check-instance.mjs`，不随包发布）：直接读当前安装实例的 `app.asar`，按插件真正依赖的硬契约逐项 PASS/FAIL —— primitives 的 21 个具名导出、四个槽位名、顶栏 DOM 锚点（`header[data-window-drag]` / `…_headerActions` / `…_crumbs` / `header.lineage`）、`workspaces` 与 `sessions` 门面方法、`uiWorkspace` 五个方法、`workspace.add` 命令、`locale` 取词入口、宿主目录选择 occupant、桌面壳 preload 桥。期望值从 `lib/client.js` 自己抽取（不抄第二份），退出码即结论。
  - 本机实测：`2.0.21-next · harness 0.2.1-rc.4` → **16/16 PASS**。

### Changed

- 基线抬到 **DSH NEXT 2.0.21-next（Harness 0.2.1-rc.4）**：README 中英两版的验证基线、`lib/client.js` 顶部与「DSH 升级维护清单」里的实测记录（同槽原生顺序 rc.4 与 rc.3 逐项相同；preload 桥 `__DSH_DIRECTORY_PICKER__` 仍在）。
- 维护流程改为「先跑 `npm run check:instance`，再实机点一遍」。

### Notes

- 对账依据（rc.3 → rc.4，逐包 sha256 比 npm tarball）：`dsh-client-ui-primitives` 的 bundle **540,800 字节逐字相同**；`dsh-client-ui-conversation` 只有会话视图标签的 tooltip 行为变化（去掉 `session.moreViewsCurrent` 文案键），顶栏渲染树、槽位拓扑、CSS 类名结构未变；`ui-workspace` / `slots` / `locale` / `layout` / `dsh-workspace` / `host-directory-picker-auto` 只改了 `package.json` 版本号。
- 桌面壳 2.0.21-next 的更新说明里没有顶栏/标题栏相关改动（上游升级到 rc.4 + 启动与窗口状态恢复 + 恢复助手 + Agents Anywhere 2.1.0）。
- 运行期复核：`cordis_inspect_query`（client Slots）确认 `conversation.session.header.actions` 仍是 session 作用域的 list 槽，占用者 `bst-breadcrumb -40`（active）与 rc.3 的五个原生项顺序不变；`plugins.row.config` 里 `dsh-better-session-topbar#dsh-better-session-topbar` 仍为 active。

## [1.5.3] - 2026-10-29

**修复子智能体会话（三级面包屑）在窄顶栏下的显示**：文字会撑出自己那一级、两级分隔符被挤没、末级的箭头被裁掉。三处都是 CSS 约束问题，**层级、图标、下拉与点击行为一律未变**。

### Fixed

- **文字不再画到层级外面。** `.bst-crumb-text` 补 `min-width:0` —— flex 子项默认 `min-width:auto`，不会小于内容宽度，于是 `text-overflow:ellipsis` 一直没生效；父会话标题（如「智能权限模式插件调试与优化」）会以 196px 画进 95px 的格子里，盖住后面的分隔符与下一级图标。实测证据：容器 269px 时三格 `69+5+95+5+72`（含间隙正好塞满），说明不是空间不够，而是文字溢出。
- **分隔符不再被压成 0 宽。** `.bst-sep` 补 `flex:none`；此前容器变窄时两个 `/` 会被挤没。
- **末级箭头不再被裁。** `.bst-crumb` 改为 flex 容器、按钮 `flex:1 1 auto`，按钮永远不会长于所属层级；此前末级格 165px 放不下「图标+文字+箭头」，多出的部分被外层 `overflow:hidden` 切平（表现为半个字 + 箭头消失）。

### Notes

- 窄屏降级阶梯（chip 交数字 → 标题让位 → chip 收图标）与 1.5.2 完全一致；本次只收紧盒内约束，不改任何阈值。
- 诊断开关（`localStorage.setItem('dsh-better-session-title:debug','1')`）在排查时提供了 `[bst-dom]` 逐节点宽度，是定位本问题的关键证据。

## [1.5.2] - 2026-10-29

**只改文档**：把 npm / GitHub 双渠道的安装说明写进随包发布的 README，并补齐 1.5.1 的「上架 npm」记录。**代码零改动**，行为与 1.5.1 完全相同。

### Docs

- README 中文与英文的安装段改为「npm 优先、GitHub 等价」，示例里的 tag 与 tarball 名跟到 1.5.2。
- CHANGELOG 补记 1.5.1 的 npm 上架（1.5.1 包内的 CHANGELOG 早于这一条）。
- 这一版的唯一目的，是让 **npm 包页面上的 README** 与实际渠道一致：1.5.1 发布时仓库文档还没补上 npm 安装段，npm 页面因此停留在「只写 GitHub 安装」的旧快照。

## [1.5.1] - 2026-10-28

**分发渠道改名完成**：GitHub 仓库从 `dsh-better-session-title` 改为 `dsh-better-session-topbar`，与包名一致。**代码零改动**，顶栏行为与 1.5.0 完全相同。

### Changed

- **仓库名与包名统一为 `dsh-better-session-topbar`。** 1.3.6 只改了包名，仓库一直沿用旧名，README 里得挂一句「注意：仓库名仍是老的」。现在标准安装串是 `github:xinspark/dsh-better-session-topbar#v1.5.1`。
- **上架 npm**：`dsh-better-session-topbar@1.5.1` 已发布到 `registry.npmjs.org`，于是 `dsh plugin add dsh-better-session-topbar` 不必再带 `github:` 前缀；npm 与 GitHub tag 两个渠道内容一致（tarball shasum `6f0073dd…`）。发布时 npm 额外生成了一个 `0.0.0-stage` 占位版本（staged publishing 的产物，不可安装、不影响 `latest`），因当前令牌的 2FA 绕过限制而无法删除。
- **旧地址继续可用。** GitHub 对改名的仓库保留重定向，`github:xinspark/dsh-better-session-title#v1.5.0` 仍能解析并拉到同一个 tag；已安装的 profile 不用动（profile 依赖键是包名，本来就已是新名），`bst-release-check` 里钉着的旧串也能装。
- **随仓库名更新的引用**：`package.json` 的 `repository` / `homepage` / `bugs`、README 中英的 release 徽章与安装命令（含 tarball 名）、MAINTAINING 的仓库路径、插件市场条目（文件改名为 `xinspark__dsh-better-session-topbar.yml` 并更新 `url` / `name`）。

### Docs

- MAINTAINING §2 补记：改仓库名属对外动作，本次由所有者于 2026-10-28 明确指示后执行。
- `docs/RELEASE.md` 顶部说明补上「仓库名已于 1.5.1 统一」。

## [1.5.0] - 2026-10-28

「添加工作区」改为**完全交给宿主**：删除插件自绘的目录面板与 `priority:-1` 的目录流接管，行为与原生 DSH 一致 —— native 宿主直接弹系统「选择文件夹」，browse 宿主用官方应用内面板。

### Changed

- **删除插件自绘的「选择工作区目录」面板**（680×500 的 headless Modal、米勒式单列列表、内联新建文件夹、页脚系统选择按钮）。它与原生并不等价（官方是米勒列 + 单独的新建文件夹对话框），而且只在 browse 后端可用；win32/darwin 本地解析成 native 后端，`listDirectory()` 必抛「needs the browse capability」，那套面板本来就打不开。
- **删除目录流接管**：`BstDirectoryTakeover`、`bst:take-over-add-workspace` 事件、`priority:-1` 占用者、`topOccupant` 让位判定一并移除。插件不再遮蔽官方 browse 面板，也不再与社区桌面的 `NativeDirectoryFlow` 争同一个槽。
- **「添加工作区」现在只有两条路**：① 槽里有 occupant → 调宿主 `workspace.add`，由宿主决定交互（native = 系统选择器；browse = 官方应用内面板）；② 槽空（极少见）→ preload 桥 `__DSH_DIRECTORY_PICKER__` → `uiWorkspace.pickDirectory()` → 明确报错。系统对话框是模态的，重复点击由 `pickerOpening` 挡住。
- **随之删除**：`listDirectory` / `createDirectory` 的调用与探活、`.bst-picker*` 样式、`picker.*` 字典键、仅面板用到的 5 个图标导入。

### Added

- **`npm test` 渲染冒烟**（`test/render-smoke.cjs`）：用桩 React / primitives 执行工厂与面包屑、设置页的渲染体，能在提交前抓住「删了代码但还有悬空引用」。不验外观，也不进 npm 包（`files` 白名单不含 `test/`）。

### Kept

- 顶栏面包屑、两个下拉、会话/工作区行内操作、插件详情页、chip 归一与压缩阶梯、窄屏两态全部不变。
- DSH NEXT 2.0.20 / Harness 0.2.1-rc.3 的同步结论仍成立：同槽原生项顺序（rc.3 新增 `cost-meter-statistics`）、社区桌面用 `priority:-1` 的 `NativeDirectoryFlow` 接管目录流、`dsh-host-directory-picker-auto` 在 win32/darwin 本地解析成 native。

### Docs

- README 双语、`lib/client.js` 顶部维护清单、MAINTAINING 待办同步为「不自绘面板、不接管目录流」，并保留「原生桌面直接进系统选择器」的验收判据。

## [1.4.0] - 2026-10-27

「添加工作区」这一条链路整体重做：从「照抄一个对话框」升级成「按宿主能力分配交互 + 与官方同度量 + 可接管原生弹窗」。1.3.7 未发布，内容并入本节。

### Added

- **直接接管原生「添加工作区」弹窗（官方宿主）。** 面包屑挂载期间往两个目录流槽注册 `priority: -1` 的 occupant（盖过官方 browse occupant）；owner 打开流程时取消它并派发 `bst:take-over-add-workspace`，由面包屑打开插件自己的对话框。于是侧栏 + 与「添加工作区…」菜单项弹的都是插件这张（与官方同度量的）面板。只在官方宿主 + browse 后端可用时注册，面包屑卸载即释放；社区版（`window.desktopNext`）保留它自己的系统对话框驱动，不去抢。
- **页脚「用系统选择器选择」按钮（官方 `nativePicker` 同款位置）。** 只在有 preload 桥（`__DSH_DESKTOP_PICK_DIRECTORY__` 或 `__DSH_DIRECTORY_PICKER__`）时出现，点击直接开系统文件夹对话框，选中后走 `workspaces.create` + `openWorkspace`。文案三平台共用一条（Windows / macOS / Linux 的系统对话框形态由宿主与 preload 桥决定，插件不按平台分叉）；不给 `uiWorkspace.pickDirectory` 留入口——本面板只在 browse 后端打开，那里 pick 必然报错。
- **代码里加了一整段「DSH 升级维护清单」注释**（`lib/client.js` 顶部）：包名/槽位/服务/命令/preload 桥/官方 CSS 度量/顶栏 DOM 锚点/primitives 组件/错误文案/打包，共 10 类耦合点，逐条写明升级后要核对什么；README 中英各有一节同源清单。
- **探针日志多一档 `[bst-picker]`**：记录这次「添加工作区」走的是哪条路（服务活/死、槽占用数、桥有无），下次遇到新发行版不用再猜。

### Changed

- **「添加工作区」对话框改成与官方逐项同度量。** 以前用 Modal 自带的标题栏/页脚，和官方 `dsh-client-ui-directory-picker-browse` 对不上：现在改成 `headless` Modal + 自绘 header（`h2` 16/510 + 面包屑条）/ content / footerBar，数值全部照官方 CSS——dialog `680×500`、header `16/14/8/24` + `.5px` 下边框、content `16/16/16/24`、footer `16/24` + `.5px` 上边框、`footerAction` 最小宽 72；「显示隐藏文件」从按钮改成原生那种无边框文字开关，右上角补回 X。
- **文案与原生菜单对齐**：「添加工作区」/「新会话」/「分支会话」；系统选择按钮统一为「用系统选择器选择」/「Choose with the system picker」。

### Fixed

- **「添加工作区」不再在换掉目录选择服务的宿主上走进死路。** DSH Desktop Next（社区版）把官方的 `directoryPickerController` 整个换掉了：桌面窗口靠 preload 桥 `__DSH_DIRECTORY_PICKER__` 弹系统对话框，网页版连桥都没有。插件原来只按顺序试「原生命令 → `pickDirectory` → 自建面板」，三条都建在那条已经不存在的服务上，于是面板一打开就报 `directory browse failed: gateway/service-unavailable … active Service "directoryPickerController" is unavailable`，而且原生命令被 blocked 时 `shortcuts.invoke` **静默返回、不抛错**，插件却把它当成成功直接 return。
- **链路的判定依据从「命令有没有被调用」改成「宿主还有没有能力」**：先 `listDirectory()` 探活（只列目录、不开窗，无副作用，社区版上它就是抛 `service-unavailable` 的那条）。服务活着 → 借宿主自己的交互（原生桌面/原生 web 的官方 browse 面板），槽空再走 `pickDirectory`，最后才开自建面板；服务死了 → 只认 preload 桥；桥也没有（社区版网页版）→ 明确提示「当前宿主没有提供目录选择服务」，不再装作能用、也不降级成路径输入。
- **`shortcuts` 不再是硬依赖。** 它只用于「更多」菜单里的快捷键提示，却被写进了 cordis 的 `inject`：缺少该服务的第三方发行版上，整个插件（连面包屑）都不会 apply。现在改走 `ctx.inject` 子级，缺席时只少一处按键提示。
- **面包屑在会话页整块消失（运行时报错）。** 接管弹窗的 ref 声明写在了使用点之后：渲染期执行 `openPickerRef.current = openPicker` 时踩到 TDZ（`Cannot access 'openPickerRef' before initialization`），异常把 `conversation.session.header.actions` 这个槽的条目连带卸载，表现为「插件页还在、会话页没效果」。已把 `useRef` 提到使用点之前，并在注释里写明这条顺序约束；接管逻辑在 browse 后端的独立宿主里实测通过（侧栏 + 弹本插件对话框，面包屑正常）。

## [1.3.6] - 2026-10-26

### Changed

- **The package itself was renamed to `dsh-better-session-topbar`** (1.3.5 had only renamed the *display* name). Everything that keys off the package name moved with it: `package.json` `name`, the inserted row id in `cordis.patch.yml`, the `plugins.row.config` slot key (`<pkg>#<row id>`), the `id` in `window.__ModuleLoader__.load({ id })` — which the host matches against the resolved package name — plus the profile dependency key, the `node_modules` link and `dsh.profile.bundles` entries in both local profiles. The GitHub repository keeps the old name `dsh-better-session-title`, so install commands and the README badge still point at it.
- **Why the package name is not the Chinese display name.** A package name has to be URL-safe: `npm install` on `"name": "更好的会话顶栏"` fails with `EINVALIDPACKAGENAME` (`name can only contain URL-friendly characters`), and every `dsh plugin add` / `remove` in a profile shells out to npm, so a CJK name would break installation for everyone. The Chinese name therefore stays on the display layer (`locale/*.json` `meta.title`, host `name`), and the package takes the ASCII form of the same name.
- **Upgrading from 1.3.5 (or earlier) needs one app restart.** The profile's Cordis patch still stores the pre-rename row id; the running host keeps that row in its live composition even after `dsh.profile.bundles` changes, so a page refresh reports "failed to load plugins / 1 entry did not activate … import failed" until the app is restarted. Renaming the row id in the patch is enough on disk — the row is simply absent on the next boot.

## [1.3.5] - 2026-10-26

### Changed

- **Renamed to 更好的会话顶栏 / Better Session Topbar.** The display name in the Plugins list now comes from the locale metadata (`locale/zh.json` / `locale/en.json`), and the host/client module names and the package description follow it. The package name stays `dsh-better-session-title`, so existing installs, patches and row keys keep working.
- **The narrow-screen switch became a two-option selector.** The row is now 「窄屏会话标题显示选择」 and offers 面包屑模式 / 标题模式, each with its trade-offs written next to it, instead of a boolean switch whose "off" state had to be inferred. `narrowTitle: boolean` became `narrowMode: 'crumb' | 'title'` in the host `Config` (`z.union([z.const('crumb'), z.const('title')])`), so the Host validates the value and the client only accepts the two strings — a dirty value falls back to `'crumb'`. A profile that still stores the old `narrowTitle` will not match the new schema and comes back on the default breadcrumb display; pick the other option once on the plugin page.
- **The selector is a native-shaped cube pair, not a `SegmentedControl`.** DSH's own appearance setting is a row of cubes (`aria-pressed`, `.5px` border, `--dsw-radius-xl`, selected background `--dsw-alias-bg-module-platform` with `--dsw-static-neutral-bluish-400`); this plugin reuses that anatomy and adds one line per option. `SegmentedControl` is tablist → panel semantics and would emit `aria-controls` references to panels that do not exist here.
- **The documentation screenshots were all retaken on the same build**, from a live DSH instance (workspace dropdown, session dropdown, row more-menu, subagent ancestry crumb, narrow title state, plugin page), so the images match what the current version renders.

## [1.3.4] - 2026-10-26

### Changed

- **The narrow-screen 「会话标题」 state is now our own session crumb instead of the native inert line.** It is modelled on the breadcrumb's last level minus the session icon: title text + chevron, hover fill, `title` tooltip with the full name, and a click that opens the same dropdown the breadcrumb opens (session list for a plain session, the sibling-subagent switcher for a subagent session), with the same inline rename / fork / archive / pin / copy-ID rows. The native `nav` stays hidden again, so the 1.3.3 guards that revealed it are gone.
- **Subagent sessions keep the parent level** (`父会话 / 当前子会话`, both without icons, the parent still navigates back) — dropping it would leave the sidebar as the only way back to the parent.
- **The workspace level is hidden with `display: none` rather than removed from the tree.** `crumbNeed` is derived from the number of crumb buttons, so removing it would drop the threshold from 285 to 151 and the layout would flap between hidden and shown.
- **Title state forces the text form.** It only happens once the full breadcrumb no longer fits as text, where the ladder's next step would be icons — and the point of this state is a title, not a glyph.
- **The parent level compresses to a glyph before the title does.** Inside a subagent session the title state shows `父 / 当前`; when the title budget bottoms out (`per` at its 150px floor) the parent collapses to the native up/down switcher glyph (16px, the same one DSH's own switcher uses) with its full name kept in `title` / the accessible name, and it expands again only once `per` climbs back to 190 — the 40px band is what stops it flapping. The decision reads `per`, which comes from `avail()`, and `avail()` excludes our own width, so collapsing the parent cannot change the decision that collapsed it.
- **Escape returns focus to the trigger** after closing the dropdown; an outside click does not (that would steal focus from whatever the user just clicked).

### Fixed

- The dropdown could close on Escape and leave focus nowhere — the next Tab started from the top of the page instead of the crumb.

## [1.3.3] - 2026-10-26

### Added

- **A page for this plugin on the Plugins page** (Plugins → 本插件 → 配置), claiming the keyed `plugins.row.config` slot under `dsh-better-session-title#dsh-better-session-title`. Two settings, declared as `.volatile()` fields in the host half's `Config` schema so they are the only ones the form exposes, and persisted through the official settings line into the active profile's Cordis patch:
  - **窄屏改用会话标题** — when the topbar can no longer hold the breadcrumb as text, hide it and let the native session title show instead of folding to icons (off by default: the breadcrumb keeps its icon state, exactly as in 1.3.2). The trade-off is deliberate and stated in the hint: while this state is active the two breadcrumb dropdowns are gone, so switching moves to the sidebar.
  - **探针日志** — the `[bst-dom]` / `[bst-chip]` / `[bst-perf]` diagnostics, off by default.
- Both settings apply without a reload (the page and the topbar share one `configForms` instance and subscribe to it), and the page locks its controls while a write is in flight or when the deployment reports the namespace read-only.

### Changed

- **Diagnostics are now switched from the page instead of a `localStorage` key**, so there is one source of truth and the setting follows the profile. Nothing is written to the renderer console while it is off.
- **The measurement's "our left edge" no longer comes from our own box.** In title mode the breadcrumb is `display: none`, where `getBoundingClientRect()` returns zeros and would make the free width jump, flipping the ladder between hidden and shown. The edge is derived from the row (summing the siblings ahead of us) whenever we have no box, which is independent of our own width.
- The host half now suppresses the auto-generated settings form with `settings.configure({ auto: false }, ctx.fiber)` inside an optional `ctx.inject(['settings'], …)` child, so the page is the only place these two settings appear.
- The settings service is an **optional** dependency (`ctx.inject(['configForms'], …)`), not an `inject` entry: a composition without it loses the page, not the breadcrumb.
- **A measurement that throws is no longer invisible.** The pass still swallows exceptions (the topbar must never break because one measurement failed), but with the probe on the stack now goes to the log as `[bst-error]`. Silence here cost real debugging time: a failing pass on resize produced only `[bst-perf]` and no `[bst-chip]`, which reads as "the measurement stopped running".

## [1.3.2] - 2026-10-26

### Added

- **A fixed width-compression ladder for the topbar.** The three native chips (子智能体 / 智能体团队 / 后台任务) and the breadcrumb used to give way independently, so which one shrank first depended on each native rule. They now follow one order taken from the official layout: chips `full → count` (label replaced by the `(N)` badge) → the whole breadcrumb collapses to icons (chips stay at `count`, the counters survive) → chips `count → icon`. Every decision comes from the free width measured in the header, never from a remembered header width: folding is usually caused by the content (a longer title, a newly appeared chip), and once a fold is keyed on header width it never comes back. A chip that is already squeezed drops only to the lowest *text* mode and records that the title must give way first, so the ladder cannot be skipped.
- **One anatomy for all three chips — 图标 · 文字 · (N) · 圆环 · 箭头.** The native chips disagree: 智能体团队 has no counter, no chevron and no running indicator, 子智能体 bakes its number into the label ("3 个子智能体"), and 后台任务 puts its `StateDot` *before* the text. The chips are normalised at runtime — the counter becomes its own `(N)` span after the label, the label falls back to a short word (子智能体 / 后台任务) with the number moved into that span, the state dot is reordered after the counter, and the team chip gains a counter (only when it has more than one member), a 12px chevron and a 14px running ring cloned from the official `StateDot` spinner. The ring is phase-pinned through `getAnimations()` the same way the official `pinSpinner()` does it, so all three rings spin in step.
- **Breadcrumb collapses to icons.** When the row runs out of room the whole chain becomes icon-only (folder / session glyph / native subagent switcher glyph) with the `/` separators kept, so the level order is still readable. Full titles stay in `title` and in the accessible name.

### Changed

- **Chips now share one set of metrics** instead of each borrowing its native rule set: 12px/18 type, `3px 7px` padding, 5px gap, 28px min-height, 14px icon, 12px chevron, corners from the `--dsw-radius-md` token (12px), and the same hover / focus-visible treatment (colour → `label-primary`, background → `interactive-bg-hover`). Before, they differed in padding (2px vs 7px), gap (3/4/5px), icon size (14 vs 16px), and hover (two of them only shifted colour).
- **The breadcrumb is deliberately one step larger than the chips**, matching the native crumb: 14px/20 type, `4px 8px` padding, 16px icons, `font-weight: 500` throughout, hierarchy carried by colour only (`label-tertiary` for ancestors, `label-primary` for the current level). Chip labels keep the smaller 12px/18.
- **Measurement goes through `display: contents`.** The header chain wraps the action row in a `div { display: contents }`, where `clientWidth` is 0; the box lookup now walks past unboxed ancestors (and applies the same guard to `closest('header')`), so the width the ladder reasons about is a real one.
- **Chip decoration is cheap and self-healing.** Discovery is cached per chip key and invalidated by a `MutationObserver` on the header (child list, subtree, character data — the counter is a text node — and `aria-label`, which is how the native switcher switches between its two shapes); when a chip is still missing, or the team chip's own state (busy / member count) changed, a cheap re-check runs and nothing else does. Absent results are cached too, so a missing chip no longer causes a document-wide scan. Unmounting restores everything the pass touched: the label text (snapshot taken only at the moment of overwrite, so the official wording survives a re-render), the injected counter and ring nodes, the marker attributes, and the saved `flex-grow`.
- **Measurement is event-driven, not polled.** It used to run on a 300ms timer, and every pass interleaves a dozen layout reads (`getBoundingClientRect` / `clientWidth` / `scrollWidth`) with writes — attributes, mode flags, and a `--bst-crumb-max` custom property. Interleaved reads and writes defeat the browser's rendering batching: each read forces a synchronous layout of the whole page. With a long conversation streaming tool calls that becomes a relayout storm, and because the `ResizeObserver` callback *was* the pass itself, it fed its own writes back into itself (`ResizeObserver loop completed with undelivered notifications`, 102 of them in one day's log). The pass now runs at most once per frame and only when something actually changed (element resize, header mutation, window resize), with re-entrancy protection and no work while the page is hidden; the observer callbacks only set a flag. A pass slower than 60ms leaves a rate-limited `[bst-perf]` line in the renderer log (when diagnostics are on), so a future stall can be attributed instead of guessed.
- **Diagnostics are opt-in and off by default.** The three diagnostic lines (`[bst-dom]`, `[bst-chip]`, `[bst-perf]`) are no longer written during normal use — renderer console output is forwarded and persisted by the host, so it is both noise and cost. Enable them for a session with `localStorage.setItem('dsh-better-session-title:debug', '1')` and remove the key to turn them off again (checked at call time, no reload needed). With the flag absent, the structural probe skips its measurements entirely and the pass does not even build its report string.
- Open-state chevron rotation is 120ms on all three (the overlay used 150ms); in icon mode the chevron is hidden, so the chip is a clean 28×28 square.

### Fixed

- **Adding a workspace could dead-end on a `null` id.** When `workspaces.create()` resolved to `null`, `view && view.workspaceId` yielded `null`, which slipped past the `undefined`-only guard and went straight into `uiWorkspace.openWorkspace(null)` — after the picker dialog had already closed. The guard now covers `null` as well and reports 添加工作区失败 instead of ending in nothing visible.

## [1.3.1] - 2026-10-19

### Fixed

- **Wording matches the official UI again.** 1.3.0 renamed the workspace action row to 新建工作区 and the session action row to 新建会话; both are back to the native 添加工作区 / 新会话 (and `dialog.pickerErrorTitle` to 添加工作区失败). The `⋯` menu item 分支 is now the native 分支会话.
- **Directory picker reshaped to the native 「选择工作区目录」 dialog.** Titles, buttons and states are taken verbatim from `dsh-client-ui-directory-picker-browse` instead of being invented: breadcrumb path with an 编辑路径 mode, clicking a row enters that folder, the footer submits the current folder with 打开 / 取消, plus 新建文件夹 and 显示隐藏文件; hidden folders stay hidden until toggled, and an oversized listing warns 文件夹过多，仅显示开头部分。 The previous 上一级 / 选择此文件夹 / 输入或粘贴路径后回车 rows are gone.
- **Plugin page metadata.** `locale/zh.json` and `locale/en.json` now provide `meta.title` / `meta.description` (short, one line each) instead of falling back to the long package description, `package.json` declares `icon: "./icon.svg"` (a new 36×36 breadcrumb mark), and `exports` exposes `./locale/*.json` so the host can actually resolve those locale files.

## [1.3.0] - 2026-10-19

### Added

- **Built-in directory picker.** `uiWorkspace.pickDirectory()` throws on profiles where the composed picker only serves the `browse` capability (`directory picker failed: directoryPicker.pick needs the native capability; the composed picker serves "browse"`), which broke "add workspace" completely. The plugin now drives `uiWorkspace.listDirectory` / `createDirectory` itself and renders a native-shaped picker: parent / home / up, breadcrumb path, folder listing, inline "new folder" form, empty and error states. Works with both the browse and the native picker compositions.
- **Native session menu.** The per-session `⋯` menu is now shaped like the native one: 置顶会话 / 重命名 / 分支会话 / 归档会话 / 复制 Session ID, wired to `uiWorkspace.pinSession` / `unpinSession` (pinned first in the list, with the filled pin icon) and to the clipboard for the session id. Each row shows the same shortcut hint as the native menu, read from the `shortcuts` catalog (`session.rename`, `session.fork`, `session.archive`), so hints stay correct if keybindings change.

### Changed

- **Wording follows the native menu again:** the workspace action row is 添加工作区 / Add workspace and the session action row is 新会话 / New session (was 新建工作区 / 新建会话); 分支会话 replaces the old 分支 label.
- **Session list sorted by activity:** pinned sessions first (in pin order), then most recently updated first, instead of the raw `sessionIds` order.
- **Short description on the plugin page:** `locale/zh.json` / `locale/en.json` now carry `meta.title` / `meta.description`, so the plugin list shows 工作区/会话面包屑 · Workspace/session breadcrumb instead of the long README summary.

## [1.2.1] - 2026-10-18

### Fixed

- **Native title visible again (double title) on DSH 0.2.1-rc.2 (DSH NEXT).** The hide-native-title and shrinkable-container rules were anchored on `div[data-conversation-title-row]` / `[data-conversation-header]`, and 0.2.1-rc.2 removed both attributes — the native `<nav>` breadcrumb stayed visible next to ours. New anchors added alongside the legacy ones (kept for 0.2.0-rc.2): the header is `header[data-window-drag]`, the native title `nav` is hidden only when a later sibling layer contains `.bst-crumbs` (`nav:has(~ div .bst-crumbs)`), and the shrinkable-container rule is re-anchored on that same header. No hash-class names are used, so both generations match structurally.

## [1.2.0] - 2026-10-14

### Fixed

- The dropdown is now rendered through a React portal into `document.body`, like the native `Menu`'s `portal` mode. Rendered in place inside the topbar slot it lived inside the header's stacking context, so page content painted over it: an open list had chat content — and a third-party plugin's injected `复制` button — showing on top of it, and its first row could be covered by the app shell's sidebar column.
- The workspace action row no longer reuses the native wording. "Mobile pocket" plugins delete the native add-workspace entries by scanning every `[role=menuitem]`, `[role=option]`, `li`, `button` and `a` for the **exact** labels `添加工作区` / `添加工作区…` / `Add workspace` / `Add workspace…`, then writing `display: none` plus `data-mobile-nav-hide`, and they re-apply it through a `MutationObserver` on every inserted node (measured against `dsh-pocket` 2.11.0, `hideWsEntries`). Our row used the native label, so it was hidden the moment the dropdown opened and read as "the new-workspace entry is missing". It is now `新建工作区` / `New workspace`; the failure dialog title follows (`新建工作区失败` / `New workspace failed`).

### Changed

- **Standalone release.** The plugin is now fully independent: it ships its own bundle patch (which inserts only its own row), declares no dependencies, and nothing depends on it. Installing it makes the breadcrumb always active — there is no external switch any more.

### Removed

- The dsh-basic-right-sidebar sub-plugin coupling, on both sides: the settings bridge here (`window.__BASRS_SETTINGS__` snapshot + `'basrs:settings'` event), the `showBreadcrumb`-driven `enabled` state, and the `.bst-crumbs-off` class plus its style and the matching `:has(.bst-crumbs:not(.bst-crumbs-off))` CSS guard. That plugin no longer ships this one, no longer declares it as a dependency and no longer offers a breadcrumb toggle; it keeps only a CSS exemption so its "hide duplicated topbar elements" rule never hides `.bst-crumbs` when both are installed.

## [1.1.1] - 2026-10-14

### Fixed

- **Breadcrumb actions could be silently dead for an entire app run** — perfect looks, zero reaction. The client half read its services (`workspaces` / `sessions` / `uiWorkspace` / `locale`) with `ctx.get(...)` at `apply` time while `inject` declared only `slots`, so whenever `apply` won the race against those services registering, `undefined` was captured into every handler closure permanently: the crumb and both dropdowns render beautifully from hook data while switch / add-workspace / rename / delete do nothing — no exception, no log line. `inject` now declares all five, and every action reports a visible error instead of returning silently (`dialog.actionErrorTitle` / `dialog.serviceNotReady`). Verified live against a running app: `uiWorkspace.listDirectory`, `workspaces.rename`, `uiWorkspace.openSession` and a real dropdown-row click (workspace switch, then back) all succeed once the services are ready.
- Switching to a workspace whose sessions were never connected in this app run could fail silently: the fast path (open that workspace's most recent session) is followed by the native path — `uiWorkspace.openWorkspace` (connect the workspace, then open its session), the same entry the native `startSession` uses in 0.2.0-rc.2 — instead of ending in a swallowed `catch`.
- Switch / new session / fork / archive swallowed every failure (`catch {}`); they now surface in the error dialog. Adding a workspace also uses `uiWorkspace.openWorkspace` after `workspaces.create`.
- The dropdown could open already scrolled down in a short window, hiding the first action row (`添加工作区`) above the fold and reading as "the new-workspace entry is missing"; the list now resets `scrollTop` on every open.

## [1.1.0] - 2026-10-14

### Added

- Per-level icon fallback: a level shows only its icon once the topbar squeezes its label below a readable width (`ICONIC_TEXT_FLOOR`, ≈5 CJK characters); the full title stays in the tooltip and in the accessible name. A level whose title merely exceeds its own `max-width` cap keeps the truncated text — a wide window never collapses.
- Every level carries an icon — subagent levels use the native lineage switcher's up/down chevrons glyph — so an icon-only chain never leaves a blank, invisible clickable level.
- `aria-label` and `aria-expanded` on every crumb button: a level keeps a readable name in icon form (`display`-hidden text drops out of the accessible name).

### Fixed

- The breadcrumb was cut off instead of scrunched: the topbar container hosting it (`headerActions`) is `flex: 0 0 auto` with `min-width: auto`, so as the topbar narrowed the row overflowed and got clipped at the window edge and the labels were never squeezed — the icon fallback had no premise. An injected rule makes the three hosting containers shrinkable again (so labels ellipsize normally), and the fallback additionally collapses the row whenever it overflows, so the breadcrumb can never be cut off by the topbar.
- The icon fallback could never appear: its trigger measured the header's overflow, but the native header absorbs pressure by collapsing its own chips into an "…" overflow menu and never overflows. The trigger is now "the level's label is squeezed below a readable width" (`ICONIC_TEXT_FLOOR`), evaluated per level, plus the row-overflow fail-safe, with a header-width hysteresis for recovery — so it fires when the topbar is genuinely out of room and holds still (no flapping).
- Hardened the chevron's click path: icons inside a crumb button are `pointer-events: none`, so the arrow and the label share exactly one hit path (the button itself) instead of depending on how the SVG is hit-tested.
- The hover state also marks the chevron, so the dropdown affordance has explicit feedback.

### Changed

- The `/` separators stay visible in icon form, so the hierarchy remains readable at any chain length.

## [1.0.0] - 2026-08-16

### Added

- Initial release as a DSH bundle plugin.
- Replace the native session topbar title with a two-level "Workspace / Session" breadcrumb.
- Workspace dropdown: switch workspaces, add workspace (native directory picker), rename / delete workspace.
- Session dropdown: switch sessions, new session, rename / fork / archive session.
- Row "more" menu (native Menu) whose lifecycle follows the owning dropdown — no orphan menus.
- Rename/delete dialogs via native Modal + Button + Input with IME-safe Enter handling and duplicate-name checks.
- Auto compact mode: collapses to icons when the topbar space is tight (hysteresis).
- Relative-time meta at the row end, covered by the "More" button on hover; touch devices keep the button visible.
- Built-in zh/en dictionaries following the DSH language switch.

