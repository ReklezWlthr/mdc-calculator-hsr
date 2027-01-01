import { Element, Stats, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, flat, percent, hitsFor, heal } from '../kit'
import { huohuoText } from './text/Huohuo'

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
  huohuoText,
  ({ c, a, talents }) => ({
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
        text: `E1 Divine Provision Bonus`,
        short: 'SPD & Outgoing Healing Boost',
        sub: 'E1: SPD+, Healing+',
        ...talents.c1,
        show: c >= 1,
        default: true,
        duration: 4,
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
        heal('Base Healing', [{ scaling: percent(talents.talent), multiplier: Stats.HP }], {
          flat: flat(talents.talent, 1),
          sum: true,
        }),
        heal('Double-Proc Healing', [{ scaling: percent(talents.talent), multiplier: Stats.HP }], {
          flat: flat(talents.talent, 1),
          multiplier: 2,
        }),
        heal('Triple-Proc Healing', [{ scaling: percent(talents.talent), multiplier: Stats.HP }], {
          flat: flat(talents.talent, 1),
          multiplier: 3,
        }),
      ],
    },
    buffs: [
      {
        stat: StatsObjectKeys.ATK_REDUCTION,
        name: 'Horror-Struck',
        value: 0.25,
        when: (f) => f.huohuo_tech,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: Stats.HEAL,
        name: 'Eidolon 1',
        value: 0.2,
        when: (f) => f.huohuo_c1,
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
      {
        stat: Stats.P_ATK,
        name: 'Ultimate',
        value: (_f, x) => percent(talents.ult, 1) + (x.MAX_ENERGY >= 160 && a.a4 ? 0.24 : 0),
        when: (f) => f.huohuo_ult,
        to: 'others',
      },
      { stat: Stats.ALL_DMG, name: 'Eidolon 6', value: 0.5, when: (f) => f.huohuo_c6, to: 'ally' },
    ],
  }),
)
