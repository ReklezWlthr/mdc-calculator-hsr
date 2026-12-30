import { findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { Element, Stats, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, flat, percent, hitsFor, shield, heal } from '../kit'
import { pmcText } from './text/PMC'

const hit = hitsFor(Element.FIRE)

export default defineKit(
  '8003',
  'Trailblazer',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  pmcText,
  ({ c, a, talents, team }) => {
    const names = _.map(team, (item) => findCharacter(item?.cId)?.name)
    return {
      content: [
        {
          type: 'number',
          id: 'pmc_enhance',
          text: `Enhanced Basic ATK`,
          short: talents.talent.title,
          sub: 'Enhanced Basic ATK',
          ...talents.talent,
          show: true,
          default: true,
          unique: true,
          sync: true,
        },
        {
          type: 'toggle',
          id: 'pmc_skill',
          text: `Skill DMG Reduction`,
          short: talents.skill.title,
          sub: 'DMG Reduction+',
          ...talents.skill,
          show: true,
          default: true,
          duration: 1,
        },
        {
          type: 'toggle',
          id: 'pmc_taunt',
          text: `PMC Skill Taunt`,
          short: talents.skill.title,
          sub: 'Enemy Taunted',
          ...talents.skill,
          show: true,
          default: true,
          duration: 1,
          debuff: true,
          chance: { base: 1, fixed: false },
        },
        {
          type: 'toggle',
          id: 'pmc_a2',
          text: `A2 Team DMG Reduction`,
          short: talents.a2.title,
          sub: 'Allies: DMG Reduction+',
          ...talents.a2,
          show: a.a2,
          default: true,
          duration: 1,
        },
        {
          type: 'toggle',
          id: 'pmc_a6',
          text: `A6 Shielded ATK Bonus`,
          short: talents.a6.title,
          sub: 'Shielded: ATK+',
          ...talents.a6,
          show: a.a6,
          default: true,
        },
        {
          type: 'number',
          id: 'pmc_c6',
          text: `E6 DEF Bonus Stacks`,
          short: talents.c6.title,
          sub: 'E6, Stacks: DEF+',
          ...talents.c6,
          show: c >= 6,
          default: 3,
          min: 0,
          max: 3,
        },
      ],
      teammate: ['pmc_a2', 'pmc_taunt'],
      hits: (form) => {
        const c1Scaling = c >= 1 ? [{ scaling: 0.25 * (form.pmc_enhance ? 2 : 1), multiplier: Stats.DEF }] : []
        return {
          ULT_SCALING: [
            hit(
              TalentType.ULT,
              'AoE',
              [
                { scaling: percent(talents.ult), multiplier: Stats.ATK },
                { scaling: percent(talents.ult, 1), multiplier: Stats.DEF },
              ],
              20,
              { sum: true },
            ),
          ],
          TALENT_SCALING: [
            shield('AoE Shield', [{ scaling: percent(talents.talent) + (c >= 2 ? 0.02 : 0), multiplier: Stats.DEF }], {
              flat: flat(talents.talent, 1) + (c >= 2 ? 27 : 0),
              sum: true,
            }),
          ],
          TECHNIQUE_SCALING: [
            shield('AoE Shield', [{ scaling: 0.3, multiplier: Stats.DEF }], { flat: 384, sum: true }),
          ],
          BASIC_SCALING: [
            ...(form.pmc_enhance
              ? [
                  hit(
                    TalentType.BA,
                    'Main Target',
                    [{ scaling: percent(talents.normal_alt), multiplier: Stats.ATK }, ...c1Scaling],
                    20,
                    { sum: true, hitSplit: [0.5, 0.5] },
                  ),
                  hit(
                    TalentType.BA,
                    'Adjacent',
                    [{ scaling: percent(talents.normal_alt, 1), multiplier: Stats.ATK }, ...c1Scaling],
                    10,
                  ),
                ]
              : [
                  hit(
                    TalentType.BA,
                    'Single Target',
                    [{ scaling: percent(talents.normal), multiplier: Stats.ATK }, ...c1Scaling],
                    10,
                    { sum: true },
                  ),
                ]),
            ...(a.a4 && form.pmc_enhance ? [heal('Healing', [{ scaling: 0.05, multiplier: Stats.HP }])] : []),
          ],
        }
      },
      buffs: [
        {
          stat: StatsObjectKeys.DMG_REDUCTION,
          name: 'Ascension 2 Passive',
          value: 0.15,
          when: (f) => f.pmc_a2,
          to: 'team',
        },
        {
          stat: StatsObjectKeys.DMG_REDUCTION,
          name: 'Skill',
          value: percent(talents.skill),
          when: (f) => f.pmc_skill,
        },
        {
          stat: Stats.P_ATK,
          name: 'Ascension 6 Passive',
          value: 0.15,
          when: (f) => f.pmc_a6,
        },
        {
          stat: Stats.P_DEF,
          name: 'Eidolon 6',
          value: (f) => 0.1 * f.pmc_c6,
          when: (f) => f.pmc_c6,
        },
        { when: (f) => f.pmc_taunt, debuff: DebuffTypes.OTHER },
        { flag: StatsObjectKeys.BA_ALT, when: (f) => f.pmc_enhance },
      ],
    }
  },
)
