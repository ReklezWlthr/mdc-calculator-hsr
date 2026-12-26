import _ from 'lodash'
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { DebuffTypes, Element, GlobalModifiers } from '@src/domain/constant'
import { CallbackType, compareWeight, EffectMeta } from '@src/domain/stats'

interface Entry {
  run: CallbackType
  unit: number // team slot, or -1 for a callback that receives the whole team
  memo: boolean // registered on the slot's memosprite
}

export type EffectSummary = Pick<EffectMeta, 'id' | 'label' | 'kind'>

/**
 * Each slot's own callbacks by weight, its memosprite's after them, then the team-wide ones by weight.
 */
export const buildQueue = (stats: StatsObject[], globalCallback: CallbackType[]): Entry[] => {
  const entries = (list: CallbackType[], unit: number, memo: boolean) =>
    _.map(_.compact([...list].sort(compareWeight)), (run) => ({ run, unit, memo }))
  return [
    ..._.flatMap(stats, (x, i) => [
      ...entries(x.CALLBACK, i, false),
      ...entries((x.SUMMON_STATS?.CALLBACK as CallbackType[]) || [], i, true),
    ]),
    ...entries(globalCallback, -1, false),
  ]
}

/** The listed effects in the order they first run. Several registrations of one effect share a row. */
export const listEffects = (queue: Entry[]): EffectSummary[] =>
  _.uniqBy(
    _.flatMap(queue, ({ run }) => (run.id ? [{ id: run.id, label: run.label, kind: run.kind }] : [])),
    'id',
  )

export const runQueue = (
  queue: Entry[],
  stats: StatsObject[],
  debuffs: { type: DebuffTypes; count: number }[],
  weakness: Element[],
  globalMod: GlobalModifiers,
): StatsObject[] => {
  let team: any[] = [...stats]
  _.forEach(queue, ({ run, unit, memo }) => {
    // slot callbacks read teammates from the stats as they were passed in
    if (unit < 0) team = run(null, debuffs, weakness, team, true, globalMod)
    else if (!memo) team[unit] = run(team[unit], debuffs, weakness, stats as any, true, globalMod)
    else team[unit].SUMMON_STATS = run(team[unit].SUMMON_STATS, debuffs, weakness, stats as any, true, globalMod)
  })
  return team
}
