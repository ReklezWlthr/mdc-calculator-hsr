import _ from 'lodash'
import { createHolder, SnapshotInput, SnapshotResult } from './snapshots'
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { DebuffTypes, Element, GlobalModifiers } from '@src/domain/constant'
import { CallbackType, collectRows, compareWeight, EARLY_WEIGHT, EffectMeta } from '@src/domain/stats'

interface Entry {
  run: CallbackType
  unit: number // team slot, or -1 for a callback that receives the whole team
  memo: boolean // registered on the slot's memosprite
}

// live effects are worked out again until nothing changes; more passes than this would mean a loop between them
const MAX_PASSES = 10

export type EffectSummary = Pick<EffectMeta, 'id' | 'label' | 'kind' | 'source'>

export interface EffectList {
  list: EffectSummary[] // in the order they ran
  defaults: string[] // their IDs in the default order
}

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
const listEffects = (sequence: Entry[]): EffectSummary[] =>
  _.uniqBy(
    _.map(sequence, ({ run }) => _.pick(run, ['id', 'label', 'kind', 'source']) as EffectSummary),
    'id',
  )

/**
 * Puts the effects named in a saved order into that order, among the places they already hold. An effect that changes
 * place takes all its registrations with it. The rest, and names with no effect in this team, stay as they are.
 */
const applyOrder = (sequence: Entry[], saved: string[]): Entry[] => {
  const ids = _.uniq(_.map(sequence, ({ run }) => run.id))
  const wanted = _.filter(_.uniq(_.isArray(saved) ? saved : []), (id) => _.includes(ids, id))
  const current = _.filter(ids, (id) => _.includes(wanted, id))
  // which effect takes the place of which
  const replace = _.fromPairs(_.filter(_.zip(current, wanted), ([from, to]) => from !== to))
  if (_.isEmpty(replace)) return sequence
  const groups = _.groupBy(sequence, ({ run }) => run.id)
  return _.flatMap(sequence, (entry) => {
    const { id } = entry.run
    if (!replace[id]) return [entry]
    return entry === groups[id][0] ? groups[replace[id]] : []
  })
}

/**
 * Three stages. Setup: callbacks without an effect ID, mostly fixed grants. Effects: snapshots and auras in order, the
 * early band first, then those that only read their owner, then those that read the team, each by weight and then by
 * team order. Output: damage rows, in queue order.
 *
 * Thresholds are always on and auras stay live once cast. Both are worked out again before every snapshot and at the
 * end, so a snapshot counts what they give at that point. A saved order moves snapshots and auras; thresholds have no
 * place in it.
 */
export const runQueue = (
  queue: Entry[],
  stats: StatsObject[],
  debuffs: { type: DebuffTypes; count: number }[],
  weakness: Element[],
  globalMod: GlobalModifiers,
  effectOrder?: string[],
  snapshots?: SnapshotInput, // hold earlier snapshot values, and say what this run captured
): { stats: StatsObject[]; effects: EffectList; snapshots?: SnapshotResult; stale?: string[] } => {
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
  const isEarly = ({ run }: Entry) => run.weight <= EARLY_WEIGHT
  const ordered = _.sortBy(effects, [
    (entry) => (isEarly(entry) ? 0 : 1),
    ({ run, unit }) => (unit < 0 || run.cross ? 1 : 0),
    ({ memo }) => (memo ? 1 : 0),
    ({ run }) => run.weight || 0,
    // the owner's place in the team. One owner's effects keep the order they were registered in.
    ({ run }) => _.indexOf(ids, run.id.split(':')[0]),
  ])

  // stat lists by unit and name, because an effect may replace a list with a new array
  const lists = (): [any, string][] =>
    _.flatMap(team, (x) =>
      _.flatMap(_.compact([x, x?.SUMMON_STATS]), (unit: any) =>
        _.map(
          _.filter(_.keys(unit), (key) => _.isArray(unit[key])),
          (key): [any, string] => [unit, key],
        ),
      ),
    )
  const holder = snapshots && createHolder(snapshots, () => team)
  const holding = (entry: Entry, run: () => void) =>
    holder && entry.run.kind === 'snapshot' ? holder.run(entry.run as Required<EffectMeta>, run) : run()
  const rows = new Map<Entry, (() => void)[]>()
  const added = new Map<Entry, [any, string, any[]][]>()
  const cast = (entry: Entry) => {
    const sizes =
      entry.run.kind === 'snapshot' ? [] : _.map(lists(), ([unit, key]) => [unit, key, unit[key].length] as const)
    holding(entry, () =>
      rows.set(
        entry,
        collectRows(() => apply(entry)),
      ),
    )
    added.set(
      entry,
      _.flatMap(sizes, ([unit, key, size]) =>
        unit[key].length > size ? [[unit, key, unit[key].slice(size)] as [any, string, any[]]] : [],
      ),
    )
  }
  const takeBack = (entry: Entry) =>
    _.forEach(added.get(entry), ([unit, key, items]) =>
      _.forEach(items, (item) => {
        const at = unit[key].lastIndexOf(item)
        if (at >= 0) unit[key].splice(at, 1)
      }),
    )
  const given = (entry: Entry) => JSON.stringify(_.map(added.get(entry), ([, key, items]) => [key, items]) || [])

  const [thresholds, movable] = _.partition(ordered, ({ run }) => run.kind === 'threshold')
  // a live effect counts whatever its owner gains later, so its entries are taken back and worked out again
  const refresh = () => {
    // in the default order whatever the saved one is, and only the auras that have been cast
    const live = [...thresholds, ..._.filter(movable, (entry) => entry.run.kind === 'aura' && rows.has(entry))]
    for (let pass = 0; pass < MAX_PASSES; pass++) {
      let changed = false
      _.forEach(live, (entry) => {
        const before = given(entry)
        takeBack(entry)
        cast(entry)
        if (given(entry) !== before) changed = true
      })
      if (!changed) return
    }
  }

  const sequence = applyOrder(movable, effectOrder)
  _.forEach(setup, cast)
  holder?.insert()
  _.forEach(sequence, (entry) => {
    if (entry.run.kind === 'snapshot') refresh()
    cast(entry)
  })
  refresh()

  // damage rows that copy other rows depend on this order, so it does not follow the stat weights
  const [shared, own] = _.partition(queue, ({ unit }) => unit < 0)
  const rowOrder = ({ run }: Entry) => run.rows ?? run.weight ?? 0
  const byRows = [..._.sortBy(own, ['unit', 'memo', rowOrder]), ..._.sortBy(shared, rowOrder)]
  _.forEach(byRows, (entry) => {
    if (entry.run.output) holding(entry, () => apply(entry))
    else _.forEach(rows.get(entry), (build) => build())
  })

  return {
    stats: team,
    effects: { list: listEffects(sequence), defaults: _.map(listEffects(movable), 'id') },
    snapshots: holder?.result(),
    stale: holder?.stale(),
  }
}
