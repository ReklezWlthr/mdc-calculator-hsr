import { output } from '@src/domain/stats'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, percent, hitsFor, heal } from '../kit'
import { bladeBText } from './text/Blade_B'

const hit = hitsFor(Element.WIND, Stats.HP)

export default defineKit(
  '1205',
  'Blade',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  bladeBText,
  ({ c, a, level, talents }) => {
    const { basic } = level

    return {
      content: [
        {
          type: 'toggle',
          id: 'hellscape',
          unique: true,
          text: `Hellscape`,
          short: 'Hellscape',
          sub: 'DMG+, Enhanced Basic ATK',
          ...talents.skill,
          show: true,
          default: true,
          duration: 3,
          sync: true,
        },
        {
          type: 'number',
          id: 'blade_c4',
          text: `E4 HP Bonus Stacks`,
          short: talents.c4.title,
          sub: 'E4, Stacks: Max HP+',
          ...talents.c4,
          show: c >= 4,
          default: 0,
          min: 0,
          max: 2,
        },
        {
          type: 'number',
          id: 'blade_hp_loss',
          text: `Total HP Loss Per Ult`,
          short: talents.ult.title,
          sub: 'Total HP lost: Ult DMG+',
          ...talents.ult,
          show: true,
          default: 0,
          min: 0,
          unique: true,
        },
        {
          type: 'toggle',
          id: 'blade_a2',
          text: `Current HP <= 50%`,
          short: talents.a2.title,
          sub: 'HP ≤50%: Incoming Healing+',
          ...talents.a2,
          show: a.a2,
          default: true,
        },
      ],
      hits: (form, { broken }) => ({
        TALENT_SCALING: [
          hit(
            TalentType.ULT,
            'AoE',
            [
              { scaling: percent(talents.talent), multiplier: Stats.ATK },
              { scaling: percent(talents.talent, 1) + (c >= 6 ? 0.5 : 0), multiplier: Stats.HP },
            ],
            20,
            { sum: true, hitSplit: [0.33, 0.33, 0.34] },
          ),
          heal('Healing', [{ scaling: 0.25, multiplier: Stats.HP }]),
        ],
        TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 0.4, 20, { sum: true })],
        BASIC_SCALING: [
          ...(form.hellscape
            ? [
                hit(
                  TalentType.BA,
                  'Main Target',
                  [
                    { scaling: percent(talents.normal_alt), multiplier: Stats.ATK },
                    { scaling: calcScaling(0.5, 0.1, basic, 'linear'), multiplier: Stats.HP },
                  ],
                  20,
                  { sum: true, hitSplit: [0.5, 0.5] },
                ),
                hit(
                  TalentType.BA,
                  'Adjacent',
                  [
                    { scaling: percent(talents.normal_alt, 2), multiplier: Stats.ATK },
                    { scaling: percent(talents.normal_alt), multiplier: Stats.HP },
                  ],
                  10,
                ),
              ]
            : [
                hit(
                  TalentType.BA,
                  'Single Target',
                  [{ scaling: calcScaling(0.5, 0.1, basic, 'linear'), multiplier: Stats.ATK }],
                  10,
                  { sum: true, hitSplit: [0.5, 0.5] },
                ),
              ]),
          ...(a.a4 && broken && form.hellscape
            ? [heal('Healing', [{ scaling: 0.05, multiplier: Stats.HP }], { flat: 100 })]
            : []),
        ],
      }),
      buffs: [
        {
          stat: StatsObjectKeys.I_HEAL,
          name: 'Ascension 2 Passive',
          value: 0.2,
          when: (f) => f.blade_a2,
        },
        {
          stat: StatsObjectKeys.TALENT_DMG,
          name: 'Ascension 6 Passive',
          value: 0.2,
          when: () => a.a6,
        },
        {
          stat: Stats.P_HP,
          name: 'Eidolon 4',
          value: (f) => 0.2 * f.blade_c4,
          when: (f) => f.blade_c4,
        },
        { flag: StatsObjectKeys.BA_ALT, when: (f) => f.hellscape },
        { stat: Stats.ALL_DMG, name: 'Skill', value: percent(talents.skill), when: (f) => f.hellscape },
        { stat: Stats.CRIT_RATE, name: 'Eidolon 2', value: 0.15, when: (f) => f.hellscape && c >= 2 },
      ],
      post: (base, form) => {
        base.CALLBACK.push(
          output((x) => {
            const loss = _.min([form.blade_hp_loss, x.getHP() * 0.9])
            base.ULT_SCALING = [
              hit(
                TalentType.ULT,
                'Main Target',
                [
                  { scaling: percent(talents.ult), multiplier: Stats.ATK },
                  { scaling: percent(talents.ult, 1), multiplier: Stats.HP },
                ],
                20,
                { flat: (percent(talents.ult, 1) + (c >= 1 ? 1.5 : 0)) * loss, sum: true },
              ),
              hit(
                TalentType.ULT,
                'Adjacent',
                [
                  { scaling: percent(talents.ult, 2), multiplier: Stats.ATK },
                  { scaling: percent(talents.ult), multiplier: Stats.HP },
                ],
                20,
                { flat: percent(talents.ult) * loss },
              ),
            ]

            return x
          }),
        )
      },
    }
  },
)
