import { output } from '@src/domain/stats'
import { findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { lukaText } from './text/Luka'

const hit = hitsFor(Element.PHYSICAL)

export default defineKit(
  '1111',
  'Luka',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  lukaText,
  ({ c, a, talents, team, index }) => {
    const names = _.map(team, (item) => findCharacter(item?.cId)?.name)
    return {
      content: [
        {
          type: 'number',
          id: 'fighting_will',
          text: `Fighting Will`,
          short: 'Fighting Will',
          sub: 'Stacks: ATK+',
          ...talents.skill,
          show: true,
          default: 1,
          min: 0,
          max: 4,
          unique: true,
        },
        {
          type: 'toggle',
          id: 'luka_enhance',
          text: `Enhanced Basic ATK`,
          short: 'Sky-Shatter Fist',
          sub: 'Enhanced Basic ATK',
          ...talents.talent,
          show: true,
          default: true,
          unique: true,
          sync: true,
        },
        {
          type: 'toggle',
          id: 'luka_ult',
          text: `Ult Vulnerability`,
          short: talents.ult.title,
          sub: 'Vulnerability+',
          ...talents.ult,
          show: true,
          default: true,
          debuff: true,
          chance: { base: 1, fixed: false },
          duration: 3,
        },
        {
          type: 'toggle',
          id: 'luka_bleed',
          text: `Skill Bleed`,
          short: talents.skill.title,
          sub: 'Bleed DoT',
          ...talents.skill,
          show: true,
          default: true,
          debuff: true,
          chance: { base: 1, fixed: false },
          duration: 3,
          debuffElement: Element.PHYSICAL,
        },
        {
          type: 'toggle',
          id: 'luka_c1',
          text: `E1 DMG Bonus`,
          short: talents.c1.title,
          sub: 'E1: DMG+',
          ...talents.c1,
          show: c >= 1,
          default: true,
          duration: 2,
        },
        {
          type: 'number',
          id: 'luka_c6',
          text: `Direct Punch Unleashed`,
          short: talents.c6.title,
          sub: 'E6, Punches: Bleed DMG+',
          ...talents.c6,
          show: c >= 6,
          default: 3,
          min: 3,
        },
      ],
      teammate: ['luka_ult', 'luka_bleed'],
      hits: (form) => {
        const bleed = hit(TalentType.NONE, 'Bleed DMG', [{ scaling: 0.24, multiplier: Stats.EHP }], 0, {
          property: TalentProperty.DOT,
          cap: { scaling: percent(talents.skill, 1), multiplier: Stats.ATK },
          chance: { base: 1, fixed: false },
          debuffElement: Element.PHYSICAL,
        })
        return {
          SKILL_SCALING: [
            hit(TalentType.SKILL, 'Single Target', percent(talents.skill), 20, { sum: true }),
            ...(form.luka_bleed ? [bleed] : []),
          ],
          ULT_SCALING: [hit(TalentType.ULT, 'Single Target', percent(talents.ult, 1), 30, { sum: true })],
          TECHNIQUE_SCALING: [
            hit(TalentType.TECH, 'Random Target', 0.5, 20, { sum: true }),
            ...(form.luka_bleed ? [bleed] : []),
          ],
          BASIC_SCALING: form.luka_enhance
            ? [
                hit(
                  TalentType.BA,
                  'Total Direct Punch DMG',
                  [{ scaling: percent(talents.normal_alt), hits: 3, multiplier: Stats.ATK }],
                  10,
                  { sum: !a.a6, hitSplit: [1 / 3, 1 / 3, 1 / 3] },
                ),
                hit(TalentType.BA, 'Direct Punch DMG', percent(talents.normal_alt), 10 / 3),
                hit(TalentType.BA, 'Rising Uppercut DMG', percent(talents.normal_alt, 1), 10, { sum: true }),
              ]
            : [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
          DOT_SCALING: form.luka_bleed
            ? [
                {
                  ...bleed,
                  overrideIndex: index,
                  dotType: DebuffTypes.BLEED,
                },
              ]
            : [],
        }
      },
      buffs: [
        {
          stat: StatsObjectKeys.VULNERABILITY,
          name: 'Ultimate',
          value: percent(talents.ult),
          when: (f) => f.luka_ult,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        {
          stat: Stats.ALL_DMG,
          name: `Eidolon 1`,
          value: 0.15,
          when: (f) => f.luka_c1,
        },
        {
          stat: Stats.P_ATK,
          name: `Eidolon 4`,
          value: (f) => 0.05 * f.fighting_will,
          when: (f) => f.fighting_will && c >= 4,
        },
        { flag: StatsObjectKeys.BA_ALT, when: (f) => f.luka_enhance },
        { when: (f) => f.luka_bleed, debuff: DebuffTypes.BLEED },
      ],
      self: (base, form, { debuffs }) => {
        if (a.a6 && form.luka_enhance) {
          base.BASIC_SCALING.unshift(
            hit(
              TalentType.BA,
              'Max A6 Direct Punch DMG',
              [{ scaling: percent(talents.normal_alt), hits: 6, multiplier: Stats.ATK }],
              10,
              { sum: true, hitSplit: Array(6).fill(1 / 6), chance: { base: 0.5 ** 3, fixed: true } },
            ),
          )
        }
      },
      post: (base, form) => {
        if (form.luka_enhance)
          base.CALLBACK.push(
            output((x, d, w, all) => {
              const bleed = _.filter(
                _.flatMap(all, (item) => item.DOT_SCALING),
                (item) => _.includes([DebuffTypes.BLEED, DebuffTypes.DOT], item.dotType),
              )
              x.BASIC_SCALING.push(
                ..._.map(bleed, (item, i) => ({
                  ...item,
                  chance: undefined,
                  name: `${names?.[item.overrideIndex]}'s ${item.name}`.replace('DMG', 'Detonation'),
                  ofOriginal: percent(talents.talent) + form.luka_c6 * 0.08,
                  sum: true,
                  detonate: true,
                })),
              )
              return x
            }),
          )
      },
    }
  },
)
