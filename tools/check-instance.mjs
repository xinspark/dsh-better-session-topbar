#!/usr/bin/env node
// ============================================================================
// 实例对账 —— 把「DSH 升级后要人工核对的 10 类耦合点」变成一条命令
// ----------------------------------------------------------------------------
// 本插件贴着原生内部契约（槽位名 / 组件导出 / DOM 锚点 / 服务方法），这些都没有
// 稳定性承诺，升级后可能静默改名 —— 改名不会抛错，只会「插件不出现」或「对话框炸开」。
// 这个脚本直接读当前安装实例的 `app.asar`，逐项核对本插件真正依赖的那几个名字，
// 一项一条 PASS/FAIL，全过才退出 0。
//
// 用法：
//   node tools/check-instance.mjs                 # 自动找 app.asar（优先用 DSH 托管的 DSH_INSTALL_DIR）
//   node tools/check-instance.mjs --asar <path>   # 指定 app.asar
//   DSH_APP_ASAR=<path> node tools/check-instance.mjs
//
// 它不是 `npm test` 的一部分：CI 上没有安装实例，也没有 asar。`npm test` 负责
// 「代码自身没坏」，这个脚本负责「代码还对得上这台机器上的原生实现」。
// ============================================================================
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { exportNamesOf, primitivesEntry } from './primitives.mjs'
// asar 读取与实例发现与 `topbar-drift.mjs` 共用一份（别再各写一套偏移计算）。
import { openAsar, resolveAsar } from './asar.mjs'

const ROOT = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')

// ---- 1. 找到 app.asar ------------------------------------------------------
// 实例发现搬到 `tools/asar.mjs`（`--asar` → `DSH_APP_ASAR` → `DSH_INSTALL_DIR` → 各平台候选），
// 与顶栏漂移检测共用同一套规则。

function fail(message) {
  console.error(`check-instance: ${message}`)
  process.exit(2)
}

// ---- 2. asar 读取器：见 `tools/asar.mjs`（read 对缺失/链接/未打包文件返回 null）----

// ---- 3. 期望值从插件自己身上抽取，不在脚本里抄第二份 ---------------------
// 读插件源码：**必须归一化换行**。Windows 工作树是 CRLF，而发布包（git blob → npm tarball）
// 是 LF —— 按行尾做的正则（`\n {12}\}`）在本地会静默失配，只在 CI/发布侧才成立。
function pluginSource() {
  const raw = fs.readFileSync(path.join(ROOT, 'lib', 'client.js'), 'utf8')
  return raw.replace(/^\uFEFF/, '').replace(/\r\n?/g, '\n')
}
// 图标与组件：解析 lib/client.js 里 `require('...ui-primitives[/client]')` 的解构块。
// 两种写法都认 —— 0.2.3 起官方口径是 `/client`（包根让给 Host 半），老内核只有包根。
function pluginPrimitivesImports() {
  const source = pluginSource()
  const at = source.search(/require\('@deepseek-ai\/dsh-client-ui-primitives(?:\/client)?'\)/)
  if (at < 0) fail('lib/client.js no longer requires the primitives package')
  const open = source.lastIndexOf('{', at)
  const close = source.lastIndexOf('}', at)
  if (open < 0 || close < open) fail('cannot read the primitives destructuring block')
  return source
    .slice(open + 1, close)
    .split(',')
    .map((piece) => piece.replace(/\/\/.*$/gm, '').trim())
    .filter((name) => /^[A-Za-z_$][\w$]*$/.test(name))
}

// 服务方法：抽取插件源码里**真正调用**的 `workspaces.xxx(` / `uiWorkspace.xxx(`，
// 先剔除注释（`http://` 里的 `//` 用「前一字符不是冒号」保护），
// 于是删掉一处调用，对账表自动跟着缩，不会留下过期期望。
function pluginServiceCalls() {
  const source = pluginSource()
    .replace(/\/\*[\s\S]*?\*\//g, '')
    .replace(/(^|[^:])\/\/[^\n]*/g, '$1')
  const pick = (owner) => {
    const names = new Set()
    const re = new RegExp(`\\b${owner}\\.([A-Za-z_$][\\w$]*)\\s*\\(`, 'g')
    for (const match of source.matchAll(re)) names.add(match[1])
    return [...names].sort()
  }
  return { workspaces: pick('workspaces'), uiWorkspace: pick('uiWorkspace') }
}

// chip 结构锚点：读 lib/client.js 的 CHIP_ANCHORS 字面量（selector + trustUnique），
// 期望值同样只有一份 —— 插件改锚点，对账表自动跟着改，不会留下过期的第二份。
function pluginChipAnchors() {
  const source = pluginSource()
  const block = source.match(/const CHIP_ANCHORS = \{([\s\S]*?)\n {10,14}\}\n/)
  if (!block) fail('lib/client.js no longer declares CHIP_ANCHORS')
  const groups = {}
  for (const line of block[1].split('\n')) {
    // selector 的引号可能是单引号或双引号，值里还带着另一种引号（'button[aria-haspopup="dialog"]'），
    // 所以两种引号各试一次，不能用一个 `[^'"]+` 了事（会截在内部的引号上）。
    const pair = line.match(/selector:\s*'([^']*)'/) ?? line.match(/selector:\s*"([^"]*)"/)
    if (pair === null) continue
    const key = line.match(/(\w+):\s*\{/)
    if (key === null) continue
    groups[key[1]] = { selector: pair[1], trustUnique: /trustUnique:\s*true/.test(line) }
  }
  return groups
}

// 把 CSS 选择器里最具体的那条属性判据翻译成「源码里应出现什么」。
// 只处理我们在用的两种形态：`[attr="value"]` 与裸 `[attr]`（`button[...]` / `.cls[...]` 都认）。
function anchorProbe(selector) {
  const pair = selector.match(/\[\s*([a-zA-Z-]+)\s*=\s*"([^"]+)"\s*\]/)
  if (pair !== null) return { attr: pair[1], value: pair[2] }
  const bare = selector.match(/\[\s*([a-zA-Z-]+)\s*\]/)
  if (bare !== null) return { attr: bare[1], value: null }
  return null
}

// chip 文案关键字：直接读 lib/client.js 的 CHIP_HINTS / SWITCHER_HINTS 字面量。
// 官方改译文时这里会先红，而不是等到界面上三枚 chip 突然不被装饰。
function pluginChipHints() {
  const source = pluginSource()
  const block = source.match(/const CHIP_HINTS = \{([\s\S]*?)\}/)
  if (!block) fail('lib/client.js no longer declares CHIP_HINTS')
  const groups = {}
  for (const line of block[1].split('\n')) {
    const hit = line.match(/(\w+):\s*\[([^\]]*)\]/)
    if (!hit) continue
    groups[hit[1]] = hit[2].split(',')
      .map((piece) => piece.trim())
      .filter((piece) => piece !== '')
      .map((piece) => {
        const double = piece.match(/^"([\s\S]*)"$/)
        const single = piece.match(/^'([\s\S]*)'$/)
        return double ? double[1] : (single ? single[1] : piece)
      })
  }
  const switcher = source.match(/const SWITCHER_HINTS = \[([^\]]*)\]/)
  const switcherHints = switcher
    ? switcher[1].split(',').map((piece) => piece.trim().replace(/^["']|["']$/g, '')).filter((piece) => piece !== '')
    : []
  return { groups, switcherHints }
}

// ---- 4. 对账表 -------------------------------------------------------------
const P = 'node_modules/@deepseek-ai/'
const results = []
const record = (ok, title, detail) => results.push({ state: ok ? 'pass' : 'fail', title, detail })
// SKIP 是第三种状态，不是「通过」的另一种说法。
// 起因（0.3.0-rc.1）：三枚 chip 连续两个大版本都不在顶栏，chip 文案与结构锚点两项
// 一个对象都核不到，却仍打印 PASS —— 那等于用 PASS 表示「没核」，正是本项目反复
// 吃过亏的「绿只能证明代码与测试一致」。核不到就如实 SKIP，汇总里单列。
const skip = (title, detail) => results.push({ state: 'skip', title, detail })

function main() {
  const asarPath = resolveAsar({ onFail: fail })
  const asar = openAsar(asarPath)
  const shell = asar.readJSON('package.json')
  const kernel = shell?.dependencies?.['@deepseek-ai/dsh'] ?? '?'

  const convPath = `${P}dsh-client-ui-conversation/lib/client.js`
  const conv = asar.read(convPath) ?? ''
  // 客户端导出在 0.2.3 起搬到 `./client`，包根只剩 Host 的 `apply` —— 路径按
  // `package.json#exports` 选，别写死（写死就会把「官方搬家」报成「图标全丢」）。
  const primEntry = primitivesEntry(asar)
  const primPath = primEntry.path
  const prim = asar.read(primPath) ?? ''
  const uiWsPath = `${P}dsh-client-ui-workspace/lib/client.js`
  const uiWs = asar.read(uiWsPath) ?? ''
  // 客户端拿到的 workspaces / uiWorkspace 是 api-controller 与 ui-workspace 实现的门面：
  // `workspaces.create` 这类方法不在 dsh-workspace 的宿主类里 —— 对账要对插件真正调用的
  // 那一层，不是宿主那一层（这一条写错，脚本会把对的实现报成缺失）。
  const wsApiPath = `${P}dsh-api-workspace-controller/lib/client.js`
  const wsApi = asar.read(wsApiPath) ?? ''
  const cmPath = `${P}dsh-client-ui-context-menu/lib/client.js`
  const cm = asar.read(cmPath) ?? ''
  const pmPath = `${P}dsh-client-ui-plugin-manager/lib/client.js`
  const pm = asar.read(pmPath) ?? ''
  const localePath = `${P}dsh-client-locale/lib/client.js`
  const locale = asar.read(localePath) ?? ''
  const preload = asar.read('lib/preload-app.cjs') ?? ''
  const picker = asar.read(`${P}dsh-host-directory-picker-auto/lib/index.js`) ?? ''

  // ① 组件与图标：解构出来的每一个名字都必须在 primitives 的导出表里。
  const wanted = pluginPrimitivesImports()
  const exported = exportNamesOf(prim)
  const missing = wanted.filter((name) => !exported.has(name))
  record(
    prim !== '' && exported.size > 0 && missing.length === 0,
    'primitives 导出',
    missing.length === 0
      ? `${wanted.length}/${wanted.length}（${primPath}${primEntry.subpath === './client' ? '（exports["./client"]）' : ''}，导出表 ${exported.size} 个）`
      : `缺失 ${missing.length} 个：${missing.join('、')}`,
  )

  // ② 槽位名：我们注册的四个槽，必须在各自的原生包里还叫这个名字。
  const slots = [
    ['conversation.session.header.actions', conv, convPath],
    ['plugins.row.config', pm, pmPath],
    ['sidebar.workspaces.directoryFlow', uiWs, uiWsPath],
    ['conversation.hero.workspace.directoryFlow', uiWs, uiWsPath],
  ]
  for (const [slot, bundle, from] of slots) {
    record(bundle.includes(`"${slot}"`), `槽位 ${slot}`, from)
  }

  // ③ 顶栏 DOM 锚点：隐藏原生标题与「让容器可收缩」都靠它们。
  record(conv.includes('"data-window-drag"'), '锚点 header[data-window-drag]', convPath)
  record(/_headerActions\{/.test(conv), '样式类 …_headerActions（承载面包屑的 flex 行）', convPath)
  record(/_crumbs\{/.test(conv), '样式类 …_crumbs（原生面包屑 nav）', convPath)
  record(conv.includes('"conversation.session.header.lineage"'), '槽位 conversation.session.header.lineage', convPath)

  // ④ 服务方法：期望值来自插件源码里真正调用的那几条（注释已剔除），
  //    行内「更多」菜单已交给宿主，所以这里核对的是 contextMenus 与原生会话菜单注册。
  const calls = pluginServiceCalls()
  const wsMissing = calls.workspaces.filter((name) => !new RegExp(`\\b${name}\\(`).test(wsApi))
  record(
    wsApi !== '' && calls.workspaces.length > 0 && wsMissing.length === 0,
    'workspaces 方法（代码实际调用）',
    wsMissing.length === 0
      ? `${calls.workspaces.join(' · ')}（${wsApiPath}）`
      : `缺失：${wsMissing.join('、')}`,
  )
  const uiMissing = calls.uiWorkspace.filter((name) => !uiWs.includes(name + '('))
  record(
    uiWs !== '' && calls.uiWorkspace.length > 0 && uiMissing.length === 0,
    'uiWorkspace 方法（代码实际调用）',
    uiMissing.length === 0 ? calls.uiWorkspace.join(' · ') : `缺失：${uiMissing.join('、')}`,
  )
  // 判据绑「符号」不绑引号风格：0.2.2-rc.1 用 `provide("contextMenus")`，
  // rc.3 改成模板反引号 `provide(\`contextMenus\`)` —— 只认一种引号会让门假阳（经验：自己的对账脚本也会假阳）。
  record(
    /provide\(\s*[`"']contextMenus[`"']\s*,/.test(cm) && /open\s*:\s*\(?\s*target\s*,\s*point/.test(cm),
    '服务 contextMenus（open(target, point)）',
    `${cmPath}（active / open / close 由该包 provide）`,
  )
  // 行内菜单的两组目标来自同一张注册表（ui-workspace 的 ctx.contextMenus.register）：
  // 会话组走 registerSessionMenus（target `session`），工作区组直接注册（target `workspace`）。
  // 合成一项核对，避免同一件事拆成两条以后各自漂移。
  record(
    /registerSessionMenus/.test(uiWs)
      && /target\s*:\s*[`"']session[`"']/.test(uiWs)
      && /target\s*:\s*[`"']workspace[`"']/.test(uiWs),
    '原生行内菜单注册（会话 · 工作区）',
    `${uiWsPath}（session：置顶/重命名/分支/复制/归档 · workspace：重命名/删除）`,
  )
  record(uiWs.includes('workspace.add'), '命令 workspace.add', uiWsPath)
  record(
    locale.includes('translate') || locale.includes('register'),
    'locale 取词/注册入口',
    `${localePath}（translate=${locale.includes('translate')} register=${locale.includes('register')}）`,
  )

  // ⑤ chip 识别：结构锚点 + 文案关键字。两者都必须在对应的官方包里还找得到。
  //    真实字符串是从官方字典里抽的，这里只做「包含」核对（大小写不敏感）。
  const hints = pluginChipHints()
  const anchors = pluginChipAnchors()
  const subagentPath = `${P}dsh-client-ui-subagent/lib/client.js`
  const jobsPath = `${P}dsh-client-ui-jobs/lib/client.js`
  // agent-team 的包名在 0.2.2-rc.3 去掉了 experimental 前缀（旧名保留作兜底，老实例照样能核）
  const teamPaths = [`${P}dsh-client-ui-agent-team/lib/client.js`, `${P}dsh-experimental-client-ui-agent-team/lib/client.js`]
  const teamPath = teamPaths.find((p) => asar.read(p) !== null) ?? teamPaths[0]
  const rawSources = {
    sub: asar.read(subagentPath) ?? '',
    jobs: asar.read(jobsPath) ?? '',
    team: asar.read(teamPath) ?? '',
  }
  const chipSources = {
    sub: rawSources.sub.toLowerCase(),
    jobs: rawSources.jobs.toLowerCase(),
    team: rawSources.team.toLowerCase(),
  }
  // chip 是否还在顶栏：判据统一成「它的原生包是否还注册进 header.actions 本身」。
  //   · 0.2.2-rc.3：团队挪去 `…header.actions.subagent.footer`（任务板）；
  //   · 0.2.3-alpha.4：子智能体 / 后台任务 / 团队**全部**挪去 `conversation.session.panel`
  //     （activity.icon + section），顶栏 actions 里只剩 agent-preset 与 agent-terminals。
  // 已搬走的 chip 不再要求「顶栏文案命中」——它们的 t() 已经换了语义（任务板 / 面板标题），
  // 再按旧词表核对只会把「官方搬家」报成「译文漂移」。
  // 顶栏为空的词表仍保留在插件里（老内核算），所以这里只跳过、不删除词条。
  const registeredInHeader = (source) =>
    /name:\s*[`"']conversation\.session\.header\.actions[`"']/.test(source)
  const relocated = {}
  for (const key of Object.keys(rawSources)) {
    relocated[key] = rawSources[key] !== '' && !registeredInHeader(rawSources[key])
  }
  const missingHints = []
  const uninstalledChips = []
  const relocatedChips = []
  let checkedHints = 0
  // 已搬走的 chip 要能回答「搬去哪了」—— 只写「已移出顶栏」等于把一条断言换成一句注解
  // （本项于是在这个版本上什么都没验）。这里把新家一起打出来：注册进
  // `conversation.session.panel.*` 的哪一条。
  const NEW_HOME = /name:\s*[`"'](conversation\.session\.panel\.[a-z.]+)[`"']/g
  const newHomeOf = (source) => {
    const found = [...source.matchAll(NEW_HOME)].map((m) => m[1])
    return [...new Set(found)].sort()
  }
  for (const key of Object.keys(hints.groups)) {
    const source = chipSources[key]
    if (source === undefined) { missingHints.push(`${key}: 未知 chip`); continue }
    // 该 chip 的原生包没装（例如没启 agent-team）：跳过，不把「不存在的 UI」算成失败
    if (source === '') { uninstalledChips.push(key); continue }
    // 已搬出顶栏的那枚不再要求顶栏文案
    if (relocated[key]) {
      const home = newHomeOf(rawSources[key])
      relocatedChips.push(`${key}${home.length === 0 ? '' : ' → ' + home.join(' / ')}`)
      continue
    }
    for (const hint of hints.groups[key]) {
      checkedHints += 1
      if (!source.includes(hint.toLowerCase())) missingHints.push(`${key}: ${hint}`)
    }
  }
  // 切换器词干长在子智能体的 trigger 上：那枚 chip 已不在顶栏时，词干自然也不在包里。
  let checkedSwitcher = 0
  if (!relocated.sub) {
    const switcherSource = chipSources.sub
    for (const hint of hints.switcherHints) {
      checkedSwitcher += 1
      if (!switcherSource.includes(hint.toLowerCase())) missingHints.push(`switcher: ${hint}`)
    }
  }
  const hintCount = Object.values(hints.groups).reduce((sum, list) => sum + list.length, 0)
  // 三个 chip 全搬走时，「21 个词干全部命中」是一句空话 —— 如实写「0 个参与核对」。
  const skippedNote = [
    uninstalledChips.length === 0 ? '' : `未安装跳过：${uninstalledChips.join('、')}`,
    relocatedChips.length === 0 ? '' : `已移出顶栏：${relocatedChips.join('、')}`,
  ].filter((piece) => piece !== '').map((piece) => `；${piece}`).join('')
  if (missingHints.length > 0) {
    record(false, 'chip 文案关键字（8 语言）', `未命中：${missingHints.join('、')}${skippedNote}`)
  } else if (checkedHints === 0 && checkedSwitcher === 0) {
    // 一个词干都没核到 → 这不是「通过」，是「本版本没有核对对象」。
    skip('chip 文案关键字（8 语言）', `本版本顶栏已无这 ${hintCount} 个词干可核对${skippedNote}`)
  } else {
    record(
      true,
      'chip 文案关键字（8 语言）',
      `${checkedHints}/${hintCount} 个 chip 词干${checkedSwitcher === 0 ? '' : ` + ${checkedSwitcher} 个切换器词干`}参与核对，均在官方包里命中${skippedNote}`,
    )
  }
  // 结构锚点：语言无关的那一半。插件的 CHIP_ANCHORS 声明了哪个属性，官方包里就必须还有它。
  const anchorMissing = []
  const anchorOk = []
  let anchorChecked = 0
  for (const [key, anchor] of Object.entries(anchors)) {
    const probe = anchorProbe(anchor.selector)
    if (probe === null) { anchorMissing.push(`${key}: 选择器无法翻译（${anchor.selector}）`); continue }
    const source = chipSources[key]
    if (source === undefined) { anchorMissing.push(`${key}: 未知 chip`); continue }
    if (source === '') { anchorOk.push(`${key}=未安装`); continue }
    const re = probe.value === null
      ? new RegExp(`["'\`]?${probe.attr}["'\`]?\\s*[:=]`)
      : new RegExp(`${probe.attr}["'\`]?\\s*[:=]\\s*["'\`]${probe.value}["'\`]`)
    // 已搬出顶栏的 chip → 它的容器锚点自然不在顶栏包里，**不算失败**（按包判、不按名字判）。
    // 但仍然真的跑一次正则并把结果说出来：锚点若还在包里（0.2.3-alpha.4 的子智能体面板按钮
    // 就仍带 `aria-haspopup="dialog"`），那就是「将来要适配新家时锚点还可用」的证据；
    // 直接写一句「已移出顶栏」等于把这条断言换成注解。
    if (relocated[key]) {
      anchorOk.push(`${key}=已移出顶栏${re.test(rawSources[key]) ? '（锚点仍在包内）' : '（锚点也不在包内）'}`)
      continue
    }
    anchorChecked += 1
    if (re.test(rawSources[key])) anchorOk.push(`${key}=${probe.attr}${probe.value === null ? '' : '=' + probe.value}`)
    else anchorMissing.push(`${key}: ${probe.attr}${probe.value === null ? '' : '=' + probe.value}`)
  }
  if (anchorMissing.length > 0) {
    record(false, 'chip 结构锚点（不依赖语言）', `未命中：${anchorMissing.join('、')}（锚点出处：${subagentPath}）`)
  } else if (anchorChecked === 0) {
    // 同样：一个锚点都没在顶栏包里核到 → SKIP，不冒充 PASS。
    skip('chip 结构锚点（不依赖语言）', `${anchorOk.join(' · ')}（锚点出处：${subagentPath}）`)
  } else {
    record(true, 'chip 结构锚点（不依赖语言）', `${anchorOk.join(' · ')}（锚点出处：${subagentPath}）`)
  }

  // ⑥ 「添加工作区」交给宿主的两条前提：
  //    目录流占用者（dsh-host-directory-picker-auto）+ 桌面壳的目录选择 preload 桥。
  record(picker !== '', '宿主目录选择 occupant', `${P}dsh-host-directory-picker-auto/lib/index.js`)
  record(preload.includes('__DSH_DIRECTORY_PICKER__'), 'preload 桥 __DSH_DIRECTORY_PICKER__', 'lib/preload-app.cjs')

  asar.close()

  // ---- 5. 输出 -------------------------------------------------------------
  const width = results.reduce((max, r) => Math.max(max, r.title.length), 0)
  console.log(`instance: ${shell?.name ?? '?'} ${shell?.version ?? '?'} · harness ${kernel}`)
  console.log(`asar    : ${asarPath}`)
  console.log('')
  const label = { pass: 'PASS', fail: 'FAIL', skip: 'SKIP' }
  for (const r of results) {
    console.log(`${label[r.state]}  ${r.title.padEnd(width)}  ${r.detail}`)
  }
  const bad = results.filter((r) => r.state === 'fail')
  const skipped = results.filter((r) => r.state === 'skip')
  console.log('')
  if (bad.length === 0 && skipped.length > 0) {
    console.log(
      `OK: ${results.length - skipped.length}/${results.length} 项对账通过，${skipped.length} 项 SKIP（本版本无有效对象，未核）` +
      ' —— 零迁移不代表零核对：本脚本核对的就是那几条硬契约',
    )
    return 0
  }
  if (bad.length === 0) {
    console.log(`OK: ${results.length}/${results.length} 项对账通过（零迁移不代表零核对：本脚本核对的就是那几条硬契约）`)
    return 0
  }
  console.log(`FAILED: ${bad.length}/${results.length} 项对不上 —— 按 MAINTAINING §3.2 的清单逐项修，别只改报错的那一条`)
  return 1
}

process.exit(main())
