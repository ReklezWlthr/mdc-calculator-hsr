/*
 * Rewrites legacy kits into the defineKit format (see docs/kit-format.md). Run from the repo root:
 *
 *   node scripts/kit-compare/convert.js [--write] <Kit> [<Kit> ...]
 *
 * Without --write it only reports. Then run prettier, tsc and compare.js.
 */
const path = require('path')
const fs = require('fs')
const root = process.cwd()
const ts = require(path.join(root, 'node_modules/typescript'))
const base = 'src/data/lib/stats/conditionals'
const dir = `${base}/characters`
const args = process.argv.slice(2)
const write = args[0] === '--write'
if (write) args.shift()

const ids = {}
for (const f of ['conditionals.ts', 'conditionals_base.ts'])
  for (const m of fs.readFileSync(`${base}/${f}`, 'utf8').matchAll(/id: '([^']+)', conditionals: (\w+)/g)) {
    const imp = fs.readFileSync(`${base}/${f}`, 'utf8').match(new RegExp(`import ${m[2]} from './characters/(\\w+)'`))
    ids[imp ? imp[1] : m[2]] = m[1]
  }
const dbNames = {}
for (const m of fs.readFileSync('src/data/db/characters.ts', 'utf8').matchAll(/id: '([^']+)',\s*name: (['"`])(.*?)\2/g))
  dbNames[m[1]] = m[3]

class Skip extends Error {}
const need = (cond, why) => {
  if (!cond) throw new Skip(why)
}

/** Identifiers read by a node, leaving out property names and names it declares itself. */
function freeNames(node) {
  const used = new Set()
  const declared = new Set()
  const visit = (n) => {
    if (ts.isTypeNode(n)) return
    if ((ts.isParameter(n) || ts.isVariableDeclaration(n) || ts.isBindingElement(n)) && ts.isIdentifier(n.name))
      declared.add(n.name.text)
    if (ts.isIdentifier(n)) {
      const p = n.parent
      const isProperty =
        (ts.isPropertyAccessExpression(p) && p.name === n) ||
        (ts.isPropertyAssignment(p) && p.name === n) ||
        (ts.isBindingElement(p) && p.propertyName === n)
      if (!isProperty) used.add(n.text)
    }
    ts.forEachChild(n, visit)
  }
  visit(node)
  declared.forEach((d) => used.delete(d))
  return used
}

const walk = (node, fn) => {
  fn(node)
  ts.forEachChild(node, (c) => walk(c, fn))
}
const some = (node, test) => {
  let found = false
  walk(node, (n) => (found = found || test(n)))
  return found
}

function convert(name) {
  const file = `${dir}/${name}.ts`
  const src = fs.readFileSync(file, 'utf8')
  need(!src.includes('defineKit('), 'already converted')
  const id = ids[name]
  need(id, 'not registered')
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true)
  const text = (n) => n.getText(sf)
  const full = (n) => n.getFullText(sf).replace(/^\n+/, '')

  const imports = sf.statements.filter(ts.isImportDeclaration)
  const others = sf.statements.filter((s) => !ts.isImportDeclaration(s) && !ts.isExportAssignment(s))
  const componentStatement = others.find(
    (s) =>
      ts.isVariableStatement(s) &&
      s.declarationList.declarations[0].initializer &&
      ts.isArrowFunction(s.declarationList.declarations[0].initializer),
  )
  need(componentStatement && others.length === 1, 'has top level code besides the kit')
  const fn = componentStatement.declarationList.declarations[0].initializer
  const [cName, aName, tName, teamName, exName] = fn.parameters.map((p) => text(p.name))
  need(cName === 'c' && aName === 'a' && teamName === 'team', 'unusual parameter names')

  const ctx = new Set(['c', 'a', 'team', 'index', 'talents'])
  if (exName) {
    need(exName === 'exToggled', 'unusual parameter names')
    ctx.add(exName)
  }
  const imported = new Set()
  imports.forEach((i) => {
    const clause = i.importClause
    if (clause.name) imported.add(clause.name.text)
    const named = clause.namedBindings
    if (named) named.elements.forEach((e) => imported.add(e.name.text))
  })

  const levels = []
  const preamble = []
  const constants = new Set() // preamble names that never change
  let upgrade, talentsNode, contentNode, teammateNode, allyNode, returned
  for (const statement of fn.body.statements) {
    if (ts.isReturnStatement(statement)) {
      returned = statement.expression
      continue
    }
    if (ts.isVariableStatement(statement) && statement.declarationList.declarations.length === 1) {
      const d = statement.declarationList.declarations[0]
      const n = text(d.name)
      const init = d.initializer
      if (n === 'upgrade') {
        upgrade = init
        continue
      }
      if (n === 'talents') {
        talentsNode = init
        continue
      }
      if (n === 'content') {
        contentNode = init
        continue
      }
      if (n === 'teammateContent') {
        teammateNode = init
        continue
      }
      if (n === 'allyContent') {
        allyNode = init
        continue
      }
      if (n === 'index') {
        const read = fn.body.statements.some((s) => s !== statement && freeNames(s).has('index'))
        need(!read || text(init) === `_.findIndex(team, (item) => item?.cId === '${id}')`, 'index does not match the id')
        continue
      }
      const level = init && text(init).match(/^t\.(\w+) \+ upgrade\.(\w+)$/)
      if (level && level[1] === n && level[2] === n) {
        levels.push(n)
        continue
      }
      if (statement.declarationList.flags & ts.NodeFlags.Const) constants.add(n)
    }
    preamble.push(statement)
  }
  need(upgrade && talentsNode && contentNode && returned, 'missing a standard declaration')
  need(![...freeNames(upgrade)].some((n) => n !== 'c'), 'upgrades depend on more than the Eidolon')
  preamble.forEach((s) => {
    const names = freeNames(s)
    need(!names.has('t') && !names.has('upgrade'), 'reads raw talent levels')
  })

  // ---- text file ----
  const talentNames = freeNames(talentsNode)
  const textContext = ['c', 'a', 'exToggled'].filter((n) => talentNames.has(n))
  for (const n of talentNames)
    need(
      levels.includes(n) || textContext.includes(n) || imported.has(n) || ['_', 'Math', 'undefined'].includes(n),
      `talent text reads ${n}`,
    )
  const talentData = {}
  need(ts.isObjectLiteralExpression(talentsNode), 'talents is not a literal')
  for (const p of talentsNode.properties) {
    if (!ts.isPropertyAssignment(p) || !ts.isObjectLiteralExpression(p.initializer)) continue
    const get = (key) => p.initializer.properties.find((q) => q.name && text(q.name) === key)?.initializer
    const list = get('value')
    const level = get('level')
    if (!list || !level || !ts.isArrayLiteralExpression(list)) continue
    talentData[text(p.name)] = {
      level: text(level),
      values: list.elements.map((e) => {
        if (!ts.isObjectLiteralExpression(e)) return {}
        const o = {}
        e.properties.forEach((q) => q.name && q.initializer && (o[text(q.name)] = text(q.initializer)))
        return o
      }),
    }
  }

  const unmatched = []
  const close = (x, y) => Math.abs(x - y) < 1e-9
  /** Rewrites calcScaling(...) to percent() or flat() where one talent value has exactly these numbers. */
  function scaled(source, used) {
    return source.replace(/calcScaling\(\s*([\d.]+),\s*([\d.]+),\s*(\w+),\s*'(\w+)'\s*,?\s*\)/g, (all, b, g, level, style) => {
      for (const [helper, factor] of [['percent', 100], ['flat', 1]]) {
        const hits = []
        for (const [key, data] of Object.entries(talentData))
          if (data.level === level)
            data.values.forEach((v, i) => {
              if (v.style === `'${style}'` && close(+v.base / factor, +b) && close(+v.growth / factor, +g))
                hits.push([key, i])
            })
        const keys = new Set(hits.map((h) => h[0]))
        if (keys.size === 1) {
          used.add(helper)
          const [key, i] = hits[0]
          return `${helper}(talents.${key}${i ? `, ${i}` : ''})`
        }
      }
      unmatched.push(all)
      return all
    })
  }

  // ---- the three hooks ----
  need(ts.isObjectLiteralExpression(returned), 'does not return a literal')
  const member = (key) => returned.properties.find((p) => p.name && text(p.name) === key)
  for (const p of returned.properties)
    need(
      ['upgrade', 'talents', 'content', 'teammateContent', 'allyContent', 'preCompute', 'preComputeShared', 'postCompute'].includes(
        text(p.name),
      ),
      `returns extra member ${text(p.name)}`,
    )
  function hook(key, expected) {
    const f = member(key).initializer
    need(ts.isArrowFunction(f) && ts.isBlock(f.body), `${key} is not a block function`)
    const params = f.parameters.map((p) => text(p.name))
    const statements = [...f.body.statements]
    return { params, statements, expected }
  }
  const self = hook('preCompute')
  const shared = hook('preComputeShared')
  const post = hook('postCompute')

  // drop the clone and the trailing return
  const [input, formName] = self.params
  const cloneAt = self.statements.findIndex((s) => text(s) === `const base = _.cloneDeep(${input})`)
  need(cloneAt === 0, 'preCompute does not start by cloning')
  self.statements.shift()
  const dropReturn = (h, baseName) => {
    const last = h.statements[h.statements.length - 1]
    need(last && ts.isReturnStatement(last) && text(last.expression) === baseName, 'does not end by returning base')
    h.statements.pop()
    h.statements.forEach((s) =>
      walk(s, (n) => {
        if (ts.isReturnStatement(n) && n.expression && text(n.expression) === baseName) {
          let p = n.parent
          while (p && !ts.isArrowFunction(p) && !ts.isFunctionExpression(p)) p = p.parent
          need(!p || p.body === s.parent, 'returns base early')
        }
      }),
    )
  }
  dropReturn(self, 'base')
  // `base.SUMMON_STATS = _.cloneDeep(...)` right after the clone becomes the summon hook
  let summon = ''
  const built = self.statements[0] && text(self.statements[0]).match(/^base\.SUMMON_STATS = _\.cloneDeep\(([\s\S]*)\)$/)
  if (built) {
    summon = `(${input === 'x' ? 'x' : `${input}: StatsObject`}) => (${built[1].replace(/,\s*$/, '')})`
    self.statements.shift()
  }
  self.statements.forEach((s) => need(!freeNames(s).has(input), 'preCompute reads the input stats'))
  dropReturn(shared, shared.params[1])
  dropReturn(post, post.params[0])

  const scope = new Set([...ctx, ...levels, ...constants, ...imported, 'Math', 'undefined', 'Number'])
  const pure = (node, ...extra) => [...freeNames(node)].every((n) => scope.has(n) || extra.includes(n))

  /** Flattens `if (x) { base.S.push({...}) ... }` into entries, or returns null. */
  function entries(statement, target, debuffName, conditions = []) {
    if (ts.isIfStatement(statement)) {
      if (statement.elseStatement) return null
      return entries(statement.thenStatement, target, debuffName, [...conditions, statement.expression])
    }
    if (ts.isBlock(statement)) {
      const found = []
      let debuff
      for (const s of statement.statements) {
        const t = text(s)
        const add = t.match(/^addDebuff\((\w+), (DebuffTypes\.\w+)\)$/)
        if (add && add[1] === debuffName) {
          if (debuff) return null
          debuff = add[2]
          continue
        }
        const inner = entries(s, target, debuffName, conditions)
        if (!inner) return null
        found.push(...inner)
      }
      if (debuff) {
        if (!found.length) return null
        found[0] = { ...found[0], debuff }
      }
      return found
    }
    if (!ts.isExpressionStatement(statement)) return null
    const call = statement.expression
    if (!ts.isCallExpression(call) || call.arguments.length !== 1) return null
    const callee = call.expression
    if (!ts.isPropertyAccessExpression(callee) || callee.name.text !== 'push') return null
    const array = callee.expression
    let stat, key
    if (ts.isElementAccessExpression(array) && text(array.expression) === target) {
      stat = text(array.argumentExpression)
      const m = stat.match(/^(Stats|StatsObjectKeys)\.(\w+)$/)
      if (!m) return null
      key = m[2]
    } else if (ts.isPropertyAccessExpression(array) && text(array.expression) === target) {
      key = array.name.text
      if (/SCALING|^CALLBACK$/.test(key)) return null
      stat = `StatsObjectKeys.${key}`
    } else return null
    const object = call.arguments[0]
    if (!ts.isObjectLiteralExpression(object)) return null
    const props = {}
    for (const p of object.properties) {
      if (!ts.isPropertyAssignment(p)) return null
      props[text(p.name)] = p.initializer
    }
    if (!['name,source,value', 'name,source'].includes(Object.keys(props).sort().join())) return null
    return [{ stat, key, name: props.name, source: props.source, value: props.value, conditions }]
  }

  const sharedForm = shared.params[2]
  const sharedAlly = shared.params[3]
  const sharedTarget = shared.params[1]
  const buffName = id && dbNames[id]
  const sharedSources = new Set()
  shared.statements.forEach((s) =>
    walk(s, (n) => {
      if (ts.isPropertyAssignment(n) && text(n.name) === 'source' && ts.isStringLiteral(n.initializer))
        sharedSources.add(n.initializer.text)
    }),
  )
  const kitName = sharedSources.size === 1 ? [...sharedSources][0] : buffName
  need(kitName, 'no name')

  /** form reference used by an entry: null, the giver's form or the ally's form */
  function formOf(entry, forms) {
    const nodes = [...entry.conditions, entry.name, entry.value].filter(Boolean)
    const used = forms.filter((f) => f && nodes.some((n) => freeNames(n).has(f)))
    if (used.length > 1) return false
    if (!nodes.every((n) => pure(n, ...used))) return false
    return used[0] || null
  }
  const rename = (node, from) => {
    const source = text(node)
    if (!from || from === 'f') return source
    const spans = []
    walk(node, (n) => {
      if (ts.isIdentifier(n) && n.text === from && !(ts.isPropertyAccessExpression(n.parent) && n.parent.name === n))
        spans.push([n.getStart(sf) - node.getStart(sf), n.getWidth(sf)])
    })
    return spans.reverse().reduce((s, [at, len]) => s.slice(0, at) + 'f' + s.slice(at + len), source)
  }
  const shape = (entry, form) => {
    const conditions = entry.conditions.map((n) => rename(n, form))
    return {
      stat: entry.stat,
      key: entry.key,
      name: rename(entry.name, form),
      value: entry.value ? rename(entry.value, form) : '',
      when: conditions.length > 1 ? conditions.map((c) => `(${c})`).join(' && ') : conditions[0] || 'true',
      usesForm: !!form,
      readsTarget: /\bf\.(path|element)\b/.test(conditions.join(' ')),
      debuff: entry.debuff,
    }
  }

  const arrayReads = (statements, target) => {
    const read = new Set()
    statements.forEach((s) =>
      walk(s, (n) => {
        let key
        if (ts.isPropertyAccessExpression(n) && text(n.expression) === target) key = n.name.text
        else if (ts.isElementAccessExpression(n) && text(n.expression) === target)
          key = text(n.argumentExpression).split('.').pop()
        else return
        const p = n.parent
        if (!(ts.isPropertyAccessExpression(p) && p.name.text === 'push')) read.add(key)
      }),
    )
    return read
  }

  /** Splits a hook's statements into hoisted buffs and the rest. */
  function hoist(h, target, forms, debuffName, accept) {
    const taken = []
    const kept = []
    for (const statement of h.statements) {
      const found = entries(statement, target, debuffName)
      const shaped = found?.map((e) => {
        const form = formOf(e, forms)
        if (form === false || !accept(e, form)) return null
        return { ...shape(e, form), form }
      })
      if (shaped && shaped.length && shaped.every(Boolean)) taken.push({ statement, buffs: shaped })
      else kept.push(statement)
    }
    // leave a stat alone if code that stays behind reads it, or if the debuff count is read there
    for (let changed = true; changed; ) {
      changed = false
      const reads = arrayReads(kept, target)
      // does code that stays behind do anything with the debuff counts besides adding to them?
      const countsDebuffs = kept.some(
        (s) => debuffName && new RegExp(`\\b${debuffName}\\b`).test(text(s).replace(new RegExp(`addDebuff\\(\\s*${debuffName}\\b`, 'g'), '')),
      )
      for (let i = taken.length - 1; i >= 0; i--)
        if (taken[i].buffs.some((b) => reads.has(b.key) || (b.debuff && countsDebuffs))) {
          kept.push(taken.splice(i, 1)[0].statement)
          changed = true
        }
    }
    kept.sort((a, b) => a.pos - b.pos)
    return { taken, kept }
  }

  const [, , debuffName] = self.params
  const mine = hoist(self, 'base', [formName], debuffName, (e) => text(e.source) === "'Self'")
  const theirs = hoist(shared, sharedTarget, [sharedForm, sharedAlly], null, (e, form) => {
    if (e.debuff || !ts.isStringLiteral(e.source) || e.source.text !== kitName) return false
    return true
  })

  const selfBuffs = mine.taken.flatMap((t) => t.buffs)
  const keptShared = [...theirs.kept]
  const buffs = selfBuffs.map((b) => ({ ...b, to: 'self' }))
  const same = (x, y) => x.stat === y.stat && x.name === y.name && x.value === y.value && x.when === y.when && x.usesForm === y.usesForm
  for (const group of theirs.taken) {
    const placed = []
    let ok = true
    for (const b of group.buffs) {
      const match = buffs.find((m) => m.to === 'self' && !placed.some((p) => p.match === m) && same(m, b) && !b.readsTarget)
      if (b.form === sharedAlly) {
        // an ally-switched buff also applies to the owner, so it needs the owner's half
        if (!match) ok = false
        else placed.push({ match, to: 'ally' })
      } else if (match) placed.push({ match, to: 'team' })
      else placed.push({ add: { ...b, to: 'others' } })
    }
    if (!ok) {
      keptShared.push(group.statement)
      continue
    }
    placed.forEach((p) => (p.match ? (p.match.to = p.to) : buffs.push(p.add)))
  }
  keptShared.sort((a, b) => a.pos - b.pos)

  // ---- damage rows ----
  const hits = []
  const selfRest = []
  const usesBattle = new Set()
  const assigned = []
  mine.kept.forEach((s) => {
    const e = ts.isExpressionStatement(s) && s.expression
    if (
      e &&
      ts.isBinaryExpression(e) &&
      e.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
      ts.isPropertyAccessExpression(e.left) &&
      text(e.left.expression) === 'base' &&
      /_SCALING$/.test(e.left.name.text) &&
      ts.isArrayLiteralExpression(e.right) &&
      pure(e.right, formName) &&
      !assigned.includes(e.left.name.text) &&
      !selfRest.some((r) => new RegExp(`base\\.${e.left.name.text}\\b`).test(text(r)))
    ) {
      assigned.push(e.left.name.text)
      hits.push({ key: e.left.name.text, node: e.right })
      if (freeNames(e.right).has(formName)) usesBattle.add(formName)
    } else selfRest.push(s)
  })

  // ---- emit ----
  const used = new Set()
  const elements = [...src.matchAll(/element: (Element\.\w+)/g)].map((m) => m[1])
  const element = elements.sort((a, b) => elements.filter((e) => e === b).length - elements.filter((e) => e === a).length)[0]

  function hitRow(node) {
    if (!ts.isObjectLiteralExpression(node)) return text(node)
    const props = {}
    for (const p of node.properties) {
      if (!ts.isPropertyAssignment(p)) return text(node)
      props[text(p.name)] = p.initializer
    }
    const value = props.value
    if (!(props.name && value && props.element && props.property && props.type && props.break)) return text(node)
    if (text(props.element) !== element || !ts.isArrayLiteralExpression(value) || value.elements.length !== 1) return text(node)
    const one = value.elements[0]
    if (!ts.isObjectLiteralExpression(one) || one.properties.length !== 2) return text(node)
    const get = (k) => one.properties.find((p) => p.name && text(p.name) === k)?.initializer
    if (!get('scaling') || !get('multiplier') || text(get('multiplier')) !== 'Stats.ATK') return text(node)
    const extra = Object.keys(props)
      .filter((k) => !['name', 'value', 'element', 'type', 'break'].includes(k))
      .filter((k) => !(k === 'property' && text(props.property) === 'TalentProperty.NORMAL'))
      .map((k) => `${k}: ${text(props[k])}`)
    used.add('hitsFor')
    const tail = extra.length ? `, { ${extra.join(', ')} }` : ''
    return `hit(${text(props.type)}, ${text(props.name)}, ${text(get('scaling'))}, ${text(props.break)}${tail})`
  }

  const hitText = hits.map(
    (h) => `${h.key}: [${h.node.elements.map((e) => scaled(hitRow(e), used)).join(',\n')}${h.node.elements.length ? ',' : ''}],`,
  )
  const hitsProp = !hits.length
    ? 'hits: {},'
    : usesBattle.size
      ? `hits: (${formName}) => ({\n${hitText.join('\n')}\n}),`
      : `hits: {\n${hitText.join('\n')}\n},`

  const buffText = buffs.map((b) => {
    const value = b.value && scaled(b.value, used)
    const when = scaled(b.when, used)
    const whenForm = /\bf\b/.test(when) && b.usesForm
    const valueForm = /\bf\b/.test(value) && b.usesForm
    return [
      '{',
      `stat: ${b.stat},`,
      `name: ${b.name},`,
      value && `value: ${valueForm ? `(f) => ${value}` : value},`,
      `when: ${whenForm ? '(f)' : '()'} => ${when},`,
      b.to !== 'self' ? `to: '${b.to}',` : '',
      b.debuff ? `debuff: ${b.debuff},` : '',
      '},',
    ]
      .filter(Boolean)
      .join('\n')
  })

  const statements = (list) => list.map((s) => scaled(full(s), used)).join('\n')
  const battleNames = (h, from, all) =>
    all
      .map((canonical, i) => [canonical, h.params[from + i]])
      .filter(([, actual]) => actual && h.kept.some((s) => freeNames(s).has(actual)))
      .map(([canonical, actual]) => (canonical === actual ? canonical : `${canonical}: ${actual}`))
  const signature = (list) => {
    while (list.length && list[list.length - 1] === null) list.pop()
    return `(${list.map((p, i) => p ?? `_${i}`).join(', ')})`
  }
  const pattern = (names) => (names.length ? `{ ${names.join(', ')} }` : null)

  const hatches = []
  const leftovers = { self: selfRest.length, shared: keptShared.length, post: post.statements.length }
  if (selfRest.length) {
    const h = { ...self, kept: selfRest }
    const battle = pattern(battleNames(h, 2, ['debuffs', 'weakness', 'broken', 'globalMod']))
    const usesForm = selfRest.some((s) => freeNames(s).has(formName))
    hatches.push(`self: ${signature(['base', usesForm ? formName : null, battle])} => {\n${statements(selfRest)}\n},`)
  }
  if (keptShared.length) {
    const h = { ...shared, kept: keptShared }
    const reads = (n) => (n && keptShared.some((s) => freeNames(s).has(n)) ? n : null)
    const battle = pattern(battleNames(h, 4, ['debuffs', 'weakness', 'broken', 'globalMod']))
    hatches.push(
      `shared: ${signature([sharedTarget, reads(sharedForm), reads(sharedAlly), battle, reads(shared.params[0])])} => {\n${statements(keptShared)}\n},`,
    )
  }
  if (post.statements.length) {
    const [b, f, team, allForm, debuffs, weakness, broken, callbacks, globalMod] = post.params
    const reads = (n) => (n && post.statements.some((s) => freeNames(s).has(n)) ? n : null)
    const battle = pattern(
      [['debuffs', debuffs], ['weakness', weakness], ['broken', broken], ['globalMod', globalMod]]
        .filter(([, actual]) => reads(actual))
        .map(([canonical, actual]) => (canonical === actual ? canonical : `${canonical}: ${actual}`)),
    )
    hatches.push(`post: ${signature([b, reads(f), battle, reads(team), reads(allForm), reads(callbacks)])} => {\n${statements(post.statements)}\n},`)
  }

  // content lists
  const idsIn = (node) => {
    if (!node || !ts.isArrayLiteralExpression(node)) return null
    return node.elements.map((e) => {
      const m = text(e).match(/^findContentById\(content, ('[\w-]+')\)$/)
      return m ? m[1] : text(e)
    })
  }
  const teammate = teammateNode ? idsIn(teammateNode) : []
  const ally = allyNode ? idsIn(allyNode) : []
  need(teammate && ally, 'content lists are not literals')
  const contentIsRead = [...teammate, ...ally].some((e) => /\bcontent\b/.test(e)) || preamble.some((s) => freeNames(s).has('content'))
  const content = scaled(text(contentNode), used)

  const lower = name === name.toUpperCase() ? name.toLowerCase() : name[0].toLowerCase() + name.slice(1)
  const textName = `${lower.replace(/_B$/, 'B')}Text`
  const talentBody = text(talentsNode)

  const bodyParts = [
    ...preamble.map((s) => scaled(full(s), used)),
    contentIsRead ? `const content: IContent[] = ${content}\n` : '',
  ].filter(Boolean)
  const object = [
    contentIsRead ? 'content,' : `content: ${content},`,
    teammate.length ? `teammate: [${teammate.join(', ')}],` : '',
    ally.length ? `ally: [${ally.join(', ')}],` : '',
    summon ? `summon: ${scaled(summon, used)},` : '',
    hitsProp,
    `buffs: [\n${buffText.join('\n')}\n],`,
    ...hatches,
  ]
    .filter(Boolean)
    .join('\n')

  const body = [...bodyParts, object].join('\n')
  const ctxUsed = ['c', 'a', 'level', 'talents', 'team', 'index', 'exToggled'].filter((n) =>
    n === 'level' ? levels.some((l) => new RegExp(`(?<![.\\w'])${l}\\b(?!\\s*:)`).test(body)) : new RegExp(`(?<![.\\w'])${n}\\b(?!\\s*:)`).test(body),
  )
  const usedLevels = levels.filter((l) => new RegExp(`(?<![.\\w'\`])${l}\\b(?!\\s*:)(?=[,)])`).test(body.replace(/'[^']*'|`[^`]*`/g, '')))
  if (!usedLevels.length && ctxUsed.includes('level')) ctxUsed.splice(ctxUsed.indexOf('level'), 1)
  if (usedLevels.length && !ctxUsed.includes('level')) ctxUsed.splice(2, 0, 'level')
  const levelLine = usedLevels.length ? `const { ${usedLevels.join(', ')} } = level\n` : ''
  const head = ctxUsed.length ? `({ ${ctxUsed.join(', ')} })` : '()'
  const logic =
    bodyParts.length || levelLine ? `${head} => {\n${levelLine}${bodyParts.join('\n')}\nreturn {\n${object}\n}\n}` : `${head} => ({\n${object}\n})`

  const definition = `export default defineKit(
  '${id}',
  ${kitName.includes("'") ? JSON.stringify(kitName) : `'${kitName}'`},
  (c) => (${text(upgrade)}),
  ${textName},
  ${logic},
)
`

  const helpers = ['defineKit', ...['flat', 'hitsFor', 'percent'].filter((h) => used.has(h))]
  const header = (code, extra, depth) => {
    const bare = code.replace(/(['"`])(?:\\.|(?!\1)[\s\S])*?\1/g, (m) => (m.startsWith('`') ? m.replace(/[^$\{\}\w.]/g, ' ') : "''"))
    const wanted = (n) => new RegExp(`(?<!(?<!\\.\\.)[.\\w])${n}\\b(?!\\s*:)`).test(bare)
    const lines = []
    for (const i of imports) {
      const clause = i.importClause
      let from = i.moduleSpecifier.text
      if (from.startsWith('.')) from = depth + from
      const def = clause.name && wanted(clause.name.text) ? clause.name.text : null
      let named = clause.namedBindings ? clause.namedBindings.elements.map((e) => text(e)).filter((n) => wanted(n)) : []
      if (!def && !named.length) continue
      lines.push(`import ${[def, named.length ? `{ ${named.join(', ')} }` : null].filter(Boolean).join(', ')} from '${from}'`)
    }
    for (const [n, from] of extra) if (wanted(n) && !lines.some((l) => new RegExp(`\\b${n}\\b`).test(l.split(' from ')[0]))) lines.push(`import { ${n} } from '${from}'`)
    return lines.join('\n')
  }

  const hitLine = used.has('hitsFor') ? `\nconst hit = hitsFor(${element})\n` : ''
  const kitFile = `${header(definition + hitLine, [['StatsObjectKeys', '../../baseConstant']], '')}
import { ${helpers.join(', ')} } from '../kit'
import { ${textName} } from './text/${name}'
${hitLine}
${definition}`

  const levelDecl = levels.filter((l) => talentNames.has(l))
  const textArgs = [levelDecl.length || textContext.length ? (levelDecl.length ? 'level: ITalentLevel' : '_level: ITalentLevel') : '']
  if (textContext.length) {
    const types = { c: 'c: number', a: 'a: { a2: boolean; a4: boolean; a6: boolean }', exToggled: 'exToggled?: boolean' }
    textArgs.push(`{ ${textContext.join(', ')} }: { ${textContext.map((n) => types[n]).join('; ')} }`)
  }
  const textCode = `export const ${textName} = (${textArgs.filter(Boolean).join(', ')}): ITalent => {
${levelDecl.length ? `const { ${levelDecl.join(', ')} } = level\n` : ''}return ${talentBody}
}
`
  const textFile = `${header(
    textCode,
    [
      ['ITalentLevel', '@src/domain/constant'],
      ['ITalent', '@src/domain/conditional'],
    ],
    '../',
  )}

${textCode}`

  return {
    kitFile,
    textFile,
    report: {
      name,
      lines: src.split('\n').length,
      buffs: buffs.length,
      hits: hits.length,
      left: leftovers,
      unmatched: [...new Set(unmatched)],
    },
  }
}

const reports = []
for (const name of args) {
  try {
    const { kitFile, textFile, report } = convert(name)
    reports.push(report)
    if (write) {
      fs.writeFileSync(`${dir}/${name}.ts`, kitFile)
      fs.writeFileSync(`${dir}/text/${name}.ts`, textFile)
    }
  } catch (e) {
    if (!(e instanceof Skip)) throw new Error(`${name}: ${e.stack}`)
    reports.push({ name, skipped: e.message })
  }
}
fs.writeFileSync(path.join(require('os').tmpdir(), 'kit-convert-report.json'), JSON.stringify(reports, null, 1))
const done = reports.filter((r) => !r.skipped)
console.log(`converted ${done.length}, skipped ${reports.length - done.length}`)
for (const r of reports.filter((r) => r.skipped)) console.log('  skip', r.name, '-', r.skipped)
