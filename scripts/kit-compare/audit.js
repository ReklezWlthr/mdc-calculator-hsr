/*
 * Looks for the kinds of mistakes that reading the code alone tends to miss.
 * It reads legacy (unconverted) kit sources, so point it at a ref from before conversion:
 *
 *   node scripts/kit-compare/audit.js <ref> [<Kit> ...]
 *
 * Every hit is a lead to check by hand, not a confirmed bug.
 */
const path = require('path')
const { execFileSync } = require('child_process')
const root = path.resolve(__dirname, '../..')
const ts = require(path.join(root, 'node_modules/typescript'))
const dir = 'src/data/lib/stats/conditionals/characters'
const git = (...a) => execFileSync('git', a, { cwd: root, maxBuffer: 1 << 26 }).toString()

const [ref, ...only] = process.argv.slice(2)
if (!ref) {
  console.error('usage: node scripts/kit-compare/audit.js <ref> [<Kit> ...]')
  process.exit(2)
}
const names = only.length
  ? only
  : git('ls-tree', '--name-only', ref, dir + '/')
      .split('\n')
      .filter((f) => f.endsWith('.ts'))
      .map((f) => path.basename(f, '.ts'))
const registry = ['conditionals.ts', 'conditionals_base.ts']
  .map((f) => git('show', `${ref}:src/data/lib/stats/conditionals/${f}`))
  .join('\n')
const idOf = (name) => {
  const imported = registry.match(new RegExp(`import (\\w+) from './characters/${name}'`))
  return registry.match(new RegExp(`id: '(\\w+)', conditionals: ${imported?.[1]}\\b`))?.[1]
}

const walk = (node, fn) => {
  fn(node)
  ts.forEachChild(node, (c) => walk(c, fn))
}
const close = (a, b) => Math.abs(a - b) < 1e-9

const findings = []
const report = (check, kit, line, detail) => findings.push({ check, kit, line, detail })
const styles = [] // every talent value, for the style check

for (const name of names) {
  const src = git('show', `${ref}:${dir}/${name}.ts`)
  if (src.includes('defineKit(')) continue
  const sf = ts.createSourceFile(name, src, ts.ScriptTarget.Latest, true)
  const text = (n) => n.getText(sf)
  const lineOf = (n) => sf.getLineAndCharacterOfPosition(n.getStart(sf)).line + 1
  const prop = (o, key) => o.properties.find((p) => p.name && text(p.name) === key)?.initializer

  // talent descriptions
  const talents = {}
  walk(sf, (n) => {
    if (!ts.isObjectLiteralExpression(n)) return
    const content = prop(n, 'content')
    if (!content || !prop(n, 'trace')) return
    const key = n.parent.name ? text(n.parent.name) : '?'
    const list = prop(n, 'value')
    const level = prop(n, 'level')
    const values =
      list && ts.isArrayLiteralExpression(list)
        ? list.elements.filter(ts.isObjectLiteralExpression).map((e) => ({
            base: +text(prop(e, 'base') || e),
            growth: +text(prop(e, 'growth') || e),
            style: prop(e, 'style') && text(prop(e, 'style')).slice(1, -1),
          }))
        : []
    talents[key] = { level: level && text(level), values }
    values.forEach((v) => styles.push({ ...v, kit: name, line: lineOf(n), key }))
    for (const m of text(content).matchAll(/\{\{(\d+)\}\}/g))
      if (+m[1] >= values.length) report('placeholder', name, lineOf(n), `${key} shows {{${m[1]}}} but has ${values.length} value(s)`)
  })

  // numbers in the logic against numbers in the descriptions
  walk(sf, (n) => {
    if (!ts.isCallExpression(n) || text(n.expression) !== 'calcScaling' || n.arguments.length !== 4) return
    const [b, g, level, style] = n.arguments.map(text)
    if (Number.isNaN(+b) || Number.isNaN(+g)) return
    const s = style.slice(1, -1)
    const factor = s === 'flat' ? 1 : 100
    const all = Object.entries(talents).flatMap(([key, t]) => t.values.map((v) => ({ key, level: t.level, ...v })))
    const same = all.filter((v) => close(v.base / factor, +b) && close(v.growth / factor, +g))
    if (same.some((v) => v.level === level && v.style === s)) return
    const call = `calcScaling(${b}, ${g}, ${level}, ${style})`
    const show = (v) => `${v.key} ${v.base}+${v.growth} ${v.style} at ${v.level} level`
    if (same.some((v) => v.level === level)) report('style', name, lineOf(n), `${call}; text has ${show(same[0])}`)
    else if (same.length) report('level', name, lineOf(n), `${call}; text has ${show(same[0])}`)
    else {
      const near = all.filter((v) => v.level === level && (close(v.base / factor, +b) || close(v.growth / factor, +g)))
      report('numbers', name, lineOf(n), `${call}; ${near.length ? 'closest: ' + near.map(show).join(', ') : 'no description value is close'}`)
    }
  })

  // the same buff written twice, for the owner and for allies, with different numbers
  const hook = (key) => {
    let found
    walk(sf, (n) => {
      if (ts.isPropertyAssignment(n) && text(n.name) === key) found = n.initializer
    })
    return found
  }
  const pushes = (fn) => {
    const list = []
    if (!fn) return list
    walk(fn, (n) => {
      if (!ts.isCallExpression(n) || !ts.isPropertyAccessExpression(n.expression) || n.expression.name.text !== 'push') return
      const o = n.arguments[0]
      if (!o || !ts.isObjectLiteralExpression(o) || !prop(o, 'name') || !prop(o, 'value')) return
      const array = text(n.expression.expression)
      list.push({
        stat: array.replace(/^\w+(?:\.SUMMON_STATS)?(?:\[(?:Stats|StatsObjectKeys)\.|\.)?/, '').replace(/\]$/, ''),
        name: text(prop(o, 'name')),
        value: text(prop(o, 'value')).replace(/\ba?[Ff]orm\b/g, 'f').replace(/\s+/g, ' ').replace(/,\s*\)/g, ')'),
        line: lineOf(n),
      })
    })
    return list
  }
  const own = pushes(hook('preCompute'))
  const shared = pushes(hook('preComputeShared'))
  for (const s of shared) {
    const mine = own.filter((o) => o.name === s.name)
    if (!mine.length || mine.some((o) => o.stat === s.stat && o.value === s.value)) continue
    const o = mine.find((o) => o.stat === s.stat) || mine[0]
    report('self-vs-ally', name, s.line, `${s.name}: self ${o.stat} = ${o.value} (line ${o.line}); ally ${s.stat} = ${s.value}`)
  }

  // looking up the wrong character
  const id = idOf(name)
  walk(sf, (n) => {
    const m = ts.isBinaryExpression(n) && text(n).match(/^item\??\.cId === '(\w+)'$/)
    if (m && id && m[1] !== id) report('character-id', name, lineOf(n), `looks up ${m[1]} but is registered as ${id}`)
  })
}

// a curve that almost every other value with the same growth ratio disagrees with
const ratios = {}
for (const v of styles) {
  if (!v.style || !v.base) continue
  const r = (v.growth / v.base).toFixed(4)
  ;(ratios[r] = ratios[r] || []).push(v)
}
for (const [ratio, list] of Object.entries(ratios)) {
  if (list.length < 8) continue
  const count = {}
  list.forEach((v) => (count[v.style] = (count[v.style] || 0) + 1))
  const [usual, n] = Object.entries(count).sort((a, b) => b[1] - a[1])[0]
  if (n / list.length < 0.85) continue
  list
    .filter((v) => v.style !== usual)
    .forEach((v) =>
      report('curve', v.kit, v.line, `${v.key} ${v.base}+${v.growth} is '${v.style}'; ${n} of ${list.length} values with ratio ${ratio} are '${usual}'`),
    )
}

const order = ['character-id', 'level', 'style', 'curve', 'self-vs-ally', 'numbers', 'placeholder']
for (const check of order) {
  const list = findings.filter((f) => f.check === check)
  console.log(`\n== ${check} (${list.length})`)
  list.forEach((f) => console.log(`${f.kit}:${f.line}  ${f.detail}`))
}
