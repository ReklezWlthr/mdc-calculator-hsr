/*
 * Held snapshots: a `kind: 'snapshot'` effect keeps the values it first gave until it is cast again.
 *
 * Values are grouped by effect, recipient and entry name. Not by stat: Robin • Summeretto picks ATK or CRIT DMG by a
 * comparison, and that choice is held too. A recipient that gets nothing from the effect loses its group, which covers
 * a change of target and turning the effect off and on.
 *
 * The effect still runs, so that its damage rows are built. What it added for a held group is taken back and the held
 * entries stand in its place. They are in before the first snapshot of the queue, so a new capture counts them.
 */
import { EffectMeta } from '@src/domain/stats'
import _ from 'lodash'

export interface HeldEntry {
  stat: string // the unit's stat list
  item: { name: string; value: any; [field: string]: any }
}

export type HeldSnapshots = Record<string, HeldEntry[]> // by group key

export interface SnapshotInput {
  held: HeldSnapshots
  recast: string[] // effect IDs to capture again
}

export type ActiveSnapshot = Pick<EffectMeta, 'id' | 'label' | 'source' | 'reads'>

export interface SnapshotResult {
  held: HeldSnapshots // what the next cast starts from
  on: ActiveSnapshot[] // the snapshots that gave something this time
}

const groupKey = (id: string, cId: string, memo: boolean, name: string) => `${id}|${cId}|${memo ? 1 : 0}|${name}`
export const effectOfKey = (key: string) => key.split('|')[0]

// damage rows and callbacks are no part of a value
const isStatList = (key: string, list: any) => _.isArray(list) && key !== 'CALLBACK' && !key.endsWith('_SCALING')

interface Unit {
  cId: string
  memo: boolean
  stats: any
}

export const createHolder = (input: SnapshotInput, team: () => any[]) => {
  const units = (): Unit[] =>
    _.flatMap(team(), (x) =>
      _.compact([
        // an empty slot is given buffs too, but nobody is there to hold them
        x?.ID && { cId: x.ID, memo: false, stats: x },
        x?.ID && x.SUMMON_STATS && { cId: x.ID, memo: true, stats: x.SUMMON_STATS },
      ]),
    )
  const held = _.omitBy(input.held, (_entries, key) => _.includes(input.recast, effectOfKey(key)))
  const captured: HeldSnapshots = {}
  const seen = new Set<string>() // groups something was given to in this run
  const on = new Map<string, ActiveSnapshot>()
  const placed = new Map<string, any[]>() // the held entries now in the lists, by group

  const unitOf = (key: string) => {
    const [, cId, memo] = key.split('|')
    return _.find(units(), (unit) => unit.cId === cId && unit.memo === !!+memo)
  }
  const place = (key: string) => {
    const unit = unitOf(key)
    if (!unit) return
    placed.set(
      key,
      _.map(held[key], ({ stat, item }) => {
        const copy = { ...item }
        unit.stats[stat]?.push(copy)
        return [stat, copy]
      }),
    )
  }
  const lift = (key: string) => {
    const unit = unitOf(key)
    _.forEach(placed.get(key), ([stat, item]) => {
      const at = unit.stats[stat].indexOf(item)
      if (at >= 0) unit.stats[stat].splice(at, 1)
    })
    placed.delete(key)
  }

  return {
    insert: () => _.forEach(_.keys(held), place),

    /** Runs one snapshot, keeping the held values of those who have them. */
    run: ({ id, label, source, reads }: ActiveSnapshot, cast: () => void) => {
      // the effect must not read what it gave last time
      const own = _.filter(Array.from(placed.keys()), (key) => effectOfKey(key) === id)
      _.forEach(own, lift)
      const sizes = _.flatMap(units(), (unit) =>
        _.compact(
          _.map(_.keys(unit.stats), (stat) =>
            isStatList(stat, unit.stats[stat]) ? { unit, stat, size: unit.stats[stat].length } : null,
          ),
        ),
      )
      cast()
      _.forEach(sizes, ({ unit, stat, size }) => {
        const list = unit.stats[stat]
        const added = list.slice(size)
        _.forEach(added, (item) => {
          if (!item?.name) return
          const key = groupKey(id, unit.cId, unit.memo, item.name)
          seen.add(key)
          on.set(id, { id, label, source, reads })
          if (held[key]) list.splice(list.lastIndexOf(item), 1)
          else (captured[key] ||= []).push({ stat, item: { ...item } })
        })
      })
      _.forEach(own, place)
    },

    /** Groups that were held but given nothing: they must not count, so the team is worked out again without them. */
    stale: () => _.filter(_.keys(held), (key) => !seen.has(key)),

    result: (): SnapshotResult => ({
      held: { ..._.pick(held, Array.from(seen)), ...captured },
      on: Array.from(on.values()),
    }),
  }
}
