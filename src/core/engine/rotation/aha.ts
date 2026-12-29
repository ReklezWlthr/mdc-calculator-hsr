/*
 * Lines the whole team takes part in. An Aha Instant is one line in a rotation and one Elation Skill per character to
 * the engine; an enemy turn is one line and each character's ticks. Both are expanded before the calculation and folded
 * back after it. See sections 4.1 and 11 of docs/specs/2026-12-27-rotation-design.md.
 */
import { ITeamChar, TalentProperty, TalentType } from '@src/domain/constant'
import { RotationLine } from '@src/domain/rotation'
import _ from 'lodash'
import type { LineResult } from './calculate'
import { formKey } from './settings'

export const AHA = '1511'
const AHA_TOTAL = formKey(AHA, false, 'aha_elation_total')
// a large figure to work from, as the formula does not keep very small DMG in proportion
const UNIT = 1e6
const AHA_TRUE_ROW = 'Main Target - True DMG'

type Totals = LineResult['once']
const add = (list: Totals[]) => _.map([0, 1, 2], (i) => _.sumBy(list, (totals) => totals[i])) as Totals

/** Who takes part, in the order they act: lowest Participant ID first, and Aha after everyone. */
export const participantsOf = (team: ITeamChar[], conditionals: any[]): string[] => {
  const order = (cId: string, slot: number): number =>
    cId === AHA ? Infinity : conditionals[slot]?.talents?.summon_skill?.participantId
  return _.map(
    _.sortBy(
      _.filter(
        _.map(team, (member, slot) => ({ cId: member?.cId, at: member?.cId ? order(member.cId, slot) : undefined })),
        (item) => item.at !== undefined,
      ),
      'at',
    ),
    'cId',
  ) as string[]
}

export interface Expanded {
  lines: RotationLine[]
  from: number[] // the line each one came from
}

/** The rows ticked or unticked for one character, without the character in front. */
const rowsOf = (line: RotationLine, cId: string) =>
  _.mapKeys(
    _.pickBy(line.rows, (_v, key) => key.startsWith(`${cId}:`)),
    (_v, key) => key.slice(cId.length + 1),
  )

export const expandInstants = (lines: RotationLine[], participants: string[], members: string[]): Expanded => {
  const expanded = _.map(lines, (line) => {
    if (line.type === 'dot' && members.length)
      return _.map(members, (cId, i): RotationLine => ({
        ...line,
        id: `${line.id}~${cId}`,
        character: cId,
        rows: rowsOf(line, cId),
        ended: i ? undefined : line.ended,
      }))
    if (line.type !== 'aha') return [line]
    // with no one to take part, the line stays in its place and counts nothing
    if (!participants.length) return [{ ...line, type: undefined, character: undefined, ended: undefined }]
    return _.map(participants, (cId, i): RotationLine => ({
      id: `${line.id}~${cId}`,
      character: cId,
      group: TalentType.SERVANT,
      count: line.count,
      state: line.state,
      // Aha's True DMG is worked out for a set total here, and scaled once the Instant's total is known
      changes: cId === AHA ? { ...line.changes, [AHA_TOTAL]: UNIT } : line.changes,
      rows: rowsOf(line, cId),
      ended: i ? undefined : line.ended,
    }))
  })
  return { lines: _.flatten(expanded), from: _.flatMap(expanded, (group, at) => _.map(group, () => at)) }
}

/** What the counted rows add up to that is True DMG: rows sharing a key count once, the later one. */
const trueOnce = (result: LineResult): Totals =>
  _.map([0, 1, 2], (i) => {
    const byKey: Record<string, number> = {}
    _.forEach(result.rows, ({ row, ticked, totals }) => {
      if (!totals[i]) return
      const isTrue = row.kind !== 'bonusSuperBreak' && row.scaling.property === TalentProperty.TRUE
      byKey[row.key] = ticked && isTrue ? totals[i] : 0
    })
    return _.sum(_.values(byKey))
  }) as Totals

/** Gives Aha's True DMG its share of everything else dealt in the Instant, their own hit included. */
const shareOfInstant = (aha: LineResult, others: LineResult[], slot: number, count: number): LineResult => {
  const dealt = add(
    _.map([...others, aha], (result) => {
      const excluded = trueOnce(result)
      return _.map(result.once, (value, i) => value - excluded[i]) as Totals
    }),
  )
  const own = _.find(aha.rows, ({ row }) => row.key === AHA_TRUE_ROW)
  if (!own) return aha
  const scaled = _.map(own.totals, (value, i) => (value * dealt[i]) / UNIT) as Totals
  const gain = _.map(scaled, (value, i) => (own.ticked ? value - own.totals[i] : 0)) as Totals
  const plus = (totals: Totals, times: number) =>
    _.map([0, 1, 2], (i) => (totals?.[i] || 0) + gain[i] * times) as Totals
  return {
    ...aha,
    rows: _.map(aha.rows, (item) => (item === own ? { ...item, totals: scaled } : item)),
    once: plus(aha.once, 1),
    total: plus(aha.total, count),
    dealt: { ...aha.dealt, [slot]: plus(aha.dealt[slot], count) },
  }
}

/** One result for a team line, from those of everyone in it. */
const foldParts = (parts: LineResult[], cIds: string[], team: ITeamChar[], line: RotationLine): LineResult => {
  const isDot = line.type === 'dot'
  const last = cIds.indexOf(AHA)
  // only an Instant has Aha's True DMG to share out, and there they are last
  if (!isDot && last >= 0)
    parts = [
      ...parts.slice(0, last),
      shareOfInstant(
        parts[last],
        parts.slice(0, last),
        _.findIndex(team, (member) => member?.cId === AHA),
        line.count,
      ),
    ]
  const snapshots = _.flatMap(parts, 'snapshots') as LineResult['snapshots']
  // an enemy turn is only about those with something ticking on the enemy, so that no one else's buffs or name show on it
  const inIt = isDot ? _.filter(parts, (part) => !!part.rows.length) : parts
  const theirs = _.flatMap(inIt, 'snapshots') as LineResult['snapshots']
  return {
    rows: _.flatMap(parts, (part, i) => _.map(part.rows, (item) => ({ ...item, cId: cIds[i] }))),
    once: add(_.map(parts, 'once')),
    total: add(_.map(parts, 'total')),
    dealt: _.mapValues(
      _.groupBy(
        _.flatMap(parts, (part) => _.toPairs(part.dealt)),
        '0',
      ),
      (items) => add(_.map(items, '1') as Totals[]),
    ),
    casts: {
      cast: _.uniqBy(
        _.flatMap(parts, (part) => part.casts.cast),
        'id',
      ),
      // a tick has no order within it, so anyone's can be marked as run out
      on: isDot
        ? _.uniqBy(
            _.flatMap(parts, (part) => part.casts.on),
            'id',
          )
        : parts[0].casts.on,
    },
    // before anything in the Instant is cast, which the line's own changes sit on
    normal: parts[0].normal,
    punchline: parts[0].punchline,
    // the latest of each, keeping why it was triggered if anyone in the Instant did
    snapshots: _.map(_.groupBy(snapshots, 'id'), (items) => {
      const shown = _.filter(theirs, { id: items[0].id })
      return {
        ...((isDot && _.find(shown, 'matters')) || _.last(shown) || _.last(items)),
        reason: _.find(items, 'reason')?.reason,
        matters: _.some(shown, 'matters'),
        castHere: _.some(items, 'castHere'),
      }
    }),
    members: _.compact(_.map(parts, (part, i) => _.includes(inIt, part) && { cId: cIds[i], total: part.total })),
  }
}

export const foldInstants = (
  results: LineResult[],
  { lines, from }: Expanded,
  original: RotationLine[],
  team: ITeamChar[],
): LineResult[] => {
  // held buffs name the line they are from by its number among the lines that were asked about
  const renumbered = _.map(results, (result) => ({
    ...result,
    snapshots: _.map(result.snapshots, (effect) => ({ ...effect, since: from[effect.since] })),
  }))
  return _.map(original, (line, at) => {
    const indexes = _.filter(_.range(lines.length), (i) => from[i] === at)
    const parts = _.map(indexes, (i) => renumbered[i])
    if ((line.type !== 'aha' && line.type !== 'dot') || !lines[indexes[0]].character) return parts[0]
    return foldParts(
      parts,
      _.map(indexes, (i) => lines[i].character),
      team,
      line,
    )
  })
}
