import { output } from '@src/domain/stats'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, percent, hitsFor, heal } from '../kit'
import { bladeText } from './text/Blade'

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
  bladeText,
  ({ c, a, talents }) => ({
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
    ],
    hits: (form) => ({
      TALENT_SCALING: [
        hit(TalentType.ULT, 'AoE', percent(talents.talent) + (c >= 6 ? 0.5 : 0), 20, {
          sum: true,
          hitSplit: [0.33, 0.33, 0.34],
        }),
        heal('Healing', [{ scaling: 0.25, multiplier: Stats.HP }]),
      ],
      TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 0.4, 20, { sum: true })],
      BASIC_SCALING: form.hellscape
        ? [
            hit(TalentType.BA, 'Main Target', percent(talents.normal_alt), 20, { sum: true, hitSplit: [0.5, 0.5] }),
            hit(TalentType.BA, 'Adjacent', percent(talents.normal_alt, 1), 10),
          ]
        : [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true, hitSplit: [0.5, 0.5] })],
    }),
    buffs: [
      {
        stat: StatsObjectKeys.I_HEAL,
        name: 'Ascension 4 Passive',
        value: 0.2,
        when: () => a.a4,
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
      { stat: StatsObjectKeys.AGGRO, name: 'Skill', value: 10, when: (f) => f.hellscape },
      { stat: Stats.CRIT_RATE, name: 'Eidolon 2', value: 0.15, when: (f) => f.hellscape && c >= 2 },
    ],
    post: (base, form) => {
      base.CALLBACK.push(
        output((x) => {
          const loss = _.min([form.blade_hp_loss, x.getHP() * 0.9])
          x.ULT_SCALING = [
            hit(TalentType.ULT, 'Main Target', percent(talents.ult), 20, {
              flat: (percent(talents.ult, 1) + (c >= 1 ? 1.5 : 0)) * loss,
              sum: true,
            }),
            hit(TalentType.ULT, 'Adjacent', percent(talents.ult, 2), 20, { flat: percent(talents.ult, 2) * loss }),
          ]
          if (c >= 1 && form.hellscape) {
            _.head(x.BASIC_SCALING).flat = 1.5 * loss
          }

          return x
        }),
      )
    },
  }),
)
