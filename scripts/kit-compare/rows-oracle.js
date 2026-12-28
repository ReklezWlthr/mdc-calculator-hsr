/*
 * Damage row values for one team, for `compare.js --rows`.
 *
 * `asShown` repeats what the row components did before the shared row damage module: which rows each ability lists,
 * what the string constructors show and what each row adds to the totals. `asShared` asks the module.
 */
// TalentType key, scaling list
const GROUPS = [
  ['BA', 'BASIC_SCALING'],
  ['SKILL', 'SKILL_SCALING'],
  ['ULT', 'ULT_SCALING'],
  ['TALENT', 'TALENT_SCALING'],
  ['TECH', 'TECHNIQUE_SCALING'],
  ['SERVANT', 'MEMO_SKILL_SCALING'],
  ['SERVANT_T', 'MEMO_TALENT_SCALING'],
]
const NO_CRIT = ['HEAL', 'SHIELD', 'DOT', 'BREAK', 'BREAK_DOT', 'SUPER_BREAK']

const enemy = {
  enemy: '',
  hp: 100000,
  toughness: 90,
  getDefMult: (level, defPen = 0, defRed = 0) => (level + 20) / (level + 20 + (level + 20) * (1 - defPen - defRed)),
  getResMult: (element, resPen) => 0.8 + resPen,
  getEffRes: (reduction) => 0.3 - (reduction || 0),
}

const triple = (n, plain) => (plain ? [n.dmg, n.dmg, n.dmg] : [n.dmg, n.totalCrit, n.totalAvg])

// as `setTotal` did: a zero is not written, and a later row with the same name replaces the earlier one
function addUp(rows) {
  return [0, 1, 2].map((i) => {
    const byKey = {}
    rows.forEach((row) => row.totals[i] && (byKey[row.key] = row.sum ? row.totals[i] : 0))
    return Object.values(byKey).reduce((a, b) => a + b, 0)
  })
}

// Technique DMG is worked out from the stats at battle start; damage that ticks later is not
const TICKS = ['DOT', 'BREAK_DOT', 'FROZEN']
function atStart(world, name, stats, scaling) {
  const hit = scaling?.trueOf?.hit || scaling
  const ticks = TICKS.some((p) => world.constant.TalentProperty[p] === hit?.property)
  return name === 'TECH' && stats.BATTLE_START && !ticks ? stats.BATTLE_START : null
}

function shown(world, sc, result, selected, scaling, name, withDebuffs) {
  const index = scaling.overrideIndex ?? selected
  const start = atStart(world, name, result.finalStats[index], scaling)
  return world.strings.standard(
    enemy,
    sc.globalMod,
    scaling,
    start?.stats || result.finalStats[index],
    sc.team[index]?.level,
    true,
    withDebuffs ? (start ? start.debuffs : result.debuffs) : undefined,
  ).number
}

function asShown(world, sc, result) {
  const { TalentType } = world.constant
  return result.finalStats.map((own, selected) => {
    if (!sc.team[selected].cId) return null
    return GROUPS.map(([name, field]) => {
      const type = TalentType[name]
      const list = own[field] || []
      const rows = list.map((s) => {
        const index = s.overrideIndex ?? selected
        const stats = atStart(world, name, result.finalStats[index], s)?.stats || result.finalStats[index]
        const n = shown(world, sc, result, selected, s, name)
        // a True DMG copy CRITs when the hit it copies does
        const hit = s.trueOf?.hit || s
        const isContra =
          hit.contra ||
          (stats.CONTRA_TIME_OVERRIDE &&
            ['NORMAL', 'FUA'].some((p) => world.constant.TalentProperty[p] === hit.property)) ||
          (stats.CONTRA_BREAK_OVERRIDE && hit.property === world.constant.TalentProperty.BREAK)
        const noCrit =
          (NO_CRIT.some((p) => world.constant.TalentProperty[p] === hit.property) && !isContra) || !!hit.trueRaw
        const withDebuffs = shown(world, sc, result, selected, s, name, true)
        return { key: s.name, sum: !!s.sum, totals: triple(n, noCrit), figures: n, withDebuffs }
      })
      // a Technique takes Super Break from the stats at battle start
      const base = (name === 'TECH' && own.BATTLE_START?.stats) || own
      if (base.SUPER_BREAK) {
        const breaking = list.filter((s) => !!s.break)
        breaking.forEach((s) => {
          const index = s.overrideIndex ?? selected
          const start = atStart(world, name, result.finalStats[index], s)
          const stats = start?.stats || result.finalStats[index]
          const n = world.strings.superBreak(enemy, sc.globalMod, s, stats, sc.team[index]?.level, start?.debuffs)
          const figures = { dmg: n.dmg, totalCrit: n.totalCrit, totalAvg: n.totalAvg }
          rows.push({ key: s.name + '_SB', sum: !!s.sum, totals: triple(n, !stats.CONTRA_BREAK_STATE), figures })
        })
        if (breaking.length) {
          const bonus = [...base.SUPER_BREAK_SCALING, ...(name === 'ULT' ? base.ULT_SUPER_BREAK_SCALING || [] : [])]
          bonus.forEach((s) => {
            const n = world.strings.bonusSuperBreak(enemy, s, base, sc.team[selected]?.level, type)
            const figures = { dmg: n.dmg, totalCrit: n.totalCrit, totalAvg: n.totalAvg }
            rows.push({ key: s.name + '_SB', sum: true, totals: triple(n, !base.CONTRA_BREAK_STATE), figures })
          })
        }
      }
      return { type, rows, total: addUp(rows) }
    })
  })
}

function asShared(world, sc, result) {
  const shared = world.rowDamage
  return result.finalStats.map((own, selected) => {
    if (!sc.team[selected].cId) return null
    const context = {
      enemy,
      globalMod: sc.globalMod,
      team: result.finalStats,
      levels: sc.team.map((m) => m?.level),
      selected,
    }
    return GROUPS.map(([name]) => {
      const type = world.constant.TalentType[name]
      const list = shared.abilityRows(own, type)
      const rows = list.map((row) => {
        const out = { key: row.key, sum: !!row.sum, totals: shared.rowTotals(row, context, type) }
        if (row.kind === 'hit') {
          out.figures = shown(world, sc, result, selected, row.scaling, name)
          out.withDebuffs = shown(world, sc, result, selected, row.scaling, name, true)
        } else {
          const index = row.kind === 'superBreak' ? (row.scaling.overrideIndex ?? selected) : selected
          const start = atStart(world, name, result.finalStats[index], row.scaling)
          const stats = start?.stats || result.finalStats[index]
          const n =
            row.kind === 'superBreak'
              ? world.strings.superBreak(enemy, sc.globalMod, row.scaling, stats, sc.team[index]?.level, start?.debuffs)
              : world.strings.bonusSuperBreak(enemy, row.scaling, stats, sc.team[selected]?.level, type)
          out.figures = { dmg: n.dmg, totalCrit: n.totalCrit, totalAvg: n.totalAvg }
        }
        return out
      })
      return { type, rows, total: shared.totalRows(list, context, type) }
    })
  })
}

module.exports = { asShown, asShared }
