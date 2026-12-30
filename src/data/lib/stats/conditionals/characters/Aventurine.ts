import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, flat, percent, hitsFor, shield } from '../kit'
import { aventurineText } from './text/Aventurine'

const hit = hitsFor(Element.IMAGINARY, Stats.DEF)

export default defineKit(
  '1304',
  'Aventurine',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  aventurineText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'wager',
        text: `Fortified Wager`,
        short: 'Fortified Wager',
        sub: c >= 1 ? 'Effect RES+, E1: CDMG+' : 'Effect RES+',
        ...talents.skill,
        show: true,
        default: true,
        duration: 3,
      },
      {
        type: 'toggle',
        id: 'aven_ult',
        text: `Unnerved`,
        short: 'Unnerved',
        sub: 'CDMG+ vs this enemy',
        ...talents.ult,
        show: true,
        default: true,
        debuff: true,
        duration: 3,
      },
      {
        type: 'element',
        id: 'aven_tech',
        text: `Technique DEF Bonus`,
        short: talents.technique.title,
        sub: 'Pick tier: DEF+',
        ...talents.technique,
        show: true,
        default: '2',
        min: '0',
        max: '3',
        options: [
          { name: 'None', value: '0' },
          { name: '24%', value: '1' },
          { name: '36%', value: '2' },
          { name: '60%', value: '3' },
        ],
        duration: 3,
      },
      {
        type: 'toggle',
        id: 'aven_c2',
        text: `E2 RES Reduction`,
        short: talents.c2.title,
        sub: 'E2: Enemy All-Type RES−',
        ...talents.c2,
        show: c >= 2,
        default: true,
        debuff: true,
        duration: 3,
      },
      {
        type: 'toggle',
        id: 'aven_c4',
        text: `E4 DEF Bonus`,
        short: talents.c4.title,
        sub: 'E4: DEF+',
        ...talents.c4,
        show: c >= 4,
        default: true,
        duration: 2,
      },
      {
        type: 'number',
        id: 'aven_c6',
        text: `Allies with Shield`,
        short: talents.c6.title,
        sub: 'E6, Shielded allies: DMG+',
        ...talents.c6,
        show: c >= 6,
        default: 3,
        min: 0,
        max: 3,
      },
    ],
    teammate: ['aven_ult', 'aven_tech', 'aven_c2'],
    ally: ['wager'],
    hits: {
      BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
      SKILL_SCALING: [
        shield('Fortified Wager Shield', [{ scaling: percent(talents.skill), multiplier: Stats.DEF }], {
          flat: flat(talents.skill, 1),
          sum: true,
        }),
        shield('Max Stackable Shield', [{ scaling: percent(talents.skill) * 2, multiplier: Stats.DEF }], {
          flat: flat(talents.skill, 1) * 2,
        }),
        ...(a.a6
          ? [
              shield('A6 Shield', [{ scaling: 0.072, multiplier: Stats.DEF }], { flat: 96 }),
              shield('A6 Enhanced Shield', [{ scaling: 0.072 * 2, multiplier: Stats.DEF }], { flat: 96 * 2 }),
            ]
          : []),
      ],
      ULT_SCALING: [hit(TalentType.ULT, 'Single Target', percent(talents.ult), 30, { sum: true })],
      TALENT_SCALING: [
        hit(TalentType.TALENT, `Bounce`, percent(talents.talent, 1), 10 / 3, { property: TalentProperty.FUA }),
        hit(
          TalentType.TALENT,
          'Max Single Target DMG',
          [{ scaling: percent(talents.talent, 1), hits: c >= 4 ? 10 : 7, multiplier: Stats.DEF }],
          (10 / 3) * (c >= 4 ? 10 : 7),
          { property: TalentProperty.FUA, sum: true },
        ),
      ],
    },
    buffs: [
      {
        stat: Stats.E_RES,
        name: 'Talent',
        value: percent(talents.talent),
        when: (f) => f.wager,
        to: 'ally',
      },
      {
        stat: Stats.CRIT_DMG,
        name: 'Eidolon 1',
        value: 0.2,
        when: (f) => f.wager && c >= 1,
        to: 'ally',
      },
      {
        stat: StatsObjectKeys.X_CRIT_DMG,
        name: 'Ultimate',
        value: percent(talents.ult, 1),
        when: (f) => f.aven_ult,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: StatsObjectKeys.ADD_DEBUFF,
        name: 'Unnerved',
        when: (f) => f.aven_ult,
        to: 'team',
      },
      {
        stat: Stats.P_DEF,
        name: 'Technique',
        value: (f) => (f.aven_tech === '3' ? 0.6 : f.aven_tech === '2' ? 0.36 : f.aven_tech === '1' ? 0.24 : 0),
        when: (f) => f.aven_tech,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.ALL_TYPE_RES_RED,
        name: 'Eidolon 2',
        value: 0.12,
        when: (f) => f.aven_c2,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: Stats.P_DEF,
        name: 'Eidolon 4',
        value: 0.4,
        when: (f) => f.aven_c4,
      },
      {
        stat: Stats.ALL_DMG,
        name: 'Eidolon 6',
        value: (f) => 0.5 * f.aven_c6,
        when: (f) => f.aven_c6,
      },
      {
        stat: Stats.CRIT_RATE,
        name: 'Ascension 2 Passive',
        value: (_f, x) => ({
          value: _.min([(_.max([x.getDef() - 1600, 0]) / 100) * 0.02, 0.48]),
          base: _.min([_.max([x.getDef() - 1600, 0]) / 10, 240]),
          multiplier: 0.002,
        }),
        when: () => a.a2,
        at: 'convert',
        id: 'a2',
        label: 'CRIT Rate from DEF',
        kind: 'threshold',
      },
    ],
  }),
)
