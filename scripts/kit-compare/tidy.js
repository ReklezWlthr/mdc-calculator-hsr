/*
 * Merges buff entries that the converter passes left split. Run from the repo root:
 *
 *   node scripts/kit-compare/tidy.js <Kit> [<Kit> ...]
 *
 * - the same buff written for `self` and for `others` becomes one `team` buff
 * - a debuff-only entry folds into a buff with the same condition that the owner receives
 */
const path = require('path')
const fs = require('fs')
const ts = require(path.join(process.cwd(), 'node_modules/typescript'))
const dir = 'src/data/lib/stats/conditionals/characters'

for (const name of process.argv.slice(2)) {
  const file = `${dir}/${name}.ts`
  const src = fs.readFileSync(file, 'utf8')
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true)
  let array
  const walk = (n) => {
    if (ts.isPropertyAssignment(n) && n.name.getText(sf) === 'buffs' && ts.isArrayLiteralExpression(n.initializer))
      array = n.initializer
    ts.forEachChild(n, walk)
  }
  walk(sf)
  if (!array) continue
  const buffs = array.elements.map((node) => {
    const props = {}
    if (ts.isObjectLiteralExpression(node))
      node.properties.forEach((p) => p.initializer && (props[p.name.getText(sf)] = p.initializer.getText(sf)))
    return { node, props }
  })
  const same = (a, b) => {
    const keys = (x) => Object.keys(x).filter((k) => k !== 'to' && k !== 'debuff')
    return keys(a).join() === keys(b).join() && keys(a).every((k) => a[k] === b[k])
  }
  const removed = new Set()
  const changed = new Map()
  const set = (b, key, value) => {
    b.props[key] = value
    changed.set(b, b.props)
  }
  for (const own of buffs) {
    if (!own.props.stat || own.props.to || removed.has(own)) continue
    const other = buffs.find((b) => b.props.to === "'others'" && !removed.has(b) && same(own.props, b.props))
    if (!other || own.props.at !== other.props.at) continue
    removed.add(other)
    set(own, 'to', "'team'")
  }
  for (const only of buffs) {
    if (!only.props.debuff || only.props.stat || only.props.flag || only.props.implant || only.props.add || only.props.to)
      continue
    const host = buffs.find(
      (b) =>
        b !== only &&
        !removed.has(b) &&
        !b.props.debuff &&
        !b.props.at &&
        (!b.props.to || b.props.to === "'team'" || b.props.to === "'ally'") &&
        b.props.when === only.props.when,
    )
    if (!host) continue
    removed.add(only)
    set(host, 'debuff', only.props.debuff)
  }
  if (!removed.size) continue
  const print = (props) => `{ ${Object.entries(props).map(([k, v]) => `${k}: ${v}`).join(', ')} }`
  const text = buffs
    .filter((b) => !removed.has(b))
    .map((b) => (changed.has(b) ? print(changed.get(b)) : b.node.getFullText(sf).trim()))
  fs.writeFileSync(file, src.slice(0, array.getStart(sf)) + `[${text.join(',\n')}]` + src.slice(array.end))
  console.log(`${name}: merged ${removed.size}`)
}
