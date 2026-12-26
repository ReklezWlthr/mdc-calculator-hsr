import _ from 'lodash'
import {
  BreakDebuffType,
  DebuffTypes,
  Element,
  GlobalModifiers,
  IArtifactEquip,
  ITeamChar,
  isFlatStat,
  PathType,
  TalentProperty,
  TalentType,
} from '@src/domain/constant'
import { CallbackType, compareWeight } from '@src/domain/stats'
import { StatsObject, StatsObjectKeysT } from '@src/data/lib/stats/baseConstant'
import {
  calculateAllyRelic,
  calculateRelic,
  calculateTeamRelic,
} from '@src/data/lib/stats/conditionals/artifacts/calculate_artifact'
import { getTeamOutOfCombat } from '../utils/calculator'
import { getSetCount } from '../utils/data_format'
import { addDebuff, findArtifactSet, findCharacter } from '../utils/finder'

export interface CustomStatEntry {
  name: StatsObjectKeysT
  value: number
  debuff: boolean
  toggled: boolean
  memo: boolean
}

export interface CustomDebuffEntry {
  name: StatsObjectKeysT
  value: number
  debuff: boolean
  toggled: boolean
}

export interface ComputeTeamStatsInput {
  team: ITeamChar[]
  artifacts: IArtifactEquip[]
  conditionals: any[]
  forms: Record<string, any>[]
  custom: CustomStatEntry[][]
  customDebuff: CustomDebuffEntry[]
  weakness: Element[]
  globalMod: GlobalModifiers
  weaponConditionals: any[][]
  weaponTeamConditionals: any[][]
  weaponAllyConditionals: any[][]
}

export interface ComputeTeamStatsResult {
  finalStats: StatsObject[]
  debuffs: { type: DebuffTypes; count: number }[]
  elationSpd: number[]
}

type DebuffEntry = { type: DebuffTypes; count: number }

const applyManualEntries = (
  target: StatsObject,
  entries: { name: StatsObjectKeysT; value: number; toggled: boolean }[],
) => {
  _.forEach(entries, (v) => {
    if (v.toggled) {
      target[v.name as any].push({
        name: 'Manual',
        source: 'Custom',
        value: v.value / (isFlatStat(v.name) ? 1 : 100),
      })
    }
  })
}

const runSelfConditionals = (
  baseStats: StatsObject[],
  team: ITeamChar[],
  conditionals: any[],
  forms: Record<string, any>[],
  debuffs: DebuffEntry[],
  weakness: Element[],
  globalMod: GlobalModifiers,
) => {
  const hasSparxieSig = _.some(team, (t) => t.equipments?.weapon?.wId === '23053')
  const elationCount = hasSparxieSig
    ? _.size(_.filter(team, (t) => findCharacter(t.cId)?.path === PathType.ELATION))
    : 0

  return _.map(conditionals, (base, index) => {
    const x =
      base?.preCompute(baseStats[index], forms[index], debuffs, weakness, globalMod.broken, globalMod) ||
      baseStats[index]

    if (hasSparxieSig) {
      x.MAX_SP += elationCount
    }

    if (forms[index]?.[`break_${x.NAME}`]) {
      x.DOT_SCALING.push({
        name: `Break ${BreakDebuffType[x.ELEMENT]} DMG`,
        value: [],
        element: x.ELEMENT,
        property: TalentProperty.BREAK_DOT,
        type: TalentType.NONE,
        overrideIndex: index,
        dotType: BreakDebuffType[x.ELEMENT],
        multiplier: forms[index][`break_${x.NAME}`],
      })
      addDebuff(debuffs, BreakDebuffType[x.ELEMENT])
    }
    return x
  })
}

const runSharedConditionals = (
  preCompute: StatsObject[],
  team: ITeamChar[],
  conditionals: any[],
  forms: Record<string, any>[],
  debuffs: DebuffEntry[],
  weakness: Element[],
  globalMod: GlobalModifiers,
) =>
  _.map(preCompute, (base, index) => {
    let x = base
    const targetMeta = {
      path: findCharacter(team[index]?.cId)?.path,
      element: findCharacter(team[index]?.cId)?.element,
    }

    _.forEach(conditionals, (item, i) => {
      if (i === index) return
      const giverForm = { ...forms[i], ...targetMeta }
      x =
        item?.preComputeShared(
          preCompute[i],
          x,
          giverForm,
          forms[index],
          debuffs,
          weakness,
          globalMod.broken,
          globalMod,
        ) || x
      if (x.SUMMON_STATS) {
        x.SUMMON_STATS =
          item?.preComputeShared(
            { ...preCompute[i].SUMMON_STATS, BASE_HP: x.BASE_HP },
            x.SUMMON_STATS as any,
            giverForm,
            forms[index].memo,
            debuffs,
            weakness,
            globalMod.broken,
            globalMod,
          ) || x.SUMMON_STATS
      }
    })
    return x
  })

const applyCustomStats = (
  stats: StatsObject[],
  custom: CustomStatEntry[][],
  customDebuff: CustomDebuffEntry[],
) =>
  _.map(stats, (x, index) => {
    applyManualEntries(
      x,
      _.filter(custom[index], (v) => !v.memo),
    )
    applyManualEntries(x, customDebuff)
    if (x.SUMMON_STATS) {
      applyManualEntries(
        x.SUMMON_STATS as any,
        _.filter(custom[index], (v) => v.memo),
      )
      applyManualEntries(x.SUMMON_STATS as any, customDebuff)
    }
    return x
  })

const applyRelicConditionals = (stats: StatsObject[], forms: Record<string, any>[]) =>
  _.map(stats, (base, index) => {
    let x = base
    _.forEach(forms, (form, i) => {
      if (i === index) x = calculateRelic(x, form)
      x = calculateTeamRelic(x, form, stats[i])
      x = calculateAllyRelic(x, forms[index], stats[i], i)
      if (x.SUMMON_STATS) {
        if (i === index) x.SUMMON_STATS = calculateRelic(x.SUMMON_STATS, form.memo)
        x.SUMMON_STATS = calculateTeamRelic(x.SUMMON_STATS, form.memo, stats[i])
        x.SUMMON_STATS = calculateAllyRelic(x.SUMMON_STATS, forms[index].memo, stats[i], i)
      }
    })
    return x
  })

const applyWeaponConditionals = (
  stats: StatsObject[],
  team: ITeamChar[],
  forms: Record<string, any>[],
  debuffs: DebuffEntry[],
  globalMod: GlobalModifiers,
  weaponConditionals: any[][],
  weaponTeamConditionals: any[][],
  weaponAllyConditionals: any[][],
) => {
  const totalEnergy = _.sumBy(stats, (s) => s.MAX_ENERGY)

  return _.map(stats, (base, index) => {
    let x = base

    // Self & team-wide Light Cone buffs (stored in each giver's own form)
    _.forEach(forms, (form, i) => {
      const candidates =
        i === index ? [...weaponConditionals[i], ...weaponTeamConditionals[i]] : weaponTeamConditionals[i]
      _.forEach(
        _.filter(candidates, (c) => _.includes(_.keys(form), c.id)),
        (c) => {
          const refinement = team[i]?.equipments?.weapon?.refinement
          x = c.scaling(x, form, refinement, {
            team,
            element: findCharacter(team[i]?.cId)?.element,
            own: stats[i],
            owner: i,
            totalEnergy,
            index,
            debuffs,
            globalMod,
          })
          if (x.SUMMON_STATS) {
            x.SUMMON_STATS = c.scaling(x.SUMMON_STATS, form.memo, refinement, {
              team,
              element: Element.NONE,
              own: stats[i].SUMMON_STATS,
              owner: i,
              totalEnergy,
              index,
              debuffs,
              globalMod,
            })
          }
        },
      )
    })

    // Targeted ally Light Cone buffs (stored in the target's form)
    const allyCandidates = _.flatten(_.filter(weaponAllyConditionals, (_, i2) => index !== i2))
    _.forEach(
      _.filter(allyCandidates, (c) => _.includes(_.keys(forms[index]), c.id)),
      (c) => {
        const refinement = team[c.owner]?.equipments?.weapon?.refinement
        x = c.scaling(x, forms[index], refinement, {
          team,
          element: findCharacter(team[c.owner]?.cId)?.element,
          own: stats[c.owner],
          totalEnergy,
          index,
          owner: c.owner,
          debuffs,
          globalMod,
        })
        if (x.SUMMON_STATS) {
          x.SUMMON_STATS = c.scaling(x.SUMMON_STATS, forms[index].memo, refinement, {
            team,
            element: Element.NONE,
            own: stats[c.owner],
            owner: c.owner,
            totalEnergy,
            index,
            debuffs,
            globalMod,
          })
        }
      },
    )

    return x
  })
}

const runPostConditionals = (
  stats: StatsObject[],
  conditionals: any[],
  forms: Record<string, any>[],
  debuffs: DebuffEntry[],
  weakness: Element[],
  globalCallback: CallbackType[],
  globalMod: GlobalModifiers,
) => {
  const summonStats = _.map(stats, (b) => b.SUMMON_STATS)
  const memoForms = _.map(forms, (f) => f?.memo)

  return _.map(conditionals, (base, index) => {
    const x =
      base?.postCompute(
        stats[index],
        forms[index],
        stats,
        forms,
        debuffs,
        weakness,
        globalMod.broken,
        globalCallback,
        globalMod,
      ) || stats[index]
    if (x.SUMMON_STATS) {
      x.SUMMON_STATS =
        base.postCompute(
          stats[index].SUMMON_STATS,
          forms[index].memo,
          summonStats,
          memoForms,
          debuffs,
          weakness,
          globalMod.broken,
          globalCallback,
          globalMod,
        ) || stats[index].SUMMON_STATS
    }
    return x
  })
}

const applyRelicSetCallbacks = (
  stats: StatsObject[],
  team: ITeamChar[],
  artifacts: IArtifactEquip[],
) => {
  const artifactById = new Map(artifacts.map((a) => [a.id, a]))
  return _.map(stats, (base, index) => {
    let x = base
    const set = getSetCount(_.map(team[index]?.equipments?.artifacts, (id) => artifactById.get(id)))
    _.forEach(set, (value, key) => {
      const relicSet = findArtifactSet(key)
      if (value >= 2 && relicSet?.half) x = relicSet.half(x, stats)
      if (value >= 4 && relicSet?.add) x = relicSet.add(x)
    })
    return x
  })
}

const runFinalCallbacks = (
  stats: StatsObject[],
  debuffs: DebuffEntry[],
  weakness: Element[],
  globalCallback: CallbackType[],
  globalMod: GlobalModifiers,
) => {
  const perChar = _.map(stats, (base) => {
    let x = base
    const cbs = [...base.CALLBACK].sort(compareWeight)
    _.forEach(cbs, (cb) => {
      if (cb) x = cb(x, debuffs, weakness, stats, true, globalMod)
    })
    if (base.SUMMON_STATS) {
      const mcbs = [...base.SUMMON_STATS.CALLBACK].sort(compareWeight)
      _.forEach(mcbs, (cb) => {
        if (cb) x.SUMMON_STATS = cb(x.SUMMON_STATS, debuffs, weakness, stats, true, globalMod)
      })
    }
    return x
  })

  let cleaned = perChar
  const sortedGlobal = [...globalCallback].sort(compareWeight)
  _.forEach(sortedGlobal, (cb) => {
    if (cb) cleaned = cb(null, debuffs, weakness, cleaned, true, globalMod)
  })

  return _.map(cleaned, (item) => ({ ...item, WEAKNESS: weakness }))
}

export const computeTeamStats = ({
  team,
  artifacts,
  conditionals,
  forms,
  custom,
  customDebuff,
  weakness: rawWeakness,
  globalMod,
  weaponConditionals,
  weaponTeamConditionals,
  weaponAllyConditionals,
}: ComputeTeamStatsInput): ComputeTeamStatsResult => {
  const baseStats = getTeamOutOfCombat(team, artifacts)
  const globalCallback: CallbackType[] = []
  const weakness = _.cloneDeep(rawWeakness)
  const debuffs: DebuffEntry[] = _.map(DebuffTypes, (v) => ({ type: v, count: 0 }))

  if (globalMod.frozen) addDebuff(debuffs, DebuffTypes.FROZEN)

  const effectiveGlobalMod: GlobalModifiers = globalMod.finality_leader
    ? globalMod
    : {
        ...globalMod,
        finality_leader:
          _.first(_.filter(team, (cc) => findCharacter(cc.cId)?.path === PathType.FINALITY))?.cId || null,
      }

  // 1. Self conditionals
  const s1 = runSelfConditionals(baseStats, team, conditionals, forms, debuffs, weakness, effectiveGlobalMod)
  // 2. Shared conditionals from allies
  const s2 = runSharedConditionals(s1, team, conditionals, forms, debuffs, weakness, effectiveGlobalMod)
  // 3. Manual custom stats & debuffs
  const s3 = applyCustomStats(s2, custom, customDebuff)
  // 4. Relic conditionals
  const s4 = applyRelicConditionals(s3, forms)
  // 5. Light Cone conditionals
  const s5 = applyWeaponConditionals(
    s4,
    team,
    forms,
    debuffs,
    effectiveGlobalMod,
    weaponConditionals,
    weaponTeamConditionals,
    weaponAllyConditionals,
  )
  // 6. Post-compute conditionals
  const s6 = runPostConditionals(s5, conditionals, forms, debuffs, weakness, globalCallback, effectiveGlobalMod)
  // aura conversions are recalculated once every postCompute snapshot is in place
  _.forEach(conditionals, (item, i) =>
    item?.settle?.(s6, forms[i], forms, weakness, effectiveGlobalMod.broken, effectiveGlobalMod),
  )
  // 7. Relic set callbacks
  const s7 = applyRelicSetCallbacks(s6, team, artifacts)
  // 8. Final per-character & global callbacks
  const finalStats = runFinalCallbacks(s7, debuffs, weakness, globalCallback, effectiveGlobalMod)

  const elationSpd = _.sortBy(
    _.map(
      _.filter(finalStats, (item) => item.PATH === PathType.ELATION),
      (item) => item.getSpd(),
    ),
  ).reverse()

  return {
    finalStats,
    debuffs,
    elationSpd,
  }
}
