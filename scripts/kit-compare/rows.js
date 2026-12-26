/*
 * Rewrites literal damage rows in converted kits as hit(), heal() and shield(). Run from the repo root:
 *
 *   node scripts/kit-compare/rows.js <Kit> [<Kit> ...]
 */
const path = require('path')
const fs = require('fs')
const ts = require(path.join(process.cwd(), 'node_modules/typescript'))
const dir = 'src/data/lib/stats/conditionals/characters'

const counts = (list) => {
  const n = new Map()
  list.forEach((x) => n.set(x, (n.get(x) || 0) + 1))
  return [...n].sort((a, b) => b[1] - a[1])[0]?.[0]
}

for (const name of process.argv.slice(2)) {
  const file = `${dir}/${name}.ts`
  let src = fs.readFileSync(file, 'utf8')
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true)
  const text = (n) => n.getText(sf)

  const props = (node) => {
    const out = {}
    for (const p of node.properties) {
      if (ts.isPropertyAssignment(p)) out[text(p.name)] = p.initializer
      else if (ts.isShorthandPropertyAssignment(p)) out[text(p.name)] = p.name
      else return null // spreads stay as they are
    }
    return out
  }
  const rows = []
  const find = (node) => {
    if (ts.isObjectLiteralExpression(node)) {
      const p = props(node)
      if (p && p.name && p.value && p.element && p.property && p.type) {
        rows.push({ node, p })
        return
      }
    }
    ts.forEachChild(node, find)
  }
  find(sf)
  if (!rows.length) continue

  const part = (value) => {
    if (!ts.isArrayLiteralExpression(value) || value.elements.length !== 1) return null
    const one = value.elements[0]
    if (!ts.isObjectLiteralExpression(one) || one.properties.length !== 2) return null
    const p = props(one)
    return p?.scaling && p.multiplier ? p : null
  }
  const support = (p) => {
    const kind = text(p.property).match(/^TalentProperty\.(HEAL|SHIELD)$/)?.[1]
    return kind && text(p.element) === text(p.property) && text(p.type) === 'TalentType.NONE' ? kind.toLowerCase() : null
  }
  const hits = rows.filter((r) => !support(r.p))
  const declared = src.match(/const hit = hitsFor\((Element\.\w+)(?:, (Stats\.\w+))?\)/)
  const element = declared?.[1] || counts(hits.map((r) => text(r.p.element)).filter((e) => /^Element\./.test(e)))
  const stat =
    declared?.[2] || (declared ? 'Stats.ATK' : counts(hits.map((r) => part(r.p.value)).filter(Boolean).map((q) => text(q.multiplier))))

  const used = new Set()
  const edits = []
  const rest = (p, skip) =>
    Object.keys(p)
      .filter((k) => !skip.includes(k))
      .map((k) => (text(p[k]) === k ? k : `${k}: ${text(p[k])}`))
  const call = (fn, args) => `${fn}(${args.join(', ')})`

  for (const { node, p } of rows) {
    const kind = support(p)
    if (kind) {
      const extra = rest(p, ['name', 'value', 'element', 'property', 'type'])
      used.add(kind)
      edits.push([node, call(kind, [text(p.name), text(p.value), ...(extra.length ? [`{ ${extra.join(', ')} }`] : [])])])
      continue
    }
    if (!element) continue
    const one = part(p.value)
    const scaling = one && text(one.multiplier) === (stat || 'Stats.ATK') ? text(one.scaling) : text(p.value)
    const skip = ['name', 'value', 'type', 'break']
    if (text(p.element) === element) skip.push('element')
    if (text(p.property) === 'TalentProperty.NORMAL') skip.push('property')
    const extra = rest(p, skip)
    const toughness = p.break ? text(p.break) : '0'
    // a written zero would be dropped by the helper, so keep it explicit
    if (p.break && toughness === '0') extra.push('break: 0')
    const args = [text(p.type), text(p.name), scaling]
    if (toughness !== '0' || extra.length) args.push(toughness)
    if (extra.length) args.push(`{ ${extra.join(', ')} }`)
    used.add('hit')
    edits.push([node, call('hit', args)])
  }
  if (!edits.length) continue

  edits.sort((a, b) => b[0].getStart(sf) - a[0].getStart(sf))
  for (const [node, value] of edits) src = src.slice(0, node.getStart(sf)) + value + src.slice(node.end)

  const helpers = [...used].map((u) => (u === 'hit' ? 'hitsFor' : u))
  src = src.replace(/import \{([^}]*)\} from '\.\.\/kit'/, (_, list) => {
    const names = new Set(list.split(',').map((x) => x.trim()).filter(Boolean))
    helpers.forEach((h) => names.add(h))
    return `import { ${[...names].join(', ')} } from '../kit'`
  })
  if (used.has('hit') && !declared) {
    const args = stat && stat !== 'Stats.ATK' ? `${element}, ${stat}` : element
    src = src.replace('export default defineKit(', `const hit = hitsFor(${args})\n\nexport default defineKit(`)
  }
  fs.writeFileSync(file, src)
}
