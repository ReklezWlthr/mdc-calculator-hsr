/*
 * Totals a rotation. Each line runs the engine once with its own settings and adds up its rows with the shared row
 * module. Lines run from top to bottom: a snapshot buff keeps what it first gave until a line casts it again.
 */
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { IArtifactEquip, ITeamChar, Element, TalentProperty, TalentType } from '@src/domain/constant'
import { Rotation, RotationLine } from '@src/domain/rotation'
import _ from 'lodash'
import { computeTeamStats } from '../computeStats'
import { buildWeaponConditionals } from '../conditionalSetup'
import { EnemyFormulaInput } from '../damageFormula'
import { AbilityRow, abilityRows, rowTotals, Totals, totalRows } from '../rowDamage'
import { layers, ResolvedSettings, resolveSettings, SettingSchema } from './settings'
import { ActiveSnapshot, effectOfKey, HeldSnapshots, SnapshotInput } from '../snapshots'

export interface RotationInput {
  team: ITeamChar[]
  artifacts: IArtifactEquip[]
  buildConditionals: () => any[] // fresh ones for each run
  schema: SettingSchema
  enemy: EnemyFormulaInput
  weakness: Element[]
  effectOrder?: string[]
}

export const ABILITY_GROUPS = [
  TalentType.BA,
  TalentType.SKILL,
  TalentType.ULT,
  TalentType.TALENT,
  TalentType.TECH,
  TalentType.SERVANT,
  TalentType.SERVANT_T,
]

/** Heals, shields and DoT ticks are no part of an action's damage. A detonation is. */
export const isDamageRow = (row: AbilityRow) => {
  if (row.kind !== 'hit') return true
  const { property, detonate, trueOf } = row.scaling
  const hit = trueOf?.hit || row.scaling
  if (property === TalentProperty.HEAL || property === TalentProperty.SHIELD) return false
  const tick = hit.property === TalentProperty.DOT || hit.property === TalentProperty.BREAK_DOT
  return !tick || !!(detonate || hit.detonate)
}

export interface LineResult {
  rows: { row: AbilityRow; ticked: boolean; totals: Totals }[]
  once: Totals
  total: Totals // times the line's count
  snapshots: LineSnapshot[] // the ones on for this line
}

export interface LineSnapshot extends ActiveSnapshot {
  since: number // the index of the earliest line whose cast still counts here
}

export const runSettings = (input: RotationInput, settings: ResolvedSettings, snapshots?: SnapshotInput) => {
  const weapons = buildWeaponConditionals(input.team, 0)
  return computeTeamStats({
    team: _.cloneDeep(input.team),
    artifacts: input.artifacts,
    conditionals: input.buildConditionals(),
    forms: _.cloneDeep(settings.forms),
    custom: _.cloneDeep(settings.custom),
    customDebuff: _.cloneDeep(settings.customDebuff),
    weakness: [...input.weakness],
    globalMod: { ...settings.globalMod },
    weaponConditionals: weapons.weaponConditionals,
    weaponTeamConditionals: weapons.weaponTeamConditionals,
    weaponAllyConditionals: weapons.weaponAllyConditionals,
    effectOrder: input.effectOrder,
    snapshots,
  })
}

export const calculateRotation = (input: RotationInput, rotation: Rotation) => {
  const selected = _.findIndex(input.team, (member) => !!member?.cId && member.cId === rotation.character)
  // lines with the same settings and held values share one engine run
  const runs = new Map<string, ReturnType<typeof computeTeamStats>>()
  let held: HeldSnapshots = {}
  let since: Record<string, number> = {} // the line that captured each held group
  // the settings each held effect was cast with, for those whose amount they change
  let used: Record<string, { reads: string[]; values: string }> = {}
  const settingsRead = (reads: string[], forms: any[]) =>
    JSON.stringify(_.map(forms, (form) => [_.pick(form, reads), _.pick(form?.memo, reads)]))

  const lines: LineResult[] = _.map(rotation.lines, (line: RotationLine, at: number) => {
    const empty: LineResult = { rows: [], once: [0, 0, 0], total: [0, 0, 0], snapshots: [] }
    if (selected < 0) return empty
    const settings = resolveSettings(input.schema, rotation.base, layers(rotation, line.state, line))
    const changed = _.keys(_.pickBy(used, ({ reads, values }) => settingsRead(reads, settings.forms) !== values))
    const recast = _.uniq([...(line.type === 'cast' ? _.compact([line.effect]) : []), ...changed])
    const id = JSON.stringify([settings, held, recast])
    if (!runs.has(id)) runs.set(id, runSettings(input, settings, { held, recast }))
    const result = runs.get(id)

    const next = result.snapshots.held
    since = _.mapValues(next, (_entries, key) =>
      key in held && !_.includes(recast, effectOfKey(key)) ? since[key] : at,
    )
    held = next
    used = _.fromPairs(
      _.map(_.filter(result.snapshots.on, 'reads'), ({ id, reads }) => [
        id,
        { reads, values: settingsRead(reads, settings.forms) },
      ]),
    )
    const snapshots = _.map(result.snapshots.on, (effect) => ({
      ...effect,
      since: _.min(_.values(_.pickBy(since, (_line, key) => effectOfKey(key) === effect.id))),
    }))
    if (line.type === 'cast') return { ...empty, snapshots }

    const context = {
      enemy: input.enemy,
      globalMod: settings.globalMod,
      team: result.finalStats as StatsObject[],
      levels: _.map(input.team, (member) => member?.level),
      selected,
      debuffs: result.debuffs,
    }
    const list = _.filter(abilityRows(result.finalStats[selected], line.group), isDamageRow)
    const once = totalRows(list, context, line.group, line.rows)
    return {
      rows: _.map(list, (row) => ({
        row,
        ticked: line.rows[row.key] ?? row.sum,
        totals: rowTotals(row, context, line.group),
      })),
      once,
      total: _.map(once, (value) => value * line.count) as Totals,
      snapshots,
    }
  })

  return {
    lines,
    total: _.map([0, 1, 2], (i) => _.sumBy(lines, (line) => line.total[i])) as Totals,
  }
}
