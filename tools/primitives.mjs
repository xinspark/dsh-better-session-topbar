// `@deepseek-ai/dsh-client-ui-primitives` 的客户端导出面 —— `check-instance` 与
// `topbar-drift` 共用的一份判据。
//
// 为什么要有这个文件（2026-12-12，0.2.3-alpha.4 踩到）：
//   0.2.2 及更早，包根 `lib/index.js` **就是**客户端导出（599 KB，320 个名字）；
//   0.2.3 起官方把包根让给 Host 半（`lib/index.js` 只剩 797 B 的 `function apply() {}`），
//   客户端导出搬到 `./client` 子路径（`exports["./client"]` → `lib/client.js`）。
//   两个脚本都写死读 `lib/index.js`，于是升级后「14 个图标全部缺失」——**假警报**：
//   插件在浏览器里依旧拿得到导出（client-modules 的模块 id 就是包名，`resolveModuleId`
//   对 `/client` 后缀做 strip，两种写法都命中同一个 client bundle）。
//
// 判据因此改成两层，都不写死路径：
//   ① 文件按 `package.json#exports` 选（有 `./client` 用它，否则用 `.`）；
//   ② 导出名同时认两种产物形态：ESM `export {…}` / `export const X`，CJS `exports.X =`。
// 两侧 loader（0.2.2-rc.5 / 0.2.3-alpha.4）都有 `stripClientSuffix`，所以插件写
// `…-primitives/client` 在老内核上同样命中 —— 官方口径与向后兼容在这里不冲突。

export const PRIMITIVES_DIR = 'node_modules/@deepseek-ai/dsh-client-ui-primitives/'

const entryPathOf = (value) => {
  const rel = typeof value === 'string' ? value : value?.default
  if (typeof rel !== 'string' || rel === '') return null
  return PRIMITIVES_DIR + rel.replace(/^\.\//, '')
}

// 返回 { path, subpath }：优先 `./client`（0.2.3 起），否则包根（0.2.2 及更早）。
// 读不到 package.json 时退回老路径 —— 让调用方把「读不到」报成缺失，而不是崩在这里。
export function primitivesEntry(asar) {
  let pkg = null
  try {
    pkg = asar.readJSON(PRIMITIVES_DIR + 'package.json')
  } catch {
    pkg = null
  }
  const fromClient = entryPathOf(pkg?.exports?.['./client'])
  if (fromClient !== null) return { path: fromClient, subpath: './client' }
  const fromRoot = entryPathOf(pkg?.exports?.['.'])
  if (fromRoot !== null) return { path: fromRoot, subpath: '.' }
  return { path: PRIMITIVES_DIR + 'lib/index.js', subpath: null }
}

// 导出名集合。ESM 聚合格与逐条声明、CJS `exports.X =` 三种形态都认。
export function exportNamesOf(text) {
  const names = new Set()
  if (typeof text !== 'string' || text === '') return names
  for (const match of text.matchAll(/export\s*\{([^}]*)\}/g)) {
    for (const piece of match[1].split(',')) {
      const name = piece.trim().split(/\s+as\s+/).pop()
      if (name && /^[A-Za-z_$][\w$]*$/.test(name)) names.add(name)
    }
  }
  for (const match of text.matchAll(/export\s+(?:const|let|var|function|class)\s+([A-Za-z_$][\w$]*)/g)) {
    names.add(match[1])
  }
  for (const match of text.matchAll(/\bexports\.([A-Za-z_$][\w$]*)\s*=/g)) {
    names.add(match[1])
  }
  return names
}
