import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, percent, hitsFor } from '../kit'
import { jingliuText } from './text/Jingliu'

const hit = hitsFor(Element.ICE, Stats.HP)

export default defineKit(
  '1212',
  'Jingliu',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  jingliuText,
  ({ c, a, level, talents }) => {
    const { skill } = level

    return {
      content: [
        {
          type: 'toggle',
          id: 'spectral_transmigration',
          text: `Spectral Transmigration`,
          short: 'Spectral Transmigration',
          sub: 'Enhanced Skill, CR+',
          ...talents.talent,
          show: true,
          default: true,
          sync: true,
        },
        {
          type: 'number',
          id: 'moonlight',
          text: `Moonlight`,
          short: 'Moonlight',
          sub: 'Stacks: CDMG+',
          ...talents.talent,
          show: true,
          default: 5,
          min: 0,
          max: 5,
        },
        {
          type: 'toggle',
          id: 'jingliu_a6',
          text: `A6 DEF PEN`,
          short: talents.a6.title,
          sub: 'DEF PEN+',
          ...talents.a6,
          show: a.a6,
          default: false,
        },
        {
          type: 'toggle',
          id: 'jingliu_c1_crit',
          text: `E1 CRIT DMG Bonus`,
          short: talents.c1.title,
          sub: 'E1: CDMG+',
          ...talents.c1,
          show: c >= 1,
          default: true,
          duration: 1,
        },
        {
          type: 'toggle',
          id: 'jingliu_c2',
          text: `E2 Enhanced Skill DMG`,
          short: talents.c2.title,
          sub: 'E2: Enhanced Skill DMG+',
          ...talents.c2,
          show: c >= 2,
          default: true,
        },
      ],
      hits: (form) => ({
        BASIC_SCALING: [
          hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true, hitSplit: [0.3, 0.7] }),
        ],
        ULT_SCALING: [
          hit(TalentType.ULT, 'Main Target', percent(talents.ult), 20, { sum: true }),
          hit(TalentType.ULT, 'Adjacent', percent(talents.ult, 1), 20),
          ...(c >= 1 ? [hit(TalentType.ULT, 'E1 Additional DMG', 0.8, 0, { sum: true })] : []),
        ],
        TECHNIQUE_SCALING: [
          hit(TalentType.NONE, 'Frozen DMG', 0.8, 0, {
            property: TalentProperty.FROZEN,
            chance: { base: 1, fixed: false },
          }),
        ],
        SKILL_SCALING: [
          ...(form.spectral_transmigration
            ? [
                hit(TalentType.SKILL, 'Main Target', calcScaling(0.75, 0.075, skill, 'curved'), 20, {
                  sum: true,
                  spendsSp: false,
                  hitSplit: [0.1, 0.1, 0.1, 0.2, 0.5],
                }),
                hit(TalentType.SKILL, 'Adjacent', percent(talents.skill_alt, 1), 10, {
                  hitSplit: [0.1, 0.1, 0.1, 0.2, 0.5],
                }),
              ]
            : [hit(TalentType.SKILL, 'Single Target', calcScaling(0.75, 0.075, skill, 'curved'), 20, { sum: true })]),
          ...(c >= 1 && form.spectral_transmigration
            ? [hit(TalentType.SKILL, 'E1 Additional DMG', 0.8, 0, { sum: true })]
            : []),
        ],
      }),
      buffs: [
        {
          stat: Stats.CRIT_DMG,
          name: 'Eidolon 1',
          value: 0.36,
          when: (f) => f.jingliu_c1_crit,
        },
        {
          stat: StatsObjectKeys.SKILL_DMG,
          name: 'Eidolon 2',
          value: 0.8,
          when: (f) => f.jingliu_c2 && f.spectral_transmigration,
        },
        { flag: StatsObjectKeys.SKILL_ALT, when: (f) => f.spectral_transmigration },
        {
          stat: Stats.CRIT_RATE,
          name: 'Talent',
          value: percent(talents.talent),
          when: (f) => f.spectral_transmigration,
        },
        {
          stat: Stats.CRIT_DMG,
          name: 'Moonlight',
          value: (f) => (percent(talents.talent, 1) + (c >= 4 ? 0.2 : 0)) * f.moonlight,
          when: (f) => f.spectral_transmigration && f.moonlight,
        },
        { stat: Stats.E_RES, name: 'Ascension 2 Passive', value: 0.35, when: (f) => f.spectral_transmigration && a.a2 },
        {
          stat: StatsObjectKeys.ULT_DMG,
          name: 'Ascension 2 Passive',
          value: 0.2,
          when: (f) => f.spectral_transmigration && a.a2,
        },
        {
          stat: StatsObjectKeys.DEF_PEN,
          name: 'Ascension 6 Passive',
          value: 0.25,
          when: (f) => f.spectral_transmigration && f.jingliu_a6,
        },
        {
          stat: StatsObjectKeys.ICE_RES_PEN,
          name: 'Eidolon 6',
          value: 0.3,
          when: (f) => f.spectral_transmigration && c >= 6,
        },
      ],
    }
  },
)
