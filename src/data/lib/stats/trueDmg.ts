import _ from 'lodash'
import { IScaling } from '@src/domain/conditional'
import { TalentProperty } from '@src/domain/constant'
import { output } from '@src/domain/stats'

/** A True DMG row worth `share` of another hit, worked out from that hit's own result. */
export const trueCopy = (hit: IScaling, share: number, label: string): IScaling => ({
  ...hit,
  name: `${hit.name} - ${label}`,
  property: TalentProperty.TRUE,
  chance: null,
  trueOf: { hit, share },
})

/** Adds a True DMG copy of every row in the list that `applies` to. */
export const addTrueCopies = (list: IScaling[], share: number, label: string, applies: (row: IScaling) => boolean) =>
  _.forEach(list, (row) => {
    if (applies(row)) list.push(trueCopy(row, share, label))
  })

/**
 * Builds rows after every other row exists. Other effects add hits and replace whole lists, and True DMG has to
 * follow every one of them.
 */
export const afterAllRows = (callbacks: any[], build: (all: any[]) => void) => {
  const callback = output((_base, _debuffs, _weakness, all) => {
    build(all)
    return all
  })
  callbacks.push(Object.assign(callback, { rows: Number.MAX_SAFE_INTEGER }))
}
