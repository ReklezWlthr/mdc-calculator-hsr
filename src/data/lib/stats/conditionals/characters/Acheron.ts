import { findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { Element, PathType, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, percent, hitsFor } from '../kit'
import { acheronText } from './text/Acheron'

const hit = hitsFor(Element.LIGHTNING)

export default defineKit(
  '1308',
  'Acheron',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  acheronText,
  ({ c, a, talents, team, exToggled }) => {
    const nihilCount = _.min([
      _.filter(team, (item) => findCharacter(item.cId)?.path === PathType.NIHILITY).length - 1,
      2,
    ])
    const baseCount = c >= 2 ? 0 : 1
    const ofOriginal = nihilCount >= baseCount + 1 ? 1.6 : nihilCount >= baseCount ? 1.15 : undefined
    return {
      content: [
        {
          type: 'number',
          id: 'crimson_knot',
          text: `Crimson Knot Stacks`,
          short: 'Crimson Knot',
          sub: 'Stacks: Ult hits+',
          ...talents.talent,
          show: true,
          debuff: true,
          default: 9,
          min: 0,
          max: 9,
        },
        {
          type: 'number',
          id: 'arch_a6',
          text: `A6 DMG Bonus Stacks`,
          short: 'Thunder Core',
          sub: 'Stacks: DMG+',
          ...talents.a6,
          show: a.a6,
          default: 3,
          min: 0,
          max: 3,
          duration: 3,
        },
        {
          type: 'toggle',
          id: 'arch_c4',
          reapplies: c >= 4,
          text: `E4 Ult Vulnerability`,
          short: 'Ultimate DMG Vulnerability',
          sub: 'E4: Ult Vulnerability+',
          ...talents.c4,
          show: c >= 4,
          default: true,
          debuff: true,
        },
      ],
      hits: (form) => {
        const r1 = percent(talents.ult, 3) * _.min([form.crimson_knot + (form.crimson_knot > 0), 4])
        const r2 =
          percent(talents.ult, 3) * _.min([_.max([form.crimson_knot - 3 + Number(form.crimson_knot > 3), 0]), 4])
        const r3 =
          percent(talents.ult, 3) * _.min([_.max([form.crimson_knot - 6 + Number(form.crimson_knot > 6), 0]), 4])
        const ra = _.sum([r1, r2, r3])
        const rs1 = form.crimson_knot > 0 ? [hit(TalentType.ULT, 'Rainblade AoE [1]', r1, 5, { ofOriginal })] : []
        const rs2 = form.crimson_knot > 3 ? [hit(TalentType.ULT, 'Rainblade AoE [2]', r2, 5, { ofOriginal })] : []
        const rs3 = form.crimson_knot > 6 ? [hit(TalentType.ULT, 'Rainblade AoE [3]', r3, 5, { ofOriginal })] : []
        const trs =
          form.crimson_knot > 0
            ? [hit(TalentType.ULT, 'Total Rainblade AoE', ra, 5 * _.ceil(form.crimson_knot / 3), { ofOriginal })]
            : []
        // E6: Basic ATK and Skill DMG is also considered Ultimate DMG
        const alsoType = c >= 6 ? TalentType.ULT : undefined
        return {
          BASIC_SCALING: [
            hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, {
              alsoType,
              ofOriginal,
              sum: true,
            }),
          ],
          SKILL_SCALING: [
            hit(TalentType.SKILL, 'Main Target', percent(talents.skill), 20, {
              alsoType,
              ofOriginal,
              sum: true,
              hitSplit: [0.1, 0.1, 0.1, 0.7],
            }),
            hit(TalentType.SKILL, 'Adjacent', percent(talents.skill, 1), 10, {
              alsoType,
              ofOriginal,
              hitSplit: [0.1, 0.1, 0.1, 0.7],
            }),
          ],
          TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 2, 20, { sum: true, eachWave: true })],
          TALENT_SCALING: [
            ...(exToggled
              ? [
                  hit(TalentType.ULT, 'Affinitive Eidolon - AoE', 3, 0, {
                    property: TalentProperty.FUA,
                    ofOriginal,
                    sum: true,
                  }),
                  hit(TalentType.ULT, 'Affinitive Eidolon - Bounce', 0.8, 0, {
                    property: TalentProperty.FUA,
                    ofOriginal,
                    sum: false,
                  }),
                  hit(
                    TalentType.ULT,
                    'Affinitive Eidolon - Total Single Target',
                    [
                      { scaling: 3, multiplier: Stats.ATK },
                      { scaling: 0.8, hits: 6, multiplier: Stats.ATK },
                    ],
                    0,
                    { property: TalentProperty.FUA, ofOriginal, sum: true },
                  ),
                ]
              : []),
          ],
          ULT_SCALING: [
            ...[
              hit(TalentType.ULT, 'Rainblade Main', percent(talents.ult, 2), 5, { ofOriginal, hitSplit: [0.5, 0.5] }),
              ...rs1,
              ...rs2,
              ...rs3,
              hit(
                TalentType.ULT,
                'Total Rainblade Main',
                percent(talents.ult, 2) * 3 + ra,
                5 * (3 + _.ceil(form.crimson_knot / 3)),
                { ofOriginal, sum: true },
              ),
              ...trs,
              hit(TalentType.ULT, 'Stygian Resurge', percent(talents.ult, 5), 5, {
                ofOriginal,
                sum: true,
                hitSplit: [0.1, 0.9],
              }),
            ],
            ...(a.a6
              ? [
                  hit(
                    TalentType.ULT,
                    'Total Thunder Core DMG',
                    [{ scaling: 0.25, hits: 6, multiplier: Stats.ATK }],
                    0,
                    { ofOriginal, sum: true },
                  ),
                ]
              : []),
          ],
        }
      },
      buffs: [
        {
          stat: StatsObjectKeys.ULT_RES_PEN,
          name: `Talent`,
          value: percent(talents.talent),
          when: () => true,
        },
        {
          stat: Stats.ALL_DMG,
          name: `Ascension 6 Passive`,
          value: (f) => 0.3 * f.arch_a6,
          when: (f) => f.arch_a6,
        },
        {
          stat: StatsObjectKeys.ULT_RES_PEN,
          name: `Eidolon 6`,
          value: 0.2,
          when: () => c >= 6,
        },
        {
          stat: Stats.CRIT_RATE,
          name: `Eidolon 1`,
          value: 0.18,
          // late, so debuffs from every slot are counted
          when: (_f, _x, { debuffs }) => c >= 1 && _.sumBy(debuffs, (item) => item.count) >= 1,
          at: 'late',
        },
        {
          stat: StatsObjectKeys.ADD_DEBUFF,
          name: 'Crimson Knot',
          when: (f) => f.crimson_knot,
          debuff: DebuffTypes.OTHER,
          to: 'team',
        },
        {
          stat: StatsObjectKeys.ULT_VUL,
          name: `Eidolon 4`,
          value: 0.08,
          when: (f) => f.arch_c4,
          debuff: DebuffTypes.OTHER,
          to: 'team',
        },
      ],
    }
  },
)
