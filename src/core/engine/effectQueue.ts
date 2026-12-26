import _ from 'lodash'
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { DebuffTypes, Element, GlobalModifiers } from '@src/domain/constant'
import { CallbackType, collectRows, compareWeight, EffectMeta } from '@src/domain/stats'

interface Entry {
  run: CallbackType
  unit: number // team slot, or -1 for a callback that receives the whole team
  memo: boolean // registered on the slot's memosprite
}

// from here on a callback expects every aura to be final
const LATE_WEIGHT = 999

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
    _.flatMap(queue, ({ run }) => (run.id && !run.output ? [{ id: run.id, label: run.label, kind: run.kind }] : [])),
    'id',
  )

/**
 * Three stages. Setup: callbacks without an effect ID, mostly fixed grants. Conversions and thresholds: those that only
 * read their owner first, then those that read the team, by weight and then by team order. Auras are recalculated once
 * everything has been cast, ahead of the latest entries. Output: damage rows, in queue order.
 */
export const runQueue = (
  queue: Entry[],
  stats: StatsObject[],
  debuffs: { type: DebuffTypes; count: number }[],
  weakness: Element[],
  globalMod: GlobalModifiers,
): StatsObject[] => {
  let team: any[] = [...stats]
  const apply = ({ run, unit, memo }: Entry) => {
    if (unit < 0) team = run(null, debuffs, weakness, team, true, globalMod)
    else if (!memo) team[unit] = run(team[unit], debuffs, weakness, team, true, globalMod)
    else team[unit].SUMMON_STATS = run(team[unit].SUMMON_STATS, debuffs, weakness, team, true, globalMod)
  }

  const [effects, setup] = _.partition(
    _.filter(queue, ({ run }) => !run.output),
    ({ run }) => !!run.id,
  )
  const ids = _.map(stats, (x) => x.ID)
  const ordered = _.sortBy(effects, [
    ({ run, unit }) => (unit < 0 || run.cross ? 1 : 0),
    ({ memo }) => (memo ? 1 : 0),
    ({ run }) => run.weight || 0,
    // the owner's place in the team. One owner's effects keep the order they were registered in.
    ({ run }) => _.indexOf(ids, run.id.split(':')[0]),
  ])

  const lists = () =>
    _.flatMap(team, (x) => _.flatMap(_.compact([x, x?.SUMMON_STATS]), (unit) => _.filter(_.values(unit), _.isArray)))
  const rows = new Map<Entry, (() => void)[]>()
  const added = new Map<Entry, [any[], any[]][]>()
  const cast = (entry: Entry) => {
    const sizes = entry.run.kind === 'aura' ? _.map(lists(), (list) => [list, list.length] as const) : []
    rows.set(
      entry,
      collectRows(() => apply(entry)),
    )
    added.set(
      entry,
      _.flatMap(sizes, ([list, size]) => (list.length > size ? [[list, list.slice(size)] as [any[], any[]]] : [])),
    )
  }
  // an aura counts whatever its owner gains later, so its entries are taken back and worked out again
  const recalculate = (entry: Entry) => {
    _.forEach(added.get(entry), ([list, entries]) =>
      _.forEach(entries, (item) => list.splice(list.lastIndexOf(item), 1)),
    )
    cast(entry)
  }

  // the order stays as sorted, the recalculation only goes in front of the latest team-wide entries
  const at = _.findIndex(ordered, ({ run, unit }) => unit < 0 && run.weight >= LATE_WEIGHT)
  const [early, late] = at >= 0 ? [ordered.slice(0, at), ordered.slice(at)] : [ordered, []]
  _.forEach([...setup, ...early], cast)
  _.forEach(
    _.filter(early, ({ run }) => run.kind === 'aura'),
    recalculate,
  )
  _.forEach(late, cast)

  // damage rows that copy other rows depend on this order, so it does not follow the stat weights
  const [shared, own] = _.partition(queue, ({ unit }) => unit < 0)
  const byRows = [...own, ..._.sortBy(shared, ({ run }) => run.rows ?? run.weight ?? 0)]
  _.forEach(byRows, (entry) => {
    if (entry.run.output) apply(entry)
    else _.forEach(rows.get(entry), (build) => build())
  })

  return team
}
