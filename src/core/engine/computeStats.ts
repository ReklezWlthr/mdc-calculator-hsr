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
  Stats,
  TalentProperty,
  TalentType,
  SummonName,
} from '@src/domain/constant'
import { CallbackType } from '@src/domain/stats'
import { StatsObject, StatsObjectKeysT } from '@src/data/lib/stats/baseConstant'
import {
  calculateAllyRelic,
  calculateRelic,
  calculateTeamRelic,
} from '@src/data/lib/stats/conditionals/artifacts/calculate_artifact'
import { getTeamOutOfCombat } from '../utils/calculator'
import {
  attachBattleStart,
  attachLaterWaves,
  battleStartForms,
  lateOpener,
  laterWaveForms,
} from './battleStart'
import { buildQueue, EffectList, runQueue } from './effectQueue'
import { SnapshotInput, SnapshotResult } from './snapshots'
import { getSetCount } from '../utils/data_format'
import { addDebuff, findArtifactSet, findCharacter, findFinalityLeader, checkIsDoT, countDebuff } from '../utils/finder'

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
  effectOrder?: string[] // the user's order of conversions and thresholds, by effect ID
  snapshots?: SnapshotInput // held snapshot values, for the rotation
}

export interface ComputeTeamStatsResult {
  finalStats: StatsObject[]
  debuffs: { type: DebuffTypes; count: number }[]
  elationSpd: number[]
  effects: EffectList // conversions and thresholds
  snapshots?: SnapshotResult // present when the input has `snapshots`
}

type DebuffEntry = { type: DebuffTypes; count: number }

/** Drops SPD bonuses added after the lock, whatever added them and whenever. */
const clearLockedSpd = (x: StatsObject) => {
  if (!x?.SPD_LOCKED) return
  x[Stats.SPD] = []
  x[Stats.P_SPD] = []
}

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

    // a memosprite that breaks the enemy leaves a debuff of its own, worked from its stats
    const summon = x.SUMMON_STATS && SummonName[team[index]?.cId]
    const breaks = [
      { id: `break_${x.NAME}`, name: `Break ${BreakDebuffType[x.ELEMENT]} DMG` },
      summon && {
        id: `break_memo_${x.NAME}`,
        name: `Break ${BreakDebuffType[x.ELEMENT]} DMG (${summon})`,
        byMemo: true,
      },
    ]
    _.forEach(_.compact(breaks), ({ id, name, byMemo }: { id: string; name: string; byMemo?: boolean }) => {
      if (!forms[index]?.[id]) return
      // Freeze and Entanglement tick like a DoT but are not one, so nothing that reads DoTs may find them
      const isDoT = checkIsDoT(x.ELEMENT)
      const list = isDoT ? x.DOT_SCALING : x.BREAK_TICKS
      list.push({
        name,
        value: [],
        element: x.ELEMENT,
        property: TalentProperty.BREAK_DOT,
        type: TalentType.NONE,
        overrideIndex: index,
        dotType: BreakDebuffType[x.ELEMENT],
        multiplier: forms[index][id],
        byMemo,
        notDoT: !isDoT,
      })
      // the Frozen setting may have counted it already
      const debuff = BreakDebuffType[x.ELEMENT]
      if (debuff !== DebuffTypes.FROZEN || !countDebuff(debuffs, debuff)) addDebuff(debuffs, debuff)
    })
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

const applyCustomStats = (stats: StatsObject[], custom: CustomStatEntry[][], customDebuff: CustomDebuffEntry[]) =>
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
      x = calculateAllyRelic(x, forms[index], stats[i], i, i === index)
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
    const allyCandidates = _.filter(_.flatten(weaponAllyConditionals), (c) => c.self || c.owner !== index)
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

const applyRelicSetCallbacks = (stats: StatsObject[], team: ITeamChar[], artifacts: IArtifactEquip[]) => {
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

const computeStatsFrom = ({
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
  effectOrder,
  snapshots,
}: ComputeTeamStatsInput): ComputeTeamStatsResult & { stale?: string[] } => {
  const baseStats = getTeamOutOfCombat(team, artifacts)
  _.forEach(baseStats, (x, i) => {
    x.FINALITY_TRACE = _.some(conditionals[i]?.talents, (t: any) => _.includes(t?.trace, 'Finality'))
  })
  const globalCallback: CallbackType[] = []
  const weakness = _.cloneDeep(rawWeakness)
  const debuffs: DebuffEntry[] = _.map(DebuffTypes, (v) => ({ type: v, count: 0 }))

  if (globalMod.frozen) addDebuff(debuffs, DebuffTypes.FROZEN)

  const effectiveGlobalMod: GlobalModifiers = { ...globalMod, finality_leader: findFinalityLeader(team) }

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
  // 7. Relic set callbacks
  const s7 = applyRelicSetCallbacks(s6, team, artifacts)
  // 8. Final per-character & global callbacks
  const queue = buildQueue(s7, globalCallback)
  const {
    stats: converted,
    effects,
    snapshots: captured,
    stale,
  } = runQueue(queue, s7, debuffs, weakness, effectiveGlobalMod, effectOrder, snapshots)
  const finalStats = _.map(converted, (item) => ({
    ...item,
    WEAKNESS: weakness,
  }))
  _.forEach(finalStats, (x) => {
    clearLockedSpd(x)
    clearLockedSpd(x.SUMMON_STATS as any)
  })

  // a buff can be aimed at an empty slot, which has nobody to deal its rows
  _.forEach(finalStats, (x) =>
    _.forEach([x, x.SUMMON_STATS as any], (stats) =>
      _.forEach(_.keys(stats), (key) => {
        if (!/_SCALING$|^BREAK_TICKS$/.test(key)) return
        stats[key] = _.reject(stats[key], (row) => _.isNumber(row.overrideIndex) && !team[row.overrideIndex]?.cId)
      }),
    ),
  )

  const elationSpd = _.sortBy(
    _.map(
      _.filter(finalStats, (item) => item.PATH === PathType.ELATION),
      (item) => item.getSpd(),
    ),
  ).reverse()

  return {
    effects,
    finalStats,
    debuffs,
    elationSpd,
    snapshots: captured,
    stale,
  }
}

/** A held value whose effect gave its recipient nothing this time is dropped, and the team worked out again. */
const runHeld = (input: ComputeTeamStatsInput): ReturnType<typeof computeStatsFrom> => {
  const { conditionals, forms, snapshots } = input
  // kits write on their forms and hold state of their own, so a second pass gets untouched copies
  const spare = snapshots && !_.isEmpty(snapshots.held) ? _.cloneDeep({ conditionals, forms }) : null
  const result = computeStatsFrom(input)
  if (!spare || !result.stale?.length) return result
  return runHeld({ ...input, ...spare, snapshots: { ...snapshots, held: _.omit(snapshots.held, result.stale) } })
}

export const computeTeamStats = (input: ComputeTeamStatsInput): ComputeTeamStatsResult => {
  // kits write on their forms, so the later-wave pass works from untouched copies
  const untouched = _.cloneDeep({ conditionals: input.conditionals, forms: input.forms })
  const { stale, ...result } = runHeld(input)
  if (!_.some(result.finalStats, (item) => _.size(item.TECHNIQUE_SCALING))) return result
  // the Finality state is entered during combat
  // and the enemy has not lost any HP
  const globalMod = { ...input.globalMod, finality: false, enemy_hp: 100 }
  // most of the team shares one pass; a late opener, or one whose Technique sets itself up, needs its own
  const startWith = _.memoize((cId: string) =>
    computeStatsFrom({
      ...input,
      snapshots: undefined, // the battle has not started, so nothing has been cast
      globalMod,
      forms: battleStartForms(input.team, input.forms, lateOpener(cId, input.weakness)),
    }),
  )
  attachBattleStart(
    result,
    _.map(input.team, (member) => startWith(lateOpener(member?.cId, input.weakness) ? member.cId : '')),
  )
  if (!_.some(result.finalStats, (item) => _.some(item.TECHNIQUE_SCALING, 'eachWave'))) return result
  const contents = _.compact(
    _.flattenDeep([
      _.map(untouched.conditionals, (item) => [item?.content, item?.teammateContent, item?.allyContent]),
      input.weaponConditionals,
      input.weaponTeamConditionals,
      input.weaponAllyConditionals,
    ]),
  )
  attachLaterWaves(
    result,
    runHeld({
      ...input,
      ...untouched,
      forms: laterWaveForms(untouched.forms, contents),
      globalMod: { ...input.globalMod, enemy_hp: 100 }, // a new wave arrives at full HP
    }),
  )
  return result
}
