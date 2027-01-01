# 维护规范（MAINTAINING）

> 本文件是维护者的作业手册。规则由仓库所有者（xinspark）制定，维护者按此执行。

## 1. 角色与范围

维护者负责 **更好的会话顶栏 / Better Session Topbar**（包名与仓库名同为 `dsh-better-session-topbar`）的三件事：

1. **GitHub 运维**：`xinspark/dsh-better-session-topbar` 的 Issues 与 PR——分诊、复现、给结论、写回复草稿、按批准执行回复/关闭/合并。
2. **跟随 DSH 版本**：本地 DSH 实例（DSH NEXT / DSH 原生桌面 / `dsh` CLI）升级后，判断插件是否需要适配或升版本，按 `lib/client.js` 顶部的「DSH 升级维护清单」逐类核对。
3. **插件市场提交**：插件发版后同步市场条目。

**私有材料**：路线图 / 待办 / 决策记录 / 调研 / 本机环境 / 发版清单放 `docs-private/`（只有 `README.md` 入库，其余被 `.gitignore` 排除）；结论稳定后升级为 `docs/` 的公开文档。公开目录见 [docs/README.md](docs/README.md)。

## 2. 硬规则

- **维护窗口：每天 21:00（Asia/Shanghai）**。窗口外只做本地准备，不做对外动作。
- **所有对外部有影响的动作，必须先获得所有者逐项批准**，批准前只准备草稿。对外动作包括但不限于：
  - `git push`（含 `--force-with-lease`）、打 tag、创建 GitHub Release、改仓库设置/仓库名；
  - 创建/回复/关闭 Issue、创建/合并/评论 PR、请求 review；
  - 向插件市场（`awesome-dsh-plugin/awesome-dsh-plugin`）提 PR 或改条目；
  - 任何第三方仓库上的写操作。
- **不需要批准的本地动作**：读代码与远端资料、跑校验、改代码、本地 commit、本地 tag、写草稿/报告。
- **文档门**：`npm test` 里包含 `tools/check-docs.mjs`（公开文档的相对链接与锚点）；新增/移动文档必须让门通过。公开文档结构见 [docs/README.md](docs/README.md)，本文件是维护者手册。
- **已记录的授权**：2026-10-28 所有者明确指示「完全改名」，据此执行了 `gh repo rename`（`dsh-better-session-title` → `dsh-better-session-topbar`）及随之的推送与 Release；其余对外动作仍逐项批准。

## 3. 每日 21:00 检查清单

1. **GitHub**：列出 open Issues / PRs，每条给：现象、是否可复现、建议处置（修复 / 需要信息 / 关闭）、回复草稿。
2. **顶栏漂移**：先跑 `npm run check:topbar` —— 它把官方顶栏相关面（槽位 / 注册者 / chip 锚点与图标 / DOM 锚点 / primitives 图标）与 `tools/baseline/topbar.json` 对比，给出「这一版变了什么」；零差异就跳过第 3 步的逐项人读。确认无影响后 `npm run check:topbar -- --write` 把基线推到新实例，与结论一起提交。
3. **DSH 版本**：记录当前实例版本（DSH NEXT 版本、runtime `@deepseek-ai/dsh` 版本、客户端包版本）；与插件上次适配的版本比对；先跑 `npm run check:instance`（读 `app.asar` 逐项核对槽位名 / 组件导出 / DOM 锚点 / 服务方法，逐项 PASS/FAIL，项数以脚本输出为准），再按「DSH 升级维护清单」10 类耦合点给出「本次升级是否影响」的结论。
4. **待发布**：本地未推送提交、未发布 tag、版本号与 CHANGELOG 是否一致。
5. **市场**：`awesome-dsh-plugin/awesome-dsh-plugin` 的 `data/plugins/xinspark__dsh-better-session-topbar.yml` 与 README 列表条目，是否与最新版本/功能一致；只输出 diff 草稿。
6. **汇总**：把「今晚可执行的外部动作」逐项列出，等批准。

## 4. 发版流程

1. 改代码与档（CHANGELOG 新开一节、README 的安装 tag 与 tarball 名）。
2. `package.json` 版本号 + 本地 commit + 本地 annotated tag。
3. **请求批准**后：`git push`（远端分叉时用 `--force-with-lease`，并说明被替换的历史）+ 推 tag。
4. 建 GitHub Release（附 CHANGELOG 摘要），再按需更新市场条目。
5. **发到 npm**：走 **Trusted Publishing（GitHub Actions + OIDC）**，**不需要任何 npm token**。
   - 触发：发布 Release（`published`）或 Actions → `publish` → Run workflow；CI 先跑 `npm test`，再 `npm publish --provenance`。
   - 一次性配置（已完成，2026-10-29）：npm 包页面 → Settings → Trusted Publisher → GitHub Actions，`xinspark` / `dsh-better-session-topbar` / `publish.yml`，并勾选「Allow npm publish」。
   - **发完要复核** `dist-tags.latest`：registry 有约 1–2 分钟处理延迟，CI 打出 `+ pkg@version` 不等于立刻可查。
   - 历史遗留：`0.0.0-stage` 占位版本（staged publishing 产物），不影响 `latest`。
   - 旧的命令行 token 发布已停用（账号安全策略不允许），发版一律走 Trusted Publishing。

## 5. 插件市场说明

- `dsh-market/dsh-market` 是**市场应用本体（TypeScript）**，不是插件目录；它的 README 明确写着「要收录插件请去 awesome-dsh-plugin 提 PR」。
- 真正的目录是 **`awesome-dsh-plugin/awesome-dsh-plugin`**：
  - 单条数据：`data/plugins/xinspark__dsh-better-session-topbar.yml`（`url` / `name` / `category` / `description.en|zh`）；
  - 列表条目：`README.md` 与 `README.zh.md` 的 UI 分类下一条链接。
- 只在**功能描述或仓库地址变化**时改它；纯版本号升级（目录里不含 version 字段）不需要动。

## 6. 当前待办（2026-10-30）

- [x] **v1.4.0 发布**（2026-10-27）：tag `v1.4.0` → `a9ab1fe`，GitHub Release 已建，远端 `main` = `1738c3d`（含 MAINTAINING 本文）。
- [x] **v1.5.0 发布**（2026-10-28）：tag `v1.5.0` → `e3ba1d9`（快进自 `1738c3d`，无需 force），远端 `main` = `e3ba1d9`；Release <https://github.com/xinspark/dsh-better-session-topbar/releases/tag/v1.5.0>（非 draft / 非 prerelease，正文取 CHANGELOG 1.5.0 节）。内容：跟随 DSH NEXT 2.0.20 / Harness 0.2.1-rc.3，「添加工作区」完全交给宿主，删除自绘面板与目录流接管；新增 `npm test` 渲染冒烟。
- [x] **v1.5.1 发布**（2026-10-28）：**仓库改名完成** —— `dsh-better-session-title` → `dsh-better-session-topbar`，包名与仓库名终于一致；代码零改动。tag `v1.5.1` → `378ac0a`，Release <https://github.com/xinspark/dsh-better-session-topbar/releases/tag/v1.5.1>；旧仓库地址由 GitHub 重定向保持可用（实测 `git ls-remote` 旧串仍能解析到同一 tag）。
- [x] **npm 上架**（2026-10-28）：`dsh-better-session-topbar@1.5.1` 首次发布到 `registry.npmjs.org`，tarball shasum `6f0073dd…` 与本地打包一致；`dsh plugin add dsh-better-session-topbar` 从此无需 GitHub 前缀。
- [x] **v1.5.2 发布**（2026-10-29）：**纯文档版**，代码零改动。tag `v1.5.2` → `56255d8`，Release <https://github.com/xinspark/dsh-better-session-topbar/releases/tag/v1.5.2>；npm 上 `dist-tags.latest = 1.5.2`，包内 README 已含「npm 优先」安装段（1.5.1 的包内 README 停留在只写 GitHub 的旧稿）。
- [x] **市场条目改名的 PR**：分支 `update/dsh-better-session-topbar`（提交 `671daae`）——条目文件改名为 `xinspark__dsh-better-session-topbar.yml` 并更新 `url` / `name` / 描述（去掉 1.5.0 已删除的「同度量对话框」措辞）。**已合并：[#10090](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/10090)**（`fkysly` 于 2026-10-28T17:09:54Z 合并，merge commit `2d548a9`）。
- [ ] **市场条目描述加产品名前缀**（2026-10-29）：搜索「更好的会话顶栏 / Better Session Topbar」找不到条目——原描述以「把会话顶栏标题换成…」开头，从没出现过产品名。已把中英描述都加上前缀（`更好的会话顶栏：` / `Better Session Topbar: `），两个 README 用 `generate-readme.mjs` 重新生成，只动本条目。分支 `update/topbar-description-prefix`（提交 `09aecdb`）已推到 fork，**PR 已开：[#10234](https://github.com/awesome-dsh-plugin/awesome-dsh-plugin/pull/10234)**（`gh pr create` 仍 403，用浏览器代开）。等上游合并即可。
- [x] **npm 页面 README 已刷新**（2026-10-29，随 1.5.2）：包内 README 现在写的是「npm 优先、GitHub 等价」，CHANGELOG 也补上了「上架 npm」那条。1.5.1 的包内快照是发布早于文档更新造成的，已随新版本自然消解。
- [x] **v1.5.3 发布**（2026-10-29）：**修复三级面包屑**在窄顶栏下的三处显示问题（文字溢出、分隔符被压没、末级箭头被裁），代码层面只动 CSS 约束。tag `v1.5.3` → `2e8463e`；Release <https://github.com/xinspark/dsh-better-session-topbar/releases/tag/v1.5.3>；**npm 由 GitHub Actions 首次以 Trusted Publishing 完成发布**（run 40782810320，success，带 provenance），`dist-tags.latest = 1.5.3`。
- [x] **npm 改为 Trusted Publishing**（2026-10-29）：新增 `.github/workflows/publish.yml`（`release: published` + `workflow_dispatch`，`id-token: write`，跑 `npm test` 后 `npm publish --provenance`）；npm 包页面已配好 Trusted Publisher（细节见私有环境记录）。**从此发版不再需要任何 token**。
- [x] **npm 令牌清理 + 2FA 恢复**（2026-10-29）：发布用的旧 token 已删除，账号级「写入操作要求 2FA」已勾回；发版走 Trusted Publishing，不再依赖命令行 token。**具体令牌名、账号操作与恢复步骤属运维细节，记录在本机私有文档（`docs-private/env/accounts.md`），不写进公开文档。**
- [x] **`0.0.0-stage` 占位版本 —— 已知遗留，决定不处理**（2026-10-29，所有者决定）：staged publishing 首次发布留下的空壳，不在 `latest` 上、`dsh plugin add` 永远装到稳定版，**不影响安装与运行**。清理需要临时调整 2FA 与令牌，属高风险运维操作；**清理步骤见私有记录**，在所有者明确要求前不动。
- [x] **实机验收**（2026-10-29，所有者本人执行）：干净 profile 实装 tag 版 + rc.3 界面点检（顶栏 / 两个下拉 / 添加工作区 / 插件详情页）已跑完，**无问题**。维护者未逐项复核，本条以所有者确认为准。
- [x] **实例同步：2.0.20 / rc.3 → 2.0.21-next / rc.4**（2026-10-30，本地提交 `1.5.4`）：**结论零迁移**。逐包 sha256 比对 npm tarball（rc.3 vs rc.4）：`primitives` 的 `lib/index.js` **540,800 字节逐字相同**；`conversation` 只有会话视图标签 tooltip（去掉 `session.moreViewsCurrent`）与顶栏无关；`ui-workspace` / `slots` / `locale` / `layout` / `dsh-workspace` / `host-directory-picker-auto` 只改 `package.json`。桌面壳 2.0.21-next 的更新说明里没有顶栏/标题栏改动（上游 rc.4 + 启动与窗口状态恢复 + 恢复助手 + Agents Anywhere 2.1.0）。运行期用 `cordis_inspect_query`（client Slots）复核：`conversation.session.header.actions` 仍是 session 作用域 list 槽，`bst-breadcrumb -40`（active）排最前，其余五个原生项顺序与 rc.3 相同；`plugins.row.config` 的键仍 active。**代码零改动，只改注释与文档**。
- [x] **新增实例对账命令**（2026-10-30）：`tools/check-instance.mjs` + `npm run check:instance` —— 直接读当前实例的 `app.asar`，核对 16 项硬契约（primitives 21 个具名导出、四个槽位名、四个顶栏 DOM 锚点、`workspaces` / `sessions` 门面方法、`uiWorkspace` 五个方法、`workspace.add`、`locale` 入口、宿主目录选择 occupant、preload 桥）。期望值从 `lib/client.js` 自己抽取，不在脚本里抄第二份；`tools/` 不在 npm `files` 白名单，不随包发布。本机实测 16/16 PASS。（2026-11-05 起：服务方法改为从代码**实际调用**处抽取，并新增 `contextMenus`、原生会话菜单注册、8 语言 chip 文案关键字三项；2026-11-15 又加入「chip 结构锚点」并把会话/工作区菜单合成一项，**现为 19 项**，项数以脚本输出为准；见 §7。）
- [x] **v1.5.4 发布**（2026-10-30/31）：四侧完成。远端 `main` = `b28097a`；tag `v1.5.4`（annotated，peel 到 `b28097a`）；Release <https://github.com/xinspark/dsh-better-session-topbar/releases/tag/v1.5.4>（非 draft / 非 prerelease，`publishedAt` 2026-10-30T19:57:05Z）；Actions run `41119390181` success → `npm publish --provenance`，registry.npmjs.org `dist-tags.latest = 1.5.4`（`2026-10-30T19:58:22.797Z`，带 SLSA provenance + sigstore 签名），镜像 npmmirror 随后同步到 1.5.4。内容核对：发布包里的 `lib/client.js` 与提交 `b28097a` 的 blob **逐字节相同**（174,193 B）。市场条目**未动**（目录无 version 字段，功能描述未变；描述前缀 PR #10234 已于 2026-10-28T23:20:11Z 合并）。本地：相关 profile 的软链均解析到 1.5.4，运行实例里 `bst-breadcrumb -40` active。
- [x] **v2.0.0 发布（四侧取证，2026-11-05）**：
  - **本地**：`package.json` = 2.0.0；`npm test` 通过（渲染冒烟 + 八本字典 + 23 个文档链接）；`check:instance` 18/18；annotated tag `v2.0.0` → 发布提交 `7d21d75`；profile 链接解析到 2.0.0。本地 `npm pack` 的 `lib/client.js` 因 Windows 工作树 CRLF 与发布包不同，**以 git blob 比对为准**（见 npm 侧）。
  - **GitHub**：发布提交 `7d21d75` 已推送；tag object `63e3cc0` → commit `7d21d75`；Release <https://github.com/xinspark/dsh-better-session-topbar/releases/tag/v2.0.0>（非 draft / 非 prerelease，`publishedAt` 2026-11-05T12:15:29Z）；Actions run `42025607757` success，日志含 `+ dsh-better-session-topbar@2.0.0`，provenance 写入 sigstore（`logIndex=3693436082`）。
  - **npm**：`dist-tags.latest = 2.0.0`；`dist.shasum = 2e9b71b1675d8251a79d00fa293ce7d2b538b37b`，`dist.integrity = sha512-p5wwLpJmKoz0w5lhCoxlIGai3YHb6EoC6NRXfTPZx1oumx3vPUFi69lyIQd6SOciaLMqzPm7sg+/DGiyqdCvJw==`，`dist.attestations = true`。下载 tarball 核对：**17/17 文件**与 tag blob 逐字节一致（`lib/client.js` sha256 `39133fabc0298f741e896b6b851ab40f281f35a90e7067bc62208f4ead8bc5e8`）。
  - **插件市场**：目录条目 `data/plugins/xinspark__dsh-better-session-topbar.yml` 的 `url` / `name` / `category` 未变，目录**没有 version 字段**；描述仍与 2.0.0 功能一致，**本轮不改**，无需 PR。
- [x] **v2.0.2 发布（四侧取证，2026-11-14）**：
  - **本地**：`package.json` = 2.0.2；`npm test` 通过（渲染冒烟含原生触发绑定场景 + 23 个文档链接）；`check:instance` 18/18；`npm pack` 2.0.2（17 files，111.5 kB → 112.5 kB tarball）；annotated tag `v2.0.2` → 发布提交 `5bae4e9`；profile 链接解析到 2.0.2。
  - **GitHub**：`main` = `5bae4e9`；tag object `989ea65` → commit `5bae4e9`；Release <https://github.com/xinspark/dsh-better-session-topbar/releases/tag/v2.0.2>（非 draft / 非 prerelease，`publishedAt` 2026-11-14T09:33:30Z）；Actions run `43581119610` success，日志含 `+ dsh-better-session-topbar@2.0.2`，provenance `logIndex=3874906703`。
  - **npm**：`dist-tags.latest = 2.0.2`；`dist.shasum = a868ce0c63c282f605b109565aa1ec38d8cf638d`，`dist.integrity = sha512-kDhk2yzmrgiLs+YK+Wwk4ZZ0ztgVZ9q1fZIJg9IHkdStO9C7sj+JQg5TovNJpCr/nfg0q4Hk1fAgGWSIjAVEEg==`，`dist.attestations = true`；下载 tarball 核对 **17/17 文件**与 tag blob 逐字节一致。
  - **插件市场**：条目 `url` / `name` / `category` 未变，目录无 version 字段，描述仍准确；**本轮不改**，无需 PR。
- [x] **实例更新对账：0.2.2-rc.1 → 0.2.2-rc.3（壳 2.0.22-next → 2.0.23-next，2026-11-14）**：结论 **零兼容性迁移**，另做一处原生对齐。
  - 认版本：运行实例的 `app.asar!/package.json` = 壳 `2.0.23-next`、`dependencies["@deepseek-ai/dsh"]` = `0.2.2-rc.3`；版本目录名仍是 `2.0.22-next`（原地升级，别拿目录名当版本）。两份 asar（壳自带与 `E:\FXS\APP\DSH NEXT\resources\app.asar`）sha256 相同（`003B66E8…`），host 进程实际加载后者。
  - `check:instance` 首轮 **16/18**：两项 FAIL 均为**校验脚本的字符串精确匹配过期**（rc.3 把 `provide("contextMenus")` 改成模板反引号、`target: "session"` 同）→ 判据改符号级正则后 **18/18 PASS**。**契约本身没变**：`contextMenus` 仍是 `active/register/resolve/close/open(target,point,options?)`，`registerSessionMenus` 仍注册 `session.*`（target `session`）。
  - 实时 Slots 佐证：`conversation.session.header.actions` 里 `bst-breadcrumb`(-40, active)；`plugins.detail.section` 里 `bst-star`(80, active)，市场来源行 `dsh-market-source`(90) 仍在后面。rc.3 该槽新增 `agent-terminals`(0) 与 `agent-preset`(-10) 等，插件不依赖它们的数字。
  - 服务面复核：`configForms` 仍在（`dsh-client-locale` 的 `inject=[slots,remote,configForms]` 且 `ctx.configForms.get(...)`）；`shortcuts.invoke(id, {modal})` 签名未变（`context.modal !== null` 判断兼容我们的 `{modal:null}`）；`workspaces.create({path})`、`uiWorkspace.pickDirectory()`、`locale.bind/register` 全部在。
  - 顺带对齐（rc.3 新能力）：「⋯」改用根 prop `useContextMenu().getTriggerProps(target, handlers)`；`plugins.row.config` 注册去掉槽不认的 `locale`。均为**带旧内核回退**的改动，`npm test` 增一条场景覆盖两条路径。
- [x] **v2.0.1 发布（四侧取证，2026-11-06）**：
  - **本地**：`package.json` = 2.0.1；`npm test` 通过（渲染冒烟 + 23 个文档链接）；`check:instance` 18/18；`npm pack` 2.0.1（17 files）；annotated tag `v2.0.1` → 发布提交 `537d706`；profile 链接解析到 2.0.1。
  - **GitHub**：`main` = `537d706`；tag object `306b172` → commit `537d706`；Release <https://github.com/xinspark/dsh-better-session-topbar/releases/tag/v2.0.1>（非 draft / 非 prerelease，`publishedAt` 2026-11-05T16:11:26Z）；Actions run `42061976596` success，日志含 `+ dsh-better-session-topbar@2.0.1`，provenance 写入 sigstore（`logIndex=3695938951`）。
  - **npm**：`dist-tags.latest = 2.0.1`；`dist.shasum = 333b29599936d7769a25b40939ae6dac82dfe4e0`，`dist.integrity = sha512-ziwdCctsXSwrRDfX4ccbC9RK1zFg8f6jZ3IobqWnoxmapCPXsChzp2qmRqW0Uhxub0k8SBJ0bsrTgv6SgHHThQ==`，`dist.attestations = true`。下载 tarball 核对：**17/17 文件**与 tag blob 逐字节一致。
  - **插件市场**：条目 `url` / `name` / `category` 未变，目录无 version 字段，描述仍准确，**本轮不改**，无需 PR。

- [x] **工具与元数据校正（2026-11-15，本地改动，未发版）**：三处与实际情况脱钩的地方对齐，代码零行为变化。
  - **`check:instance` 能开箱跑**：实例发现加 `DSH_INSTALL_DIR`（DSH 托管环境注入的当前实例 `app.asar`），优先级 `--asar` → `DSH_APP_ASAR` → `DSH_INSTALL_DIR` → 各平台候选路径，并接受 asar 文件或安装目录两种形态。根因：本机实例在多版本启动器目录 `E:\FXS\APP\DSH NEXT\resources\app.asar` 下，不在硬编码候选里，此前必须先手填 `--asar`。现在 `npm run check:instance` 直接 **PASS**（当时 18 项；`dsh-desktop-next 2.0.23-next · harness 0.2.2-rc.3`）。
  - **`dsh.verifiedAgainst` 从 `0.2.2-rc.1` 抬到 `0.2.2-rc.3`**：与 2.0.2 的对账基线（§6 上一条 / `docs/reference/compatibility.md`）一致；README 中英「验证基线」行同步为 2.0.23-next / 0.2.2-rc.3。
  - **Issue 模板占位版本号**：插件 `1.5.4` → `2.0.2`，DSH `2.0.22-next / 0.2.2-rc.1` → `2.0.23-next / 0.2.2-rc.3`。
  - 门：`npm test`（渲染冒烟 + 23 个文档链接）通过；`check:instance` 全 PASS（当时 18 项）。**`package.json` 版本号未动（仍 2.0.2），这批改动进 CHANGELOG `[Unreleased]`，随下个版本发布**；`tools/` 不在 npm `files` 白名单，脚本改动本身不改变发布包内容。

- [x] **chip 识别改结构锚点优先（2026-11-15，本地改动，未发版）**：本轮把「三枚 chip 靠 8 语言文案识别」这条最脆的路收窄，同时抓出对账脚本两处假绿。
  - **取证**（逐包读实例 `app.asar` 的官方 client.js）：子智能体 trigger 带 `aria-haspopup="dialog"`，而 `conversation.session.header.actions` 槽里另外三枚（agent-preset / agent-terminals / job-list）都没有 → 用它作锚点，语言无关；后台任务 trigger 只有 `aria-expanded` + i18n `aria-label`，**没有**结构锚点，仍走文案；`role="tree"` 在弹层内部而非 trigger 上（拿它当锚点会认错人）。
  - **实现**：新增 `CHIP_ANCHORS`；锚点命中唯一才直接采信，命中多个必须文案也对得上（conversation 的 ContextMeter 同样 `aria-haspopup="dialog"`，宁可少装饰）；缓存复用条件放宽为「文案匹配或仍命中锚点」。
  - **抓到的两处假绿**：① agent-team 包在 rc.3 改名 `dsh-client-ui-agent-team`，旧脚本只认 `dsh-experimental-…`，把「契约变了」写成「未安装跳过：team」；而且那枚 chip 已被官方移出顶栏（改挂 `…header.actions.subagent.footer` 渲染任务板），插件的团队装饰只对老内核生效。② `lib/client.js` 的行尾曾被写成 CRLF（仓库约定 LF），按行尾写的正则因此在本地失配，同时 git 把整个文件算成改动；现在读源码统一走归一化入口（去 BOM + CRLF→LF），并加了一条门：`lib/client.js` 里出现 `\r\n` 即红。
  - **门与文档**：`check:instance` 新增「chip 结构锚点」（期望值从 `CHIP_ANCHORS` 抽取）、「原生会话菜单注册」并成「原生行内菜单注册（会话 · 工作区）」，现 **19/19**；`docs/design.md` §2、`docs/reference/compatibility.md`（新增官方顶栏版本差异表）、README 中英、新增经验 07 / 08 同步。
  - **实机 DOM 复核（2026-11-15，出于所有者的浏览器 session，带 token 的 Web GUI）**：顶栏实测 —— 面包屑三级/两级都正常收缩为图标态（886px 窗口下 `.bst-crumb-btn.bst-crumb-iconic`），子智能体 chip 同时带 `data-bst-chip="sub"`、`data-bst-chip-mode="count"`、`aria-label="3 个子智能体"` 与 `aria-haspopup="dialog"`；同排 `分享` / `更多操作` / 视图页签 / `更多会话视图` 全部 `popup=menu` 或空，**header 里 `aria-haspopup="dialog"` 只有那一个命中** → 锚点唯一性成立；顶栏里没有 team chip（与 rc.3 移出顶栏一致），也没有 jobs chip（该会话没有后台任务）。截图存 `docs-private/topbar-live-2026-11-15.png`。

- [x] **chip 图标改回官方、删掉子节点挪位（2026-11-15，本地改动，未发版）**：所有者截图指出 chip 前面「图标认不出」→ 证实是**两套图标**叠在一起。
  - **根因**：早期官方两枚 trigger 只有文字，插件用 `::before + mask` 补了自绘图标；0.2.2-rc.3 起官方在 `span.activitySlot`（14×14）里自带 `IconUsersOutlineRegular` / `IconLayersOutlineRegular` 与 `StateDot`，而我们的「把运行圆点挪到统计数之后」按「无文字子节点」标记，实际挪走的是整块 `activitySlot` → 头部自绘图标 + 尾部官方图标。
  - **改动**：删 `JOBS_SVG` / `chipGlyph()` 两次注入（`SUBAGENT_SVG` 保留给面包屑子智能体级）；删 `data-bst-chip-dot` 标记、`order:1/2` CSS 与卸载清理里的 `bstChipDot`。chip 子节点回到官方顺序 `activitySlot · 文字 · (N) · 箭头`。
  - **实测**（带 token 的 Web GUI，刷新后 dump DOM）：`sub` 的 `::before` content 变 `none`、`activitySlot` 无 data 标记、三个子节点 `order` 全 0。
  - **一个取样陷阱**：agent 浏览器标签页处于 `document.hidden = true` 时，插件按设计不测量（rAF 挂起），于是刷新后只有首趟装饰过的那枚有标记 —— 这不是识别失败，看实机效果请在可见窗口里刷新。
  - 文档：`docs/design.md` §2、README 中英的 chip 行、新增经验 09。

- [x] **顶栏漂移检测上线（2026-11-15，本地改动，未发版）**：`npm run check:topbar`（`tools/topbar-drift.mjs` + 基线 `tools/baseline/topbar.json`）。
  - **动机**：`check:instance` 只验证已知断言；rc.3 把「智能体团队」从顶栏 chip 搬进 `subagent.footer`、包名去掉 `experimental` 这些变化，当时是人工读 asar 才发现的。现在把这一薄层指纹化，变化以 `+ / - / ~` 呈现。
  - **覆盖**：10 个槽位 + 每个槽的注册者（`包#id@order`）、这些包 chip 的 `aria-haspopup` / activity 图标 / 计数节点标记 / 相关 i18n 键、顶栏 DOM 锚点与哈希类名、15 个用到的 primitives 图标；实例身份记 `shell / kernel / asar sha256 前 16 位`。
  - **首份基线**（本机 rc.3）已能看出结构：`header.actions` 的占用者是 agent-preset@-10 / agent-terminals / subagent-catalog@10 / job-list@20，**agent-team 在 `…subagent.footer`** —— 与人工结论一致，等于把那次取证固化成了机器可核的基线。
  - **双向验证**：基线不动 → 零差异；人为改 5 处（kernel、删一个包、改 popups、改类名、把图标置 false）→ 精确报 5 条。
  - **顺带**：抽出 `tools/asar.mjs`（读取器 + 实例发现）给两个工具共用，`check-instance` 改为 import，仍 19/19。新工具初版把数据区偏移写成 `16 + jsonLen`，读 `package.json` 在 11999 处 JSON 解析失败 —— pickle 会 4 字节对齐补齐，正确起点是 `8 + headerPayload + 4`（已记进 `tools/asar.mjs` 注释）。

- [x] **v2.0.4 发布（四侧取证，2026-11-19）**：内容 = 对齐 DSH `0.2.2-rc.5`（壳 2.0.24-next），**插件代码零改动**，纯声明式抬基线。
  - **本地**：`package.json` = 2.0.4（`verifiedAgainst: 0.2.2-rc.5`）；`npm test` 通过（27 个文档链接）；`check:instance` **19/19**；`check:topbar` 零差异；`npm pack` **17 files**，118.4 kB tarball，unpacked 321.1 kB，shasum `75a0efb3124847aa52976636f454080e8c0013bc`；annotated tag `v2.0.4` → 发布提交 `680def3`；profile 经 junction 解析到 2.0.4。
  - **GitHub**：`main` = `680def3`（快进自 `82ea11f`）；tag `v2.0.4` 已推；Release <https://github.com/xinspark/dsh-better-session-topbar/releases/tag/v2.0.4>（非 draft / 非 prerelease，`publishedAt` 2026-11-19T02:00:37Z，正文取 CHANGELOG 2.0.4 节）；CI run `44441085223` success；publish run `44441125298` success，日志含 `npm notice package size: 118.4 kB` / `total files: 17` / `Signed provenance statement` / `+ dsh-better-session-topbar@2.0.4`。
  - **npm**：版本级端点 `/dsh-better-session-topbar/2.0.4` 200 → `dist.shasum = 75a0efb3124847aa52976636f454080e8c0013bc`（与本地 `npm pack` 一致）、`dist.integrity = sha512-JqZCHjeocU6E0/yWvKws140Mw95d8rmd6+H7pB2PTLSiyLoAuVI4bVbbAs2uMoTt2W2DF5b5uNsDbc9P4nHpJg==`、`fileCount 17` / `unpackedSize 321133`、provenance `https://slsa.dev/provenance/v1`；`dist-tags.latest = 2.0.4`（原始 registry 直查）。下载 tarball 核对 **17/17 文件**与 tag blob 逐字节相同，`lib/client.js` sha256 `514a119a…`（与 2.0.3 相同 —— 这次代码确实没动）。
  - **插件市场**：目录条目 `data/plugins/xinspark__dsh-better-session-topbar.yml` 的 `url` / `name` / `category` 未变，目录**没有 version 字段**，描述仍与功能一致；**本轮不改**，无需 PR。
  - **一处观察（新增）**：`npm view dsh-better-session-topbar version` 在发布后 3 分钟仍报 `2.0.3`（8 次轮询、160 秒），而原始 registry 的 `dist-tags` 已是 `2.0.4`，版本级端点也 200 —— `npm view` 的输出受本地/代理 HTTP 缓存影响，**判发布结果要看原始 registry**，别用 `npm view` 当唯一信号。
- [x] **实例更新对账：0.2.2-rc.3 → 0.2.2-rc.5（壳 2.0.23-next → 2.0.24-next，2026-11-19）**：结论 **插件代码零改动**，纯声明式抬基线 → 2.0.4。
  - 认版本：运行实例 `E:\FXS\APP\DSH NEXT\resources\app.asar`（01:47 更新）的壳 `2.0.24-next`、内核 `0.2.2-rc.5`；`DSH-NUL/versions/` 下仍只有 `2.0.23-next` 目录（原地升级，别拿目录名当版本）。
  - `check:topbar` 首轮报 **5 处差异**：`instance.shell` / `instance.kernel` / `instance.asarSha`（`003b66e8…` → `3bccf05a…`）+ `headerActionsClass` / `crumbsClass`（`aB2X2W` → `KK6qrW`）。**槽位与注册者、chip 结构锚点、activity 图标、计数标记、i18n 键、顶栏 DOM 锚点、15 个 primitives 图标全部未变** —— 后两项是 CSS-Modules 重建前缀，属构建噪声而非契约变化。
  - **包级对账（不依赖旧 asar）**：从 npm 取 `0.2.2-rc.3` 与 `0.2.2-rc.5` 两侧 tarball，对接触面 16 包逐文件 sha256 比（跳过 `package.json`）——**只有 `dsh-client-modules/lib/index.js` 一个文件不同**，内容是构建 commit 常量（`const commit = "6b729fe"` → `"3f85d88"`，无语义）。其余 15 包逐字节相同（含 conversation / subagent / primitives / locale / theme）。
  - **一条方法学教训**：asar 里的包与 npm tarball **同一版本号也逐字节不同**（conversation 704,499 vs 704,183 字节，前缀与 commit 不同）——桌面壳是另一条构建流水线。所以"用 tarball 对账"必须**双侧都取 tarball**（rc.3 vs rc.5），拿 asar 对 tarball 会把重建噪声当成漂移。见 `docs/experience/10-asar-不等于-tarball.md`。
  - 门：`npm test` 通过（26 文档）；`check:instance` **19/19**；`check:topbar` 推基线后零差异。
- [x] **v2.0.3 发布（四侧取证，2026-11-15）**：内容 = chip 与面包屑图标回归官方、chip 识别改结构锚点优先、`check:topbar` 漂移检测、`check:instance` 扩到 19 项。
  - **本地**：`package.json` = 2.0.3（`verifiedAgainst: 0.2.2-rc.3`）；`npm test` 通过（smoke 含 chip 静态契约 + 行尾门 + 26 个文档链接）；`check:instance` **19/19**；`check:topbar` 零差异；`npm pack` 2.0.3（**17 files**，118.0 kB tarball，unpacked 319,993 B，shasum `5ac1b417…`）；annotated tag `v2.0.3` → 发布提交 `fb4cc2e`；profile 经 junction 解析到 2.0.3。
  - **GitHub**：`main` = `fb4cc2e`（快进自 `69ae521`，7 个提交）；tag `v2.0.3` 已推；Release <https://github.com/xinspark/dsh-better-session-topbar/releases/tag/v2.0.3>（非 draft / 非 prerelease，`publishedAt` 2026-11-15T00:35:49Z，正文取 CHANGELOG 2.0.3 节）；CI run `43658941899` success；publish run `43658961930` success，日志含 `npm notice package size: 118.0 kB` / `total files: 17` / `Signed provenance statement` / `+ dsh-better-session-topbar@2.0.3`。
  - **npm**：`dist-tags.latest = 2.0.3`（`2026-11-15T00:38:12.506Z`）；`dist.shasum = 5ac1b4177fb23768b45fd2d63c72e81b2bbbd4c0`（与本地 `npm pack` 一致）；`dist.integrity = sha512-igDzY+Wf01/xvFH6qKNGQ0QfyXePex1eA9ByVUQXLBxnId94bnF4af7lnns1iaggETEMHPeNZTbTVUnwaA89gg==`；`fileCount 17` / `unpackedSize 319993`；provenance 见 `/-/npm/v1/attestations/…@2.0.3`（**2 条**：publish spec + `https://slsa.dev/provenance/v1`，另有 2 个 signatures）。下载 tarball 核对 **17/17 文件**，`lib/client.js` sha256 `514a119a…` 与 `v2.0.3` blob **逐字节相同**。
  - **插件市场**：**不动** —— 目录条目无 version 字段，`url` / `name` / `category` 未变，描述仍准确。
  - **两处观察**：① registry 元数据延迟约 2 分钟（轮询 6 次、约 2 分 20 秒后 `latest` 才变 2.0.3），与历史记录一致；② 顶层 `dist-tags` 文档里的 `attestations` 一度读到 `false`，改查**版本级端点** `/dsh-better-session-topbar/2.0.3` 才拿到 `{ url, provenance.predicateType }` —— 判 provenance 不要只看顶层字段。

- [x] **实例更新对账：0.2.2-rc.5 → 0.2.3-alpha.4（壳 2.0.24-next → 2.0.25-next，2026-12-12）**：跨 minor，**插件运行时不必迁移**，但两条对账判据过期 → 修判据 + 改 `require` 口径 → 2.0.5。
  - 认版本：`E:\FXS\APP\DSH NEXT\resources\app.asar` 的壳 `2.0.25-next`、内核 `0.2.3-alpha.4`；asar 里 404 个官方包（rc.5 时 346）。
  - `check:instance` 首轮 **2/19 FAIL**：① primitives 导出「缺失 14 个」；② chip 文案「未命中 jobs 三条」。`check:topbar` 首轮 **130 处**（补进 panel 三槽后 166 处）。
  - **FAIL① 是假警报（工具判据过期）**：`primitives` 的 `exports["."]` 从 599,429 B 的客户端全量导出缩成 797 B 的 `function apply() {}`，客户端导出搬到 `exports["./client"]`（1.6 MB / 349 个）；导出形态也从 ESM `export {}` 变成 CJS `exports.X =`。两个脚本都写死读 `lib/index.js` → 必然「全丢」。运行时不受影响：client bundle 以**包名**注册 id，`dsh-client-modules` 的 `resolveModuleId` 会 `stripClientSuffix`，`@pkg` 与 `@pkg/client` 命中同一个 bundle（两侧 loader 都有这段）。
  - **FAIL② 是真变化**：jobs 的 8 语言词干随 chip 一起离开顶栏。三枚 chip（子智能体 / 后台任务 / 团队）在 0.2.3 **整体**迁进会话面板：`conversation.session.panel.activity.icon`（`background-jobs`）+ `.section`（`subagents@200` / `shared-tasks@250` / `background-jobs@300`），面板按钮由新包 `dsh-client-ui-session-panel` 挂在 `header.utilities@-10`；`…header.actions.subagent.footer` 槽**整个消失**，`header.actions` 只剩 `agent-preset@-10` 与 `agent-terminals`。
  - **插件自身没坏**：它注册的三个槽（`header.actions` / `plugins.row.config` / `plugins.detail.section`）全在且 PASS；chip 装饰找不到目标 → 静默跳过（设计好的降级）；`directoryFlow` 的占用者从 `dsh-client-ui-directory-picker-browse|native` 换成 `dsh-host-directory-picker-auto`，插件只数槽里有没有项、不认包名，因此不受影响。
  - 改动：`require` 改 `/client`（两版本兼容）、新增 `tools/primitives.mjs`（按 `exports` 选文件 + 认 ESM/CJS 两种导出形态）、`WATCHED_SLOTS` 补 panel 三槽、chip 判据改成「是否还注册进 header.actions」并打出新家、空过的门改成如实说「0 个词干参与核对」。
  - **`verifiedAgainst` 不抬**：0.2.3 还在 alpha，抬了等于给用户一个会过期的承诺；保持 `0.2.2-rc.5`，alpha 的对账结论记在 `docs/reference/compatibility.md`。等转 rc/正式版再抬。
  - 门：`npm test` 通过（28 文档）；`check:instance` **19/19**；`check:topbar` 推基线后零差异。
  - 未做：DOM 级实机核对。`bsk` 打开带 token 的地址时会把 query 剥掉（`navigate` 只到 `/`→ `forbidden`），浏览器侧进不去；用户自己的窗口可一眼确认。记录在案，别把它当成「已验收」。

- [x] **v2.0.5 发布（四侧取证，2026-12-12）**：内容 = 对齐 0.2.3-alpha.4（壳 2.0.25-next）—— primitives 导出搬到 `./client` 后的 require 口径、两条对账判据去掉写死路径、chip 判据按包判并打出新家。
  - **本地**：`package.json` = 2.0.5（`verifiedAgainst` 仍 `0.2.2-rc.5`，alpha 不承诺）；`npm test` 通过（28 文档）；`check:instance` **19/19**；`check:topbar` 零差异；`npm pack` **17 files**，120.5 kB tarball，shasum `206838b3fe25865e43f5e10ee40528f64dc3422c`；annotated tag `v2.0.5` → `bebb447`；profile 经 junction 解析到 2.0.5。
  - **GitHub**：`main` = `bebb447`（快进自 `0ad29e9`）；tag `v2.0.5` 已推；Release <https://github.com/xinspark/dsh-better-session-topbar/releases/tag/v2.0.5>（非 draft / 非 prerelease，`publishedAt` 2026-12-11T19:52:18Z，正文取 CHANGELOG 2.0.5 节）；CI run `48862714568` success；publish run `48862768879` success，日志含 `package size: 120.5 kB` / `total files: 17` / `Signed provenance statement` / `+ dsh-better-session-topbar@2.0.5`。
  - **npm**：`dist-tags.latest = 2.0.5`（**发布后约 120 秒**才可见，第 6 次轮询命中）；`dist.shasum = 206838b3…`（与本地 `npm pack` 一致）、`dist.integrity = sha512-5cECl38Rx36XGTu6TohlNU62JdYihHjAXbcDNiTXcjqkfhYATKZBXxDnu/+Zhxf/JK78fRE6e3yyy41/nGzCSg==`、`fileCount 17` / `unpackedSize 324884`；provenance `https://slsa.dev/provenance/v1` + **2 个签名**。下载 tarball 核对 **17/17 文件**与 tag blob 逐字节相同，`lib/client.js` sha256 `bcc994b4…`。
  - **插件市场**：目录条目无 version 字段，`url` / `name` / `category` 未变，描述仍准确；**本轮不改**，无需 PR。

- [x] **实例更新对账：0.2.3-alpha.4 → 0.3.0-rc.1（壳 2.0.25-next → 2.0.27-next，2026-12-13）**：**插件运行时代码零改动**，修的是两条空转的判据 + 基线 → 2.0.6。
  - 认版本：壳 `2.0.27-next`、内核 `0.3.0-rc.1`、asar `fe160979be6e4799`。跨 minor。
  - `check:instance` 首轮 **19/19 PASS**（primitives 14/14，导出表 356；五个槽位；DOM 锚点；contextMenus/locale/workspaces/uiWorkspace；preload 桥）。`check:topbar` 首轮 79 处，补进 `panel.activity.item.*` 三槽后 112 处。
  - **顶栏契约逐字未变**：`data-*` 属性集合（含 `data-window-drag`）两版完全一致；四个 header 类名一致（drift 报的前缀变化是 CSS-Modules 重建噪声，asar 与 tarball 前缀本就不同）；`renderSlot('conversation.session.header.actions', {})` 仍在原位置渲染、槽声明仍是 `kind: list, scope: session`；`header.actions` 注册者仍是 `agent-preset@-10` + `agent-terminals`，`header.utilities` 仍是 `schedule@-5` / `session-panel@-10` / `liveshare@-7`。
  - **官方这轮真变了什么（都不影响插件）**：会话面板再细化一层 —— 三枚 chip 改挂 `conversation.session.panel.activity.item.content` / `.details` / `.actions`（`subagents` / `background-jobs` / `shared-tasks`）；subagent 与 jobs 删掉 `SubagentsSection` / `JobsSection` / `*store`；新包 `dsh-cua`（Computer Use）注册进 `panel.activity.icon`。
  - 改动：`check:instance` 引入 **PASS/FAIL/SKIP 三态**（两项 chip 断言在本版本无有效对象 → SKIP，不再冒充 PASS）；`WATCHED_SLOTS` 补 `activity.item.*` 三槽；基线重写；`dsh.verifiedAgainst` 抬到 `0.3.0-rc.1`（规则：alpha 不抬、rc 及正式版抬）；新经验 `docs/experience/12-搬家的终点也要进监视名单.md`。
  - **包级对账**：17 个接触面双侧 tarball 逐文件 sha256 —— 与上次「只差一个 commit 常量」不同，这轮 15 个包都有代码差异（conversation 20 个文件、subagent 21、session-panel 46、primitives 27）；差异全部落在面板重构与图表层，未触及插件依赖的三条线（槽位 / DOM 锚点 / 服务方法）。
  - **实机验收（2026-12-13 补做，DOM 级 + 视觉级）**：用本地跳转页把 token 带进 Agent Window（bsk 直接 open 会剥 query）；用户授权点击 dsh-purge 首装「用户须知」后进入会话视图。确认项：顶栏面包屑 = 工作区折叠图标 + `/` + 会话名（窄窗两级都进图标态，`title`/`aria-label` 带全名）；工作区下拉出「添加工作区」+ 12 项与会话数；会话下拉出「新会话」+ 相对时间；顶栏「⋯」宿主菜单 portal 正常；详情页 ⭐ 求星行在市场「查看仓库↗」上方（order 80 < 90）；配置页两枚模式方块 + 探针开关。截图存 `docs-private/evidence/2026-12-13-topbar-live/`。
  - **chip 装饰确认为「无目标」**：本版本顶栏只剩 `agent-preset` 与 `agent-terminals`，三枚 chip 全在会话面板 —— 与两条 SKIP 判据一致，不是漏检。
  - 门：`npm test` 通过（28 文档）；`check:instance` **17/19 + 2 SKIP**；`check:topbar` 零差异。

- [x] **v2.0.6 发布（四侧取证，2026-12-13）**：内容 = 对齐 0.3.0-rc.1（壳 2.0.27-next）—— `check:instance` 三态、`WATCHED_SLOTS` 跟上面板搬家、基线重写、`verifiedAgainst` 抬到 rc。
  - **本地**：`package.json` = 2.0.6（`verifiedAgainst: 0.3.0-rc.1`）；`npm test` 通过（29 文档）；`check:instance` **17/19 + 2 SKIP**；`check:topbar` 零差异；`npm pack` **17 files**，121.4 kB，shasum `b3ab288de29a0f1235766636a6b5822b2556e6f5`；annotated tag `v2.0.6` → `c861e78`；profile 经 junction 解析到 2.0.6。
  - **GitHub**：`main` = `c861e78`（快进自 `9ffb425`）；tag `v2.0.6` 已推；Release <https://github.com/xinspark/dsh-better-session-topbar/releases/tag/v2.0.6>（非 draft / 非 prerelease，`publishedAt` 2026-12-13T09:27:29Z，正文取 CHANGELOG 2.0.6 节）；CI run `49092704372` success；publish run `49092723085` success，日志含 `121.4 kB` / `17 files` / `Signed provenance statement` / `+ dsh-better-session-topbar@2.0.6`。
  - **npm**：`dist-tags.latest = 2.0.6`（**发布后约 40 秒**可见，比上轮的 120 秒快）；`dist.shasum = b3ab288d…`（与本地 `npm pack` 一致）、`integrity = sha512-KXvAm/v5z0QC5kK7R3iss/UDOx9R1VHw0VqahXdLOFvVETUxUNWVPNTliEVRVAa84jwnYkvsRNo35y7Jecc6AQ==`、`fileCount 17` / `unpackedSize 327032`、`gitHead c861e788…`（= tag 指向的提交）、provenance `https://slsa.dev/provenance/v1` + 2 个签名。下载 tarball 核对 **17/17 文件**与 tag blob 逐字节相同，`lib/client.js` sha256 `bcc994b4…`（与 2.0.5 相同 —— 本轮代码确实零改动）。
  - **插件市场**：目录条目无 version 字段，`url` / `name` / `category` 未变，描述仍准确；**本轮不改**，无需 PR。
  - **一处观察**：GitHub REST 在 `gh release create` 之后有过一小段 EOF / `release not found` 抖动（约 20 秒），重试即恢复 —— 判「发没发出去」时别只凭一次 API 失败。
- [x] **实例更新对账：0.3.0-rc.1 → 0.4.0-rc.2（壳 2.0.27-next → 2.0.32-next，2027-01-01）**：跨 minor，**插件运行时代码零改动**，纯声明式抬基线 → 2.0.7。
  - 认版本：`2.0.32-next` / `0.4.0-rc.2` / asar `fce730189f237cfd`。`check:instance` **17/19 + 2 SKIP**（与 2.0.6 同；chip 两项在本版本无对象）；`check:topbar` 首轮 **16 处**差异，判读后推基线 → 零差异。
  - 判读：3 处实例身份；2 处 CSS-Modules 前缀 `wbbnAa` → `sGmPkG`（`_headerActions` / `_crumbs` 片段仍在）；1 处 session-panel i18n 键顺移并新增 `counted`；新增包 `dsh-client-ui-worktree`（新会话 Git worktree 选项）注册 `plugins.row.config`，key `dsh-client-ui-worktree#…` 不冲突；forge 两条注册消失；`mentionedBy` 重排。**顶栏槽位与注册者（header.actions：agent-preset@-10 + agent-terminals；utilities：schedule@-5 / session-panel@-10 / liveshare@-7）全部未变**。
  - 额外核对：`renderSlot('conversation.session.header.actions', {})` 仍在 `headerActions` 容器里、槽声明 `kind: list, scope: session`；`useContextMenu` / `getTriggerProps` 仍在；`configForms` / `shortcuts` 服务仍在；conversation 的 data-* 集合少 `data-slot` / `data-slot-factory-children`（仍由 ui-renderer 等发出）、多 `data-composer-session`，与插件依赖无关。
  - 改动：`tools/baseline/topbar.json` 推新基线；`dsh.verifiedAgainst` 抬到 `0.4.0-rc.2`（alpha 不抬、rc 抬）；版本 2.0.7；README 中英基线、Issue 模板、compatibility、testing、CHANGELOG 同步。
  - **实机验收（2027-01-01，DOM 级 + 视觉级）**：用本地跳转页把 token 带进 Agent Window，代点 dsh-purge 首装「用户须知」后进入会话视图。确认：顶栏面包屑（1542px 文本态：工作区图标 + `dsh-win-pwsh7` + `/` + 会话图标 + 会话标题 + 「创造模式」）；工作区下拉（添加工作区 + 13 项与会话数）；会话下拉（新会话 + 当前会话与相对时间）；顶栏「更多操作」宿主菜单 portal 正常；插件详情页 v2.0.7 的 ⭐ 求星行在市场「查看仓库↗」上方；配置页两枚模式方块 + 探针开关。截图存 `docs-private/evidence/2027-01-01-topbar-live/`。
  - 门：`npm test` 通过（29 文档）；`check:instance` 17/19 + 2 SKIP；`check:topbar` 零差异。

- [x] **v2.0.7 发布（四侧取证，2027-01-01）**：内容 = 对齐 DSH `0.4.0-rc.2`（壳 2.0.32-next）—— 纯声明式基线更新，插件代码零改动。
  - **本地**：`package.json` = 2.0.7（`verifiedAgainst: 0.4.0-rc.2`）；`npm test` 通过（29 文档）；`check:instance` **17/19 + 2 SKIP**；`check:topbar` 零差异；`npm pack` **17 files**，121.9 kB，shasum `439599d03764d94023104014b7d951adb04ca06a`；annotated tag `v2.0.7` → `6fcecf9`；profile 经 junction 解析到 2.0.7。
  - **GitHub**：`main` = `6fcecf9`（快进自 `b2afeb2`）；tag `v2.0.7` 已推；Release <https://github.com/xinspark/dsh-better-session-topbar/releases/tag/v2.0.7>（非 draft / 非 prerelease，`publishedAt` 2027-01-01T08:40:45Z，正文取 CHANGELOG 2.0.7 节）；CI run `53114442989` success；publish run `53114468871` success，日志含 `121.9 kB` / `17 files` / `Signed provenance statement` / `+ dsh-better-session-topbar@2.0.7`。
  - **npm**：`dist-tags.latest = 2.0.7`（首查即 200，约 1 分钟可见）；`dist.shasum = 439599d0…`（与本地 `npm pack` 一致）、`integrity = sha512-GkW2TD6jZ9N7vYIk5yZ8rDHweupW6o7FyE1+h0NZdX0bkBz0TzlUpU1YPLerzKVsvR4CeA5VUh2ERTA6wTIKWg==`、`fileCount 17` / `unpackedSize 328837`、`gitHead 6fcecf9c…`（= tag 指向的提交）、provenance `https://slsa.dev/provenance/v1` + 2 个签名。下载 tarball 核对 **17/17 文件**与 tag blob 逐字节相同，`lib/client.js` sha256 `bcc994b4…`（与 2.0.5/2.0.6 相同 —— 本轮代码确实零改动）。
  - **插件市场**：目录条目无 version 字段，`url` / `name` / `category` 未变，描述仍准确；**本轮不改**，无需 PR。

> **发版通用纪律**：四侧一律以官方源直查为准（npm 用 `registry.npmjs.org`，不要用镜像的 404 判「没发出去」；GitHub 用 API 读 ref/tag/Release/run，别靠页面缓存）。本机镜像与代理配置见私有环境记录。

## 7. 计划与决策的归属

- **公开文档只记已发生的事实**：行为见 README / `docs/`，版本变化见 `CHANGELOG.md`，升级对账见 §6。
- **面向未来的材料放私有**：路线图、待办、决策记录（ADR）、调研、本机环境、发版清单放在本机 `docs-private/`——[结构说明](docs-private/README.md)入库，内容不入库。
- 维护者查计划看 `docs-private/roadmap.md` / `todo.md`，查「当时为什么这么定」看 `docs-private/decisions/`；结论稳定后按 `docs-private/README.md` 的升级路径变成公开文档。
