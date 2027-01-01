# 验收记录

> 自动化门 + 发布前实机清单。每次发版把结果补进文末的验收表。

## 自动化门

| 命令 | 覆盖 | 不覆盖 |
| --- | --- | --- |
| `npm test` | 用桩 React/primitives 执行工厂与组件渲染体；覆盖「有/无 `contextMenus`」两种场景；八本字典键集一致、值非空、`en` 无 CJK、`locale/*.json` meta 完整；求星行注册在 `plugins.detail.section`（`order < 90`）且按 `subject.pkg.name` 过滤；**chip 识别的静态契约**（`CHIP_ANCHORS` 仍在、子智能体锚点未丢、没有残留的 `CHIP_SELECTORS` 引用）与**行尾门**（`lib/client.js` 必须是 LF） | 外观、真实宿主行为、测量 effect（渲染体跑不到） |
| `npm run check:instance` | 直接读当前实例 `app.asar`（路径优先级：`--asar` → `DSH_APP_ASAR` → `DSH_INSTALL_DIR` → 各平台常见安装路径）：primitives 导出、四个槽位名、三个顶栏 DOM 锚点与 lineage 槽、`workspaces` / `uiWorkspace` 方法（按代码实际调用抽取）、`contextMenus` 服务、原生行内菜单注册（会话 · 工作区）、`workspace.add`、`locale` 入口、8 语言 chip 关键字、chip 结构锚点、目录选择 occupant、preload 桥（项数以脚本输出为准，当前 19） | 运行时交互 |
| `npm run check:topbar` | **官方顶栏漂移检测**：把与顶栏有关的面（16 个槽位——含 0.2.3 起 chip 迁入的 `conversation.session.panel.*` 三槽与 0.3.0 起的 `activity.item.*` 三槽、哪些官方包注册进这些槽、每个包 chip 的 `aria-haspopup` / activity 图标 / 计数节点标记 / 相关 i18n 键、顶栏 DOM 锚点与哈希类名、15 个用到的 primitives 图标）指纹化，与 `tools/baseline/topbar.json` 对比，输出 `+ 新增 / - 移除 / ~ 变化`；`--write` 更新基线，`--fail-on-drift` 供定时任务用 | 不做语义判断，差异要人判；基线里的类名是哈希，每次官方构建都会变（属正常噪声） |
| `node tools/check-docs.mjs` | 文档相对链接与锚点（CI 里随 `npm test` 一起跑） | 文档内容正确性 |

## 发布前实机清单

| # | 项 | 判据 |
| --- | --- | --- |
| 1 | 顶栏面包屑 | 普通会话两级、子智能体会话三级；祖先级可点跳回 |
| 2 | 折叠阶梯 | 收窄窗口：chip 先交数字 → 标题让位收图标 → chip 收图标；拉宽自动展开 |
| 3 | 窄屏两模式 | 详情页切换 `crumb` / `title`，顶栏即时变化 |
| 4 | 工作区下拉 | 切换工作区；「添加工作区」走宿主（native=系统对话框，browse=官方面板）；行内「⋯」弹宿主菜单 |
| 5 | 会话下拉 | 切换、新建；行内「⋯」/右键弹宿主菜单；置顶、复制 ID（有「已复制」提示）、归档 |
| 6 | 键盘 | 打开后焦点在首行；`↑↓`、`Home/End`、`Tab` 收起、`Esc` 归还焦点 |
| 7 | 详情页 | 两个设置即时生效；底部求星行（`⭐` 字符，位于市场「查看仓库」上方）；切换 8 种语言后文案跟随 |
| 8 | 清理 | 插件行关掉后，原生 chip 的文本/属性恢复、样式标签移除 |
| 9 | 老内核降级 | 0.2.1 及更早：面包屑与下拉可用、无「⋯」、无报错 |

## 验收表

| 版本 | 内核 | 自动化 | 实机 | 记录 |
| --- | --- | --- | --- | --- |
| 1.5.4 | 2.0.21-next / 0.2.1-rc.4 | `check:instance` 16/16 | 干净 profile 实装 + rc.3 点检（所有者执行） | `MAINTAINING.md` §6 |
| 2.0.0（2026-11-05） | 2.0.22-next / 0.2.2-rc.1 | `npm test` 通过；`check:instance` 18/18 | 四侧取证完成（本地 / GitHub / npm / 市场），见 `MAINTAINING.md` §6 | 本页 + `CHANGELOG.md` |
| 2.0.1（2026-11-06） | 2.0.22-next / 0.2.2-rc.1 | `npm test` 通过；`check:instance` 18/18 | 求星行改挂 `plugins.detail.section`（order 80 < 市场 90）；四侧取证见 `MAINTAINING.md` §6 | 本页 + `CHANGELOG.md` |
| 2.0.2（2026-11-14） | 2.0.23-next / 0.2.2-rc.3 | `npm test` 通过（含原生触发绑定场景）；`check:instance` **18/18** | 「⋯」走原生 `getTriggerProps`；实例更新零兼容性迁移，实时 Slots 两项 active | 本页 + `CHANGELOG.md` |
| 2.0.3（2026-11-15） | 2.0.23-next / 0.2.2-rc.3 | `npm test` 通过（含 chip 静态契约 + 行尾门）；`check:instance` **19/19**；`check:topbar` 零差异 | chip 图标回归官方（不再自绘/不再挪子节点）、面包屑三级改用官方组件（子智能体级 `IconUsersOutlineRegular`）；行内「⋯」与面包屑由所有者实机确认 | 本页 + `CHANGELOG.md` |
| 2.0.4（2026-11-19） | 2.0.24-next / 0.2.2-rc.5 | `npm test` 通过；`check:instance` **19/19**；`check:topbar` 差异 5 处（3 身份 + 2 CSS 前缀），判读后推基线 → 零差异 | 实例更新对账：接触面 16 包逐文件 sha256 仅 `dsh-client-modules` 的 commit 常量变化，插件代码零改动；纯声明式抬基线 | 本页 + `CHANGELOG.md` |
| 2.0.7（2027-01-01） | 2.0.32-next / 0.4.0-rc.2 | `npm test` 通过（29 文档）；`check:instance` **17/19 + 2 SKIP**；`check:topbar` 16 处差异判读后推基线 → 零差异 | 跨 minor 对账：顶栏契约未变（renderSlot 位置 / 槽声明 / useContextMenu / configForms 均在）；新增 `dsh-client-ui-worktree` 注册 `plugins.row.config`（key 不冲突）；纯声明式抬基线 | 本页 + `CHANGELOG.md` |
| 2.0.6（2026-12-13） | 2.0.27-next / 0.3.0-rc.1 | `npm test` 通过（28 文档）；`check:instance` **17/19 + 2 SKIP**（chip 两项在本版本无有效对象）；`check:topbar` 112 处差异判读后推基线 → 零差异 | 跨 minor 对账：硬契约全在、顶栏 DOM 契约与 `renderSlot` 位置逐字相同；会话面板再细化为 `panel.activity.item.*`（新增 3 槽进监视名单）；`check:instance` 引入 PASS/FAIL/**SKIP** 三态，空过不再冒充通过 | 本页 + `CHANGELOG.md` + `docs/experience/12-搬家的终点也要进监视名单.md` |
| 2.0.5（2026-12-12） | 2.0.25-next / 0.2.3-alpha.4 | `npm test` 通过（28 文档）；`check:instance` **19/19**（判据改按 `exports` 选文件后）；`check:topbar` 166 处差异判读后推基线 → 零差异 | 跨 minor 对账：primitives 客户端导出搬到 `./client`（包根只剩 `apply`）→ `require` 改口径 + 两条门去掉写死路径；三枚 chip 整体迁入 `conversation.session.panel`，装饰无目标、静默跳过 | 本页 + `CHANGELOG.md` + `docs/experience/11-primitives-导出搬到-client.md` |
