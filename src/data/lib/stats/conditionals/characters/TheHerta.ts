import { findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { Element, PathType, Stats, TalentType } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { theHertaText } from './text/TheHerta'

const hit = hitsFor(Element.ICE)

export default defineKit(
  '1401',
  'The Herta',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  theHertaText,
  ({ c, a, talents, team }) => {
    const eruditionCount = _.filter(team, (m) => findCharacter(m.cId)?.path === PathType.ERUDITION).length
    return {
      content: [
        {
          type: 'toggle',
          id: 'the_herta_skill',
          text: `Enhanced Skill`,
          short: talents.skill_alt.title,
          sub: 'Enhanced Skill',
          ...talents.skill_alt,
          show: true,
          default: true,
          sync: true,
        },
        {
          type: 'number',
          id: 'interpretation_c1_r',
          text: `Interpretation (Right)`,
          short: 'Interpretation: Right',
          sub: 'E1: Right target stacks',
          ...talents.c1,
          show: c >= 1,
          default: 1,
          min: 1,
          max: 42,
        },
        {
          type: 'number',
          id: 'interpretation',
          text: `Interpretation (Main)`,
          short: 'Interpretation',
          sub: 'Main target stacks',
          ...talents.talent,
          show: true,
          default: 26, // 1 from each enemy entering, 25 more at the start of a wave
          min: 1,
          max: 42,
        },
        {
          type: 'number',
          id: 'interpretation_c1_l',
          text: `Interpretation (Left)`,
          short: 'Interpretation: Left',
          sub: 'E1: Left target stacks',
          ...talents.c1,
          show: c >= 1,
          default: 1,
          min: 1,
          max: 42,
        },
        {
          type: 'toggle',
          id: 'the_herta_ult',
          text: `Ult ATK Bonus`,
          short: 'ATK Boost',
          sub: 'ATK+',
          ...talents.ult,
          show: true,
          default: true,
          duration: 3,
        },
        {
          type: 'toggle',
          id: 'the_herta_tech',
          text: `Technique ATK Bonus`,
          short: talents.technique.title,
          sub: 'ATK+',
          ...talents.technique,
          show: true,
          default: true,
          duration: 2,
        },
        {
          type: 'number',
          id: 'interpretation_a6',
          text: `Answer Stacks`,
          short: 'Answer',
          sub: 'Stacks: Ult DMG+',
          ...talents.a6,
          show: a.a6,
          default: 1,
          min: 1,
          max: 99,
        },
      ],
      hits: (form, { globalMod }) => {
        const additionalStackCount = _.head(
          _.sortBy([form.interpretation, form.interpretation_c1_l, form.interpretation_c1_r]).reverse(),
        )
        const stackCount =
          (c >= 1 ? form.interpretation + _.floor(additionalStackCount * 0.5) : form.interpretation) *
          (eruditionCount >= 2 ? 2 : 1)
        const enhancedSkill = percent(talents.skill_alt)
        const enhancedLastHit = percent(talents.skill_alt, 1) + stackCount * percent(talents.talent)
        const c6Scaling =
          globalMod.enemy_count >= 3 ? 1.4 : globalMod.enemy_count === 2 ? 2.5 : globalMod.enemy_count === 1 ? 4 : 0
        return {
          BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { energy: 20, sum: true })],
          SKILL_SCALING: form.the_herta_skill
            ? [
                hit(
                  TalentType.SKILL,
                  'Main Target',
                  [
                    { scaling: enhancedSkill, multiplier: Stats.ATK },
                    { scaling: enhancedSkill, multiplier: Stats.ATK },
                    { scaling: enhancedSkill, multiplier: Stats.ATK },
                    { scaling: enhancedLastHit, multiplier: Stats.ATK },
                  ],
                  20,
                  { sum: true, bonus: a.a2 && form.interpretation === 42 ? 0.5 : 0 },
                ),
                hit(
                  TalentType.SKILL,
                  'Adjacent',
                  [
                    { scaling: enhancedSkill, multiplier: Stats.ATK },
                    { scaling: enhancedSkill, multiplier: Stats.ATK },
                    { scaling: enhancedLastHit, multiplier: Stats.ATK },
                  ],
                  15,
                  { sum: false, bonus: a.a2 && form.interpretation === 42 ? 0.5 : 0 },
                ),
                hit(
                  TalentType.SKILL,
                  'Others',
                  [
                    { scaling: enhancedSkill, multiplier: Stats.ATK },
                    { scaling: enhancedLastHit, multiplier: Stats.ATK },
                  ],
                  10,
                  { sum: false, bonus: a.a2 && form.interpretation === 42 ? 0.5 : 0 },
                ),
                hit(TalentType.SKILL, 'Damage Per Hit', enhancedSkill, 5, {
                  sum: false,
                  bonus: a.a2 && form.interpretation === 42 ? 0.5 : 0,
                }),
                hit(TalentType.SKILL, 'Final Hit', enhancedLastHit, 5, {
                  sum: false,
                  bonus: a.a2 && form.interpretation === 42 ? 0.5 : 0,
                }),
              ]
            : [
                hit(
                  TalentType.SKILL,
                  'Main Target',
                  [
                    { scaling: percent(talents.skill), multiplier: Stats.ATK },
                    { scaling: percent(talents.skill), multiplier: Stats.ATK },
                    { scaling: percent(talents.skill), multiplier: Stats.ATK },
                  ],
                  15,
                  { sum: false },
                ),
                hit(
                  TalentType.SKILL,
                  'Adjacent',
                  [
                    { scaling: percent(talents.skill), multiplier: Stats.ATK },
                    { scaling: percent(talents.skill), multiplier: Stats.ATK },
                  ],
                  10,
                  { sum: false },
                ),
                hit(TalentType.SKILL, 'Others', percent(talents.skill), 5, { sum: false }),
                hit(TalentType.SKILL, 'Damage Per Hit', percent(talents.skill), 5, { sum: false }),
              ],
          ULT_SCALING: [
            hit(
              TalentType.ULT,
              'AoE',
              percent(talents.ult) + form.interpretation_a6 / 100 + (c >= 6 ? c6Scaling : 0),
              20,
              { sum: true },
            ),
          ],
        }
      },
      buffs: [
        {
          stat: Stats.P_ATK,
          name: `Ultimate`,
          value: percent(talents.ult, 1),
          when: (f) => f.the_herta_ult,
        },
        {
          stat: Stats.P_ATK,
          name: `Technique`,
          value: 0.6,
          when: (f) => f.the_herta_tech,
        },
        {
          stat: Stats.P_SPD,
          name: `Eidolon 4`,
          value: 0.12,
          when: () => c >= 4,
        },
        {
          stat: Stats.CRIT_DMG,
          name: `Ascension 4 Passive`,
          value: 0.8,
          when: () => a.a4 && eruditionCount >= 2,
          to: 'team',
        },
        {
          stat: StatsObjectKeys.ICE_RES_PEN,
          name: `Eidolon 6`,
          value: 0.2,
          when: () => c >= 6,
        },
        { flag: StatsObjectKeys.SKILL_ALT, when: (f) => f.the_herta_skill },
        {
          stat: Stats.P_SPD,
          name: `Eidolon 4`,
          value: 0.12,
          when: (_f, x) => c >= 4 && x.PATH === PathType.ERUDITION,
          to: 'others',
        },
      ],
    }
  },
)
