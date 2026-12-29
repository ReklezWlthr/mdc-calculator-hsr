/*
 * Which of its caster's abilities triggers each held buff, from the kit's own text. A rotation line using that ability
 * triggers the buff as a buff trigger line would. An empty list is a buff that no ability casts, such as one that
 * follows a Weakness Break: only a buff trigger line triggers those again.
 */
import { TalentType } from '@src/domain/constant'
import _ from 'lodash'

export const CAST_BY: Record<string, TalentType[]> = {
  '1101:kit:ultimate': [TalentType.ULT], // Bronya
  '1110:kit:skill': [TalentType.SKILL], // Lynx
  '1202:kit:benediction': [TalentType.SKILL], // Tingyun
  '1212:kit:talent': [TalentType.SKILL, TalentType.ULT], // Jingliu before her buff: every attack while enhanced
  '1215:kit:ult': [TalentType.ULT], // Hanya
  '1225:kit:a6': [], // Fugue: a Weakness Break
  '1306:kit:skill': [TalentType.SKILL], // Sparkle
  '1313:kit:the_beatified': [TalentType.ULT], // Sunday
  '1317:kit:a6': [], // Rappa before her buff: a Weakness Break
  '1321:kit:a2': [], // The Dahlia: entering combat, or being healed or shielded
  '1413:kit:skill': [TalentType.SKILL], // Evernight
  '1414:kit:bondmate': [TalentType.SKILL], // Dan Heng • Permansor Terrae
  '1415:kit:ode': [TalentType.SERVANT], // Cyrene: Demiurge's Memosprite Skill
  '1512:kit:vibes': [], // Robin • Summeretto: an ally attacking, healing or shielding
  '1515:kit:atk': [TalentType.SKILL], // Astra Yao
}

/** The held buffs a character triggers by using an ability. */
export const castBy = (cId: string, group: TalentType): string[] =>
  _.filter(_.keys(CAST_BY), (id) => id.split(':')[0] === cId && _.includes(CAST_BY[id], group))
