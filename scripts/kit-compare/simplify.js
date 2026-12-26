/*
 * Second pass over converted kits: moves what it safely can out of `self`, `shared` and `post`
 * and into `buffs` and `hits`. Run from the repo root, then prettier, tsc and compare.js:
 *
 *   node scripts/kit-compare/simplify.js <Kit> [<Kit> ...]
 */
const path = require('path')
const fs = require('fs')
const ts = require(path.join(process.cwd(), 'node_modules/typescript'))
const dir = 'src/data/lib/stats/conditionals/characters'

const walk = (node, fn) => {
  fn(node)
  ts.forEachChild(node, (c) => walk(c, fn))
}

// recipient fields that are fixed before any kit runs
const META = ['ID', 'PATH', 'ELEMENT', 'SUMMON_ID', 'MAX_ENERGY']
const BATTLE = ['broken', 'weakness', 'globalMod']

function simplify(name) {
  const file = `${dir}/${name}.ts`
  let src = fs.readFileSync(file, 'utf8')
  const sf = ts.createSourceFile(file, src, ts.ScriptTarget.Latest, true)
  const text = (n) => n.getText(sf)
  let call
  walk(sf, (n) => ts.isCallExpression(n) && text(n.expression) === 'defineKit' && (call = n))
  if (!call) return `${name}: not converted`
  const kitName = call.arguments[1].text
  const logic = call.arguments[4]
  let body = logic.body
  while (ts.isParenthesizedExpression(body)) body = body.expression
  const returned = ts.isBlock(body) ? body.statements.find(ts.isReturnStatement).expression : body
  const prop = (key) => returned.properties.find((p) => p.name && text(p.name) === key)

  // names whose value is the same wherever they are read
  const stable = new Set(['_', 'Math', 'Number', 'Array', 'Object', 'Boolean', 'String', 'undefined', 'true', 'false'])
  sf.statements.filter(ts.isImportDeclaration).forEach((i) => {
    const clause = i.importClause
    if (clause.name) stable.add(clause.name.text)
    clause.namedBindings?.elements?.forEach((e) => stable.add(e.name.text))
  })
  logic.parameters[0] && walk(logic.parameters[0], (n) => ts.isBindingElement(n) && stable.add(text(n.name)))
  if (ts.isBlock(body))
    body.statements.filter(ts.isVariableStatement).forEach((s) =>
      s.declarationList.flags & ts.NodeFlags.Const
        ? s.declarationList.declarations.forEach((d) => walk(d.name, (n) => ts.isIdentifier(n) && stable.add(n.text)))
        : null,
    )

  const free = (node) => {
    const used = new Set()
    const declared = new Set()
    walk(node, (n) => {
      if (ts.isTypeNode(n)) return
      if ((ts.isParameter(n) || ts.isVariableDeclaration(n) || ts.isBindingElement(n)) && ts.isIdentifier(n.name))
        declared.add(n.name.text)
      if (!ts.isIdentifier(n)) return
      const p = n.parent
      if ((ts.isPropertyAccessExpression(p) || ts.isPropertyAssignment(p)) && p.name === n) return
      let inType = false
      for (let q = p; q && !inType; q = q.parent) inType = ts.isTypeNode(q)
      if (!inType) used.add(n.text)
    })
    declared.forEach((d) => used.delete(d))
    return [...used]
  }

  /** The hook's parameters, by the names used inside it. */
  function hook(key) {
    const p = prop(key)
    if (!p) return null
    const fn = p.initializer
    const params = fn.parameters
    const battleAt = { self: 2, shared: 3, post: 2 }[key]
    const battle = {}
    if (params[battleAt] && ts.isObjectBindingPattern(params[battleAt].name))
      params[battleAt].name.elements.forEach((e) => (battle[text(e.name)] = text(e.propertyName || e.name)))
    const at = (i) => (params[i] && ts.isIdentifier(params[i].name) ? text(params[i].name) : null)
    return {
      key,
      node: p,
      base: at(0),
      form: at(1),
      aForm: key === 'shared' ? at(2) : null,
      battle,
      statements: [...fn.body.statements],
    }
  }

  /** Reads of the target in a value or condition must be settled by the time buffs run. */
  function readsAreSafe(node, h) {
    if (h.key === 'post') return true
    let safe = true
    walk(node, (n) => {
      if (!ts.isIdentifier(n) || n.text !== h.base) return
      const p = n.parent
      if (ts.isPropertyAssignment(p) && p.name === n) return
      if (!(ts.isPropertyAccessExpression(p) && p.expression === n && META.includes(p.name.text))) safe = false
    })
    return safe
  }

  const allowed = (node, h) =>
    free(node).every(
      (n) =>
        stable.has(n) ||
        n === h.base ||
        n === h.form ||
        n === h.aForm ||
        BATTLE.includes(h.battle[n]) ||
        (h.key === 'post' && h.battle[n] === 'debuffs'),
    ) && readsAreSafe(node, h)

  /** Flattens a statement into effects, or returns null if any part is something else. */
  function effects(statement, h, conditions = []) {
    if (ts.isIfStatement(statement)) {
      if (statement.elseStatement) return null
      return effects(statement.thenStatement, h, [...conditions, statement.expression])
    }
    if (ts.isBlock(statement)) {
      const found = []
      let debuff
      for (const s of statement.statements) {
        const add = text(s).match(/^addDebuff\((\w+), (DebuffTypes\.\w+)\)$/)
        if (add && h.battle[add[1]] === 'debuffs') {
          if (debuff) return null
          debuff = add[2]
          continue
        }
        const inner = effects(s, h, conditions)
        if (!inner) return null
        found.push(...inner)
      }
      if (debuff) {
        if (h.key !== 'self') return null
        if (found.length) found[0] = { ...found[0], debuff }
        else found.push({ kind: 'debuff', debuff, conditions, nodes: [] })
      }
      return found
    }
    if (!ts.isExpressionStatement(statement)) return null
    const e = statement.expression
    const add = text(statement).match(/^addDebuff\((\w+), (DebuffTypes\.\w+)\)$/)
    if (add && h.battle[add[1]] === 'debuffs')
      return h.key === 'self' ? [{ kind: 'debuff', debuff: add[2], conditions, nodes: [] }] : null

    if (ts.isBinaryExpression(e) && ts.isPropertyAccessExpression(e.left) && text(e.left.expression) === h.base) {
      const field = e.left.name.text
      if (/SCALING/.test(field)) return null
      if (e.operatorToken.kind === ts.SyntaxKind.EqualsToken)
        return [{ kind: 'flag', field, value: e.right, conditions, nodes: [e.right] }]
      if (e.operatorToken.kind === ts.SyntaxKind.PlusEqualsToken)
        return [{ kind: 'add', field, value: e.right, conditions, nodes: [e.right] }]
      return null
    }
    if (!ts.isCallExpression(e) || !ts.isPropertyAccessExpression(e.expression) || e.expression.name.text !== 'push')
      return null
    const array = e.expression.expression
    if (ts.isIdentifier(array) && h.battle[array.text] === 'weakness') {
      if (e.arguments.length !== 1 || h.key === 'post' || ts.isSpreadElement(e.arguments[0])) return null
      return [{ kind: 'implant', value: e.arguments[0], conditions, nodes: [e.arguments[0]] }]
    }
    let stat, field
    if (ts.isElementAccessExpression(array) && text(array.expression) === h.base) {
      stat = text(array.argumentExpression)
      field = stat.match(/^(?:Stats|StatsObjectKeys)\.(\w+)$/)?.[1]
    } else if (ts.isPropertyAccessExpression(array) && text(array.expression) === h.base) {
      field = array.name.text
      stat = `StatsObjectKeys.${field}`
    }
    if (!field || /SCALING|CALLBACK/.test(field)) return null
    const object = e.arguments[0]
    if (e.arguments.length !== 1 || !ts.isObjectLiteralExpression(object)) return null
    const props = {}
    for (const p of object.properties) {
      if (!ts.isPropertyAssignment(p)) return null
      props[text(p.name)] = p.initializer
    }
    const keys = Object.keys(props).filter((k) => k !== 'value')
    const extra = Object.keys(props).filter((k) => !['name', 'source', 'value', 'base', 'multiplier', 'flat'].includes(k))
    if (keys.indexOf('name') < 0 || keys.indexOf('source') < 0 || extra.length) return null
    const source = props.source
    const expected = h.key === 'shared' ? kitName : 'Self'
    if (!ts.isStringLiteral(source) || source.text !== expected) return null
    const breakdown = ['base', 'multiplier', 'flat'].filter((k) => props[k])
    return [
      {
        kind: 'stat',
        stat,
        field,
        name: props.name,
        value: props.value,
        breakdown: breakdown.map((k) => [k, props[k]]),
        conditions,
        nodes: [props.name, props.value, ...breakdown.map((k) => props[k])].filter(Boolean),
      },
    ]
  }

  /** Rewrites an expression to the buff callback's names: f, x and the battle fields. */
  function rename(node, h, form) {
    const spans = []
    walk(node, (n) => {
      if (!ts.isIdentifier(n)) return
      const p = n.parent
      if ((ts.isPropertyAccessExpression(p) || ts.isPropertyAssignment(p)) && p.name === n) return
      const to = n.text === form ? 'f' : n.text === h.base ? 'x' : BATTLE.includes(h.battle[n.text]) || h.battle[n.text] === 'debuffs' ? h.battle[n.text] : null
      if (to && to !== n.text) spans.push([n.getStart(sf) - node.getStart(sf), n.getWidth(sf), to])
    })
    return spans.reverse().reduce((s, [at, len, to]) => s.slice(0, at) + to + s.slice(at + len), text(node))
  }

  function shape(effect, h) {
    const nodes = [...effect.conditions, ...effect.nodes]
    if (!nodes.every((n) => allowed(n, h))) return null
    const names = nodes.flatMap(free)
    const form = names.includes(h.aForm) ? h.aForm : names.includes(h.form) ? h.form : null
    if (h.aForm && names.includes(h.aForm) && names.includes(h.form)) return null
    const r = (n) => rename(n, h, form)
    const conditions = effect.conditions.map(r)
    return {
      ...effect,
      form,
      name: effect.name && r(effect.name),
      value: effect.value && r(effect.value),
      breakdown: effect.breakdown?.map(([k, v]) => [k, r(v)]),
      when: conditions.length > 1 ? conditions.map((c) => `(${c})`).join(' && ') : conditions[0] || 'true',
    }
  }

  // ---- existing buffs ----
  const buffsProp = prop('buffs')
  const oldBuffs = [...buffsProp.initializer.elements]
  const hooks = ['self', 'shared', 'post'].map(hook).filter(Boolean)
  // whatever follows a `return` only runs when the guard lets it, so it has to stay
  const returns = (s) => {
    let found = false
    walk(s, (n) => (found = found || ts.isReturnStatement(n)))
    return found
  }
  for (const h of hooks) {
    const at = h.statements.findIndex(returns)
    h.guard = at < 0 ? Infinity : h.statements[at].pos
  }
  const results = {}
  for (const h of hooks) {
    const taken = []
    const kept = []
    for (const statement of h.statements) {
      const found = statement.pos < h.guard ? effects(statement, h) : null
      const shaped = found?.map((e) => shape(e, h))
      if (shaped?.length && shaped.every(Boolean)) taken.push({ statement, buffs: shaped })
      else kept.push(statement)
    }
    // leave things alone when code that stays behind reads or writes them
    for (let changed = true; changed; ) {
      changed = false
      const rest = kept.map(text).join('\n')
      const uses = (n) => n && new RegExp(`(?<![.\\w'])${n}\\b`).test(rest)
      const battleName = (field) => Object.keys(h.battle).find((n) => h.battle[n] === field)
      for (let i = taken.length - 1; i >= 0; i--) {
        const clash = taken[i].buffs.some(
          (b) =>
            (b.field && new RegExp(`\\b${h.base}(\\.${b.field}\\b(?!\\.push)|\\[\\w+\\.${b.field}\\](?!\\.push))`).test(rest)) ||
            ((b.debuff || /countDebuff|countDot|debuffs/.test(b.when)) && h.key !== 'post' && uses(battleName('debuffs'))) ||
            ((b.kind === 'implant' || /\bweakness\b/.test(b.when + b.value)) && uses(battleName('weakness'))),
        )
        if (clash) {
          kept.push(taken.splice(i, 1)[0].statement)
          changed = true
        }
      }
    }
    kept.sort((a, b) => a.pos - b.pos)
    results[h.key] = { h, taken, kept }
  }

  // ---- damage rows ----
  const hitsProp = prop('hits')
  let hitsFn = hitsProp.initializer
  let hitsObject = hitsFn
  let hitsBody = []
  if (ts.isArrowFunction(hitsFn)) {
    hitsObject = hitsFn.body
    if (ts.isBlock(hitsObject)) {
      hitsBody = hitsObject.statements.filter((x) => !ts.isReturnStatement(x)).map((x) => x.getFullText(sf).trim())
      hitsObject = hitsObject.statements.find(ts.isReturnStatement).expression
    }
    while (ts.isParenthesizedExpression(hitsObject)) hitsObject = hitsObject.expression
  }
  const rows = {}
  const consts = []
  let hitsNeedForm = false
  const hitsBattle = new Set()
  const rowEffects = []
  if (results.self && ts.isObjectLiteralExpression(hitsObject)) {
    const h = results.self.h
    const touched = new Set()
    const taken = new Set()

    /** Splits a statement into rows, constants and effects, or returns null. */
    function split(statement, conditions) {
      if (ts.isIfStatement(statement)) {
        if (statement.elseStatement) return null
        return split(statement.thenStatement, [...conditions, statement.expression])
      }
      if (ts.isBlock(statement)) {
        const out = { rows: [], consts: [], effects: [] }
        let debuff
        for (const x of statement.statements) {
          const add = text(x).match(/^addDebuff\((\w+), (DebuffTypes\.\w+)\)$/)
          if (add && h.battle[add[1]] === 'debuffs') {
            if (debuff) return null
            debuff = { kind: 'debuff', debuff: add[2], conditions, nodes: [] }
            continue
          }
          const inner = split(x, conditions)
          if (!inner) return null
          out.rows.push(...inner.rows)
          out.consts.push(...inner.consts)
          out.effects.push(...inner.effects)
        }
        if (debuff) out.effects.push(debuff)
        return out
      }
      if (ts.isVariableStatement(statement) && statement.declarationList.flags & ts.NodeFlags.Const)
        return { rows: [], consts: [statement], effects: [] }
      const e = ts.isExpressionStatement(statement) && statement.expression
      if (
        e &&
        ts.isBinaryExpression(e) &&
        e.operatorToken.kind === ts.SyntaxKind.EqualsToken &&
        ts.isPropertyAccessExpression(e.left) &&
        text(e.left.expression) === h.base &&
        /_SCALING$/.test(e.left.name.text)
      ) {
        // an assignment can only become the list itself, when nothing else fills it
        const key = e.left.name.text
        const present = hitsObject.properties.some((q) => text(q.name) === key)
        if (conditions.length || present || rows[key]) return null
        return { rows: [{ key, assign: e.right, args: [e.right], conditions }], consts: [], effects: [] }
      }
      if (e && ts.isCallExpression(e) && ts.isPropertyAccessExpression(e.expression)) {
        const array = e.expression.expression
        if (
          e.expression.name.text === 'push' &&
          ts.isPropertyAccessExpression(array) &&
          text(array.expression) === h.base &&
          /_SCALING$/.test(array.name.text)
        )
          return { rows: [{ key: array.name.text, args: [...e.arguments], conditions }], consts: [], effects: [] }
      }
      const found = effects(statement, h, conditions)
      return found && { rows: [], consts: [], effects: found }
    }

    // constants declared at the top of the hook can move along with the rows that use them
    const topConsts = new Map()
    results.self.kept.forEach((x) => {
      if (x.pos < h.guard && ts.isVariableStatement(x) && x.declarationList.flags & ts.NodeFlags.Const)
        x.declarationList.declarations.forEach((v) => ts.isIdentifier(v.name) && topConsts.set(v.name.text, x))
    })
    const needed = new Set()
    const movable = (name, seen = new Set()) =>
      topConsts.has(name) &&
      !seen.has(name) &&
      free(topConsts.get(name)).every(
        (f) => stable.has(f) || f === h.form || BATTLE.includes(h.battle[f]) || movable(f, new Set([...seen, name])),
      ) &&
      readsAreSafe(topConsts.get(name), h)
    const need = (name) => {
      if (!topConsts.has(name) || needed.has(topConsts.get(name))) return
      needed.add(topConsts.get(name))
      free(topConsts.get(name)).forEach(need)
    }

    results.self.kept = results.self.kept.filter((statement) => {
      const block = () => (text(statement).match(/\w+_SCALING/g) || []).forEach((k) => touched.add(k))
      const found = statement.pos < h.guard ? split(statement, []) : null
      if (!found || !found.rows.length) {
        // later pushes to the same list have to stay too, or the rows would swap places
        block()
        return true
      }
      const local = new Set(found.consts.flatMap((c) => c.declarationList.declarations.map((x) => text(x.name))))
      const ownNames = new Set([...stable, ...local])
      const pure = (n) =>
        free(n).every((f) => ownNames.has(f) || f === h.form || BATTLE.includes(h.battle[f]) || movable(f)) &&
        readsAreSafe(n, h)
      const conditions = found.rows.flatMap((r) => r.conditions)
      const nodes = [...conditions, ...found.rows.flatMap((r) => r.args), ...found.consts]
      const shaped = found.effects.map((x) => shape(x, h))
      const ok =
        found.rows.every((r) => !touched.has(r.key)) &&
        nodes.every(pure) &&
        shaped.every(Boolean) &&
        [...local].every((n) => !taken.has(n) && !stable.has(n))
      if (!ok) {
        block()
        return true
      }
      const used = nodes.flatMap(free)
      used.forEach(need)
      if (used.includes(h.form)) hitsNeedForm = true
      used.forEach((n) => BATTLE.includes(h.battle[n]) && hitsBattle.add(n === h.battle[n] ? n : `${h.battle[n]}: ${n}`))
      local.forEach((n) => taken.add(n))
      consts.push(...found.consts.map(text))
      for (const r of found.rows) {
        const items = r.assign ? `...(${text(r.assign)})` : r.args.map(text).join(', ')
        const when = r.conditions.map(text).join(' && ')
        ;(rows[r.key] = rows[r.key] || []).push(when ? `...(${when} ? [${items}] : [])` : items)
      }
      rowEffects.push(...shaped)
      return false
    })

    const moved = [...needed].sort((a, b) => a.pos - b.pos)
    moved.forEach((x) =>
      free(x).forEach((f) => {
        if (f === h.form) hitsNeedForm = true
        if (BATTLE.includes(h.battle[f])) hitsBattle.add(f === h.battle[f] ? f : `${h.battle[f]}: ${f}`)
      }),
    )
    consts.unshift(...moved.map(text))
    // drop them from the hook unless something left there still reads them
    const stillRead = (x) =>
      results.self.kept.some(
        (k) => k !== x && free(k).some((f) => x.declarationList.declarations.some((v) => text(v.name) === f)),
      )
    for (let i = moved.length - 1; i >= 0; i--)
      if (!stillRead(moved[i])) results.self.kept = results.self.kept.filter((k) => k !== moved[i])
  }

  // ---- merge shared into self ----
  const added = []
  const selfEffects = [...(results.self?.taken.flatMap((t) => t.buffs) || []), ...rowEffects]
  selfEffects.forEach((b) => added.push({ ...b, to: 'self' }))
  results.post?.taken.flatMap((t) => t.buffs).forEach((b) => added.push({ ...b, to: 'self', at: 'post' }))
  const same = (x, y) =>
    x.kind === y.kind && x.kind !== 'debuff' && x.stat === y.stat && x.field === y.field && x.name === y.name &&
    x.value === y.value && x.when === y.when && !!x.form === !!y.form
  if (results.shared) {
    const stay = []
    for (const group of results.shared.taken) {
      const placed = group.buffs.map((b) => {
        const match = added.find((m) => m.to === 'self' && !m.at && !m.debuff && same(m, b))
        if (b.form && b.form === results.shared.h.aForm) return match ? { match, to: 'ally' } : null
        return match ? { match, to: 'team' } : b.kind === 'debuff' ? null : { add: { ...b, to: 'others' } }
      })
      if (placed.every(Boolean)) placed.forEach((p) => (p.match ? (p.match.to = p.to) : added.push(p.add)))
      else stay.push(group.statement)
    }
    results.shared.kept = [...results.shared.kept, ...stay].sort((a, b) => a.pos - b.pos)
  }

  if (!added.length && !Object.keys(rows).length) return null

  // ---- emit ----
  const print = (b) => {
    const battle = (code) => BATTLE.concat('debuffs').filter((n) => new RegExp(`(?<![.\\w'])${n}\\b`).test(code))
    const fn = (code) => {
      const fields = battle(code)
      const params = [
        /(?<![.\w'])f\b/.test(code) ? 'f' : '_f',
        /(?<![.\w'])x\b/.test(code) ? 'x' : '_x',
        fields.length ? `{ ${fields.join(', ')} }` : null,
      ]
      while (params.length && (params[params.length - 1] === null || params[params.length - 1][0] === '_')) params.pop()
      return `(${params.join(', ')})`
    }
    const dynamic = (code) => fn(code) !== '()'
    const lines = []
    if (b.kind === 'stat') {
      lines.push(`stat: ${b.stat}`, `name: ${b.name}`)
      if (b.value) {
        const value = b.breakdown.length
          ? `{ value: ${b.value}, ${b.breakdown.map(([k, v]) => `${k}: ${v}`).join(', ')} }`
          : b.value
        lines.push(`value: ${dynamic(value) ? `${fn(value)} => ${b.breakdown.length ? `(${value})` : value}` : value}`)
      }
    }
    if (b.kind === 'flag') {
      lines.push(`flag: StatsObjectKeys.${b.field}`)
      if (b.value !== 'true') lines.push(`set: ${dynamic(b.value) ? `${fn(b.value)} => ${b.value}` : b.value}`)
    }
    if (b.kind === 'add') lines.push(`add: StatsObjectKeys.${b.field}`, `amount: ${b.value}`)
    if (b.kind === 'implant') lines.push(`implant: ${dynamic(b.value) ? `${fn(b.value)} => ${b.value}` : b.value}`)
    lines.push(`when: ${fn(b.when)} => ${b.when}`)
    if (b.to !== 'self') lines.push(`to: '${b.to}'`)
    if (b.at) lines.push(`at: '${b.at}'`)
    if (b.debuff) lines.push(`debuff: ${b.debuff}`)
    return `{ ${lines.join(', ')} }`
  }

  const edits = []
  const replace = (node, value) => edits.push([node.getStart(sf), node.end, value])
  const existing = oldBuffs.map((n) => {
    const moved = added.find((a) => a.existing === n)
    return moved ? print(moved) : n.getFullText(sf).trim()
  })
  replace(buffsProp.initializer, `[${[...existing, ...added.map(print)].join(',\n')}]`)

  if (Object.keys(rows).length) {
    const keys = new Set()
    const entries = hitsObject.properties.map((p) => {
      const key = text(p.name)
      keys.add(key)
      if (!rows[key]) return p.getFullText(sf).trim()
      const items = ts.isArrayLiteralExpression(p.initializer)
        ? p.initializer.elements.map(text)
        : [`...(${text(p.initializer)})`]
      return `${key}: [${[...items, ...rows[key]].join(',\n')}]`
    })
    Object.keys(rows)
      .filter((k) => !keys.has(k))
      .forEach((k) => {
        const whole = rows[k].length === 1 && rows[k][0].startsWith('...(') && rows[k][0].endsWith(')')
        entries.push(whole ? `${k}: ${rows[k][0].slice(4, -1)}` : `${k}: [${rows[k].join(',\n')}]`)
      })
    const object = `{${entries.join(',\n')}}`
    const h = results.self.h
    const had = ts.isArrowFunction(hitsFn) ? hitsFn.parameters.map((p) => text(p)) : []
    const all = [...hitsBody, ...consts]
    const bodyText = all.length ? `{\n${all.join('\n')}\nreturn ${object}\n}` : `(${object})`
    if (!had.length && !hitsNeedForm && !hitsBattle.size && !all.length) replace(hitsFn, object)
    else {
      const formParam = had[0] && had[0][0] !== '_' ? had[0] : hitsNeedForm ? h.form : null
      const battleNames = new Set([...(had[1] ? had[1].replace(/[{}\s]/g, '').split(',') : []), ...hitsBattle])
      const params = [formParam || (battleNames.size ? '_f' : null), battleNames.size ? `{ ${[...battleNames].filter(Boolean).join(', ')} }` : null]
      replace(hitsFn, `(${params.filter(Boolean).join(', ')}) => ${bodyText}`)
    }
  }

  for (const { h, kept, taken } of Object.values(results)) {
    if (kept.length === h.statements.length) continue
    const propNode = h.node
    if (!kept.length) {
      // drop the whole property and its comma
      let end = propNode.end
      if (src[end] === ',') end++
      edits.push([propNode.getFullStart(), end, ''])
    } else replace(propNode.initializer.body, `{\n${kept.map((s) => s.getFullText(sf).replace(/^\n+/, '')).join('\n')}\n}`)
  }

  edits.sort((a, b) => b[0] - a[0]).forEach(([from, to, value]) => (src = src.slice(0, from) + value + src.slice(to)))

  // unused hook parameters are harmless, unused imports are not wanted
  if (/StatsObjectKeys\./.test(src) && !/import .*StatsObjectKeys/.test(src))
    src = `import { StatsObjectKeys } from '../../baseConstant'\n` + src
  if (!/addDebuff\(/.test(src)) src = src.replace(/(import \{[^}]*?)\baddDebuff,?\s*/, '$1').replace(/import \{\s*\} from [^\n]*\n/, '')
  fs.writeFileSync(file, src)
  return `${name}: ${added.length} buffs, ${Object.values(rows).flat().length} rows`
}

process.argv.slice(2).forEach((name) => {
  const result = simplify(name)
  if (result) console.log(result)
})
