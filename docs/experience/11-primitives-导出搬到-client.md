# 11 · primitives 的客户端导出搬到 `/client`（包根留给了 Host）

## 症状

实例从 `0.2.2-rc.5` 升到 `0.2.3-alpha.4`（壳 `2.0.24-next` → `2.0.25-next`）后，两条门同时变红：

- `npm run check:instance` → **primitives 导出缺失 14 个**（Modal、Button、Switch + 11 个 `Icon*`）；
- `npm run check:topbar` → **`icons.*` 15 项全部 `true → false`**。

两条都指向「插件要的图标与组件从官方包里消失了」。真实情况是**官方搬了家，门没跟着搬**。

## 根因

`@deepseek-ai/dsh-client-ui-primitives` 的包根在 0.2.3 让给了 Host 半：

| | `0.2.2-rc.5` | `0.2.3-alpha.4` |
| --- | --- | --- |
| `exports["."]` → | `lib/index.js`（**客户端全量导出，599,429 B / 320 个名字**） | `lib/index.js`（**797 B，只有一个 `function apply() {}`**） |
| `exports["./client"]` | 不存在 | 新增 → `lib/client.js`（1.6 MB，**349 个导出**） |
| 官方客户端包的写法 | `require('@deepseek-ai/dsh-client-ui-primitives')` | `require('@deepseek-ai/dsh-client-ui-primitives/client')` |

两个判据都把 `lib/index.js` 写死成「导出表」，于是读到一个只有 `apply` 的 Host 空气，14 个名字一个都没有。
**同时导出形态也换了**：老版是 ESM 聚合 `export { … }`，新版是 CJS `exports.IconUsersOutlineRegular = …` ——
只认 `export {}` 的解析器在新文件上同样拿到 0 个，即使路径读对了也会误报。

## 为什么插件运行时不崩（假警报的判据）

浏览器里 client bundle 以**包名**为模块 id 注册（`__ModuleLoader__.load({ id: "@deepseek-ai/dsh-client-ui-primitives" })`），
而 `dsh-client-modules` 的 `resolveModuleId` 会 `stripClientSuffix`：

```js
function stripClientSuffix(spec){ return spec.endsWith('/client') ? spec.slice(0,-7) : spec }
```

所以 `@pkg` 与 `@pkg/client` 命中同一个 client bundle。这段代码在 **0.2.2-rc.5 与 0.2.3-alpha.4 的 loader 里都有**
（`grep stripClientSuffix` 两侧都命中），因此：

- 插件继续写包根 → 仍能拿到导出（只是依赖「注册 id 恰好是包名」这件非承诺事实）；
- 插件改写 `/client` → 新老内核都命中，且与官方口径一致。

## 结论（判据）

1. **判据里不许写死产物路径**：文件按 `package.json#exports` 选 —— 有 `./client` 用它，否则用 `.`。
   写死路径的门，会在「官方搬家」时把**正确的代码**报成缺陷。
2. **导出名要同时认 ESM 与 CJS 两种产物形态**（`export {}` / `export const X` / `exports.X =`）。
   判据的覆盖面 = 它认得的产物形态；少认一种就是一种静默漏报。
3. **搬家之后要能说出「搬去哪了」**：「已移出顶栏」只是一句注解，等于把断言换成空过。
   现在 `check:instance` 会打出 `sub → conversation.session.panel.activity.icon / .section / .section.actions`。
4. **空过的门要如实说空过**：三个 chip 全搬走后，detail 原本写「21 个词干……均在官方包里命中」——
   一个词干都没核。改成「本版本顶栏已无这 21 个词干可核对（全部搬走）」。
5. **插件写法跟官方口径**：`require('…/primitives/client')`，两版本兼容，不再依赖「包根正好也指向 client bundle」。

落地：新增 `tools/primitives.mjs`（`primitivesEntry` + `exportNamesOf`）供 `check-instance` 与
`topbar-drift` 共用；`WATCHED_SLOTS` 补进 `conversation.session.panel.{activity.icon,section,section.actions}`。

## 顺带发现：三枚 chip 在 0.2.3 整体搬进「会话面板」

同一轮对账还看到（与本条同源的现象：**官方的摆法也会搬**）：

- `header.actions` 的注册者从 4 条剩 2 条（`agent-preset@-10`、`agent-terminals`）；
- 子智能体 / 后台任务 / 团队改为注册 `conversation.session.panel.activity.icon` 与 `.section`
  （`subagents@200`、`background-jobs@300`、`shared-tasks@250`）；
- 新增 `dsh-client-ui-session-panel` 包，把面板按钮挂在 `conversation.session.header.utilities@-10`；
- `conversation.session.header.actions.subagent.footer` 这个槽**整个消失**。

插件注册的三个槽（`header.actions` / `plugins.row.config` / `plugins.detail.section`）都还在，
所以面包屑、两个下拉、「⋯」与设置页不受影响；chip 装饰因为找不到目标而静默跳过 ——
这是设计好的降级路径，不是缺陷。
