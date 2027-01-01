import { Element, Stats, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, flat, percent, hitsFor, heal } from '../kit'
import { huohuoBText } from './text/Huohuo_B'

const hit = hitsFor(Element.WIND, Stats.HP)

export default defineKit(
  '1217',
  'Huohuo',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  huohuoBText,
  ({ c, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'huohuo_ult',
        text: `Huohuo's Ult ATK Bonus`,
        short: 'ATK Boost',
        sub: 'ATK+',
        ...talents.ult,
        show: true,
        default: true,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'huohuo_tech',
        text: `Horror-Struck`,
        short: 'Horror-Struck',
        sub: 'Enemy ATK−',
        ...talents.technique,
        show: true,
        default: true,
        debuff: true,
        chance: { base: 1, fixed: false },
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'huohuo_c1',
        text: `E1 SPD Bonus`,
        short: 'SPD & Outgoing Healing Boost',
        sub: 'E1: SPD+',
        ...talents.c1,
        show: c >= 1,
        default: true,
        duration: 3,
        expireTurnStart: true,
      },
      {
        type: 'number',
        id: 'huohuo_c4',
        text: `E4 Healing Bonus (%)`,
        short: talents.c4.title,
        sub: 'E4: Healing+ (%)',
        ...talents.c4,
        show: c >= 4,
        default: 0,
        min: 0,
        max: 80,
      },
      {
        type: 'toggle',
        id: 'huohuo_c6',
        text: `E6 On-Healed DMG Bonus`,
        short: 'DMG Boost',
        sub: 'E6: DMG+',
        ...talents.c6,
        show: c >= 6,
        default: false,
        duration: 2,
      },
    ],
    teammate: ['huohuo_tech', 'huohuo_ult', 'huohuo_c1'],
    ally: ['huohuo_c6'],
    hits: {
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true, hitSplit: [0.2, 0.2, 0.2, 0.4] }),
      ],
      SKILL_SCALING: [
        heal('Main Target', [{ scaling: percent(talents.skill), multiplier: Stats.HP }], {
          flat: flat(talents.skill, 1),
          sum: true,
        }),
        heal('Adjacent', [{ scaling: percent(talents.skill, 2), multiplier: Stats.HP }], {
          flat: flat(talents.skill, 3),
        }),
      ],
      TALENT_SCALING: [
        heal('Turn-Start Healing', [{ scaling: percent(talents.talent), multiplier: Stats.HP }], {
          flat: flat(talents.talent, 1),
          sum: true,
        }),
      ],
    },
    buffs: [
      {
        stat: Stats.P_ATK,
        name: 'Ultimate',
        value: percent(talents.ult, 1),
        when: (f) => f.huohuo_ult,
        to: 'others',
      },
      {
        stat: StatsObjectKeys.ATK_REDUCTION,
        name: 'Talent',
        value: 0.25,
        when: (f) => f.huohuo_tech,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: Stats.P_SPD,
        name: 'Eidolon 1',
        value: 0.12,
        when: (f) => f.huohuo_c1,
        to: 'team',
      },
      {
        stat: Stats.HEAL,
        name: 'Eidolon 4',
        value: (f) => f.huohuo_c4 / 100,
        when: (f) => f.huohuo_c4,
      },
      { stat: Stats.ALL_DMG, name: 'Eidolon 6', value: 0.5, when: (f) => f.huohuo_c6, to: 'ally' },
    ],
  }),
)
