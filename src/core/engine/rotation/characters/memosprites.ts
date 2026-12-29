/*
 * Which memosprites are on the field, line by line, for heals on all allies. See section 12.1 of
 * docs/specs/2026-12-27-rotation-design.md.
 */
import { ITeamChar, TalentType } from '@src/domain/constant'
import { Rotation, RotationLine } from '@src/domain/rotation'
import _ from 'lodash'
import { techniqueKey } from '../modifiers'

const { SKILL, ULT, SERVANT, SERVANT_T } = TalentType

interface Sprite {
  summons: TalentType[]
  start?: boolean // on the field as the battle starts
  technique?: boolean // so is this one, if the Technique is used
  away?: boolean // counted only once summoned, even in a rotation that never summons it
  leaves?: (line: RotationLine, form: Record<string, any>) => boolean
  ended?: string // the buff whose running out takes it along
}

/** The memosprites Hyacine can heal, Little Ica apart, by who summons them. */
const SPRITES: Record<string, Sprite> = {
  '1402': { summons: [SKILL, ULT], technique: true, ended: '1402:supreme_stance' },
  // most players detonate Netherwing at once, which its Talent's line stands for
  '1407': {
    summons: [ULT],
    technique: true,
    away: true,
    leaves: (line) => line.group === SERVANT_T,
    ended: '1407:dead_dragon',
  },
  // Evey's Memosprite Skill spends her once it is enhanced
  '1413': {
    summons: [SKILL, ULT],
    start: true,
    leaves: (line, form) => line.group === SERVANT && form?.memoria >= 16,
  },
  '1415': { summons: [ULT] },
  '1512': { summons: [SKILL] },
  '8007': { summons: [SKILL, ULT] },
}

const uses = (line: RotationLine, cId: string) => !line.type && line.count > 0 && line.character === cId

/** Who has a memosprite on the field, line by line. */
export const spriteField = (team: ITeamChar[], rotation: Rotation) => {
  const members = _.filter(_.compact(_.map(team, 'cId')), (cId) => !!SPRITES[cId])
  const field = new Set(
    _.filter(members, (cId) => {
      const { start, technique, away, summons } = SPRITES[cId]
      if (start || (technique && rotation.normal[techniqueKey(cId)] !== false)) return true
      // one the rotation never summons is taken to be there all along
      return !away && !_.some(rotation.lines, (line) => uses(line, cId) && _.includes(summons, line.group))
    }),
  )
  return {
    /** As a line begins: what it ends is gone, and a memosprite acting on it is there. */
    enter: (line: RotationLine) => {
      _.forEach(members, (cId) => {
        if (_.includes(line.ended, SPRITES[cId].ended)) field.delete(cId)
        if (uses(line, cId) && _.includes([SERVANT, SERVANT_T], line.group)) field.add(cId)
      })
    },
    /** Once the line is done: what it summons arrives, and what it spends leaves. */
    leave: (line: RotationLine, form: Record<string, any>) => {
      const cId = line.character
      if (!_.includes(members, cId) || !uses(line, cId)) return
      if (_.includes(SPRITES[cId].summons, line.group)) field.add(cId)
      if (SPRITES[cId].leaves?.(line, form)) field.delete(cId)
    },
    present: () => _.filter(members, (cId) => field.has(cId)),
  }
}
