import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, flat, hitsFor, percent, heal } from '../kit'
import { yunliText } from './text/Yunli'

const hit = hitsFor(Element.PHYSICAL)

export default defineKit(
  '1221',
  'Yunli',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  yunliText,
  ({ c, a, level, talents }) => {
    const { ult } = level

    return {
      content: [
        {
          type: 'toggle',
          id: 'yunli_block',
          text: `Parry State`,
          short: 'Parry',
          sub: a.a4 ? 'CDMG+, DMG Reduction+' : 'Counter CDMG+',
          ...talents.ult,
          show: true,
          default: true,
        },
        {
          type: 'toggle',
          id: 'yunli_a6',
          text: `A6 ATK Bonus`,
          short: talents.a6.title,
          sub: 'ATK+',
          ...talents.a6,
          show: a.a6,
          default: true,
          duration: 1,
        },
        {
          type: 'toggle',
          id: 'yunli_c4',
          text: `E4 Effect RES Bonus`,
          short: talents.c4.title,
          sub: 'E4: Effect RES+',
          ...talents.c4,
          show: c >= 4,
          default: true,
          duration: 1,
        },
      ],
      hits: {
        BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
        SKILL_SCALING: [
          hit(TalentType.SKILL, 'Main Target', percent(talents.skill), 20, { sum: true }),
          hit(TalentType.SKILL, 'Adjacent', percent(talents.skill, 1), 10),
          heal('Healing', [{ scaling: percent(talents.skill, 2), multiplier: Stats.ATK }], {
            flat: flat(talents.skill, 3),
          }),
        ],
        ULT_SCALING: [
          hit(TalentType.ULT, 'Intuit Main', percent(talents.ult), 10, {
            property: TalentProperty.FUA,
            cr: c >= 6 ? 0.15 : 0,
            res_pen: c >= 6 ? 0.2 : 0,
            sum: true,
            hitSplit: [0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.16],
          }),
          hit(TalentType.ULT, 'Intuit Adjacent', calcScaling(0.66, 0.044, ult, 'curved'), 10, {
            property: TalentProperty.FUA,
            cr: c >= 6 ? 0.15 : 0,
            res_pen: c >= 6 ? 0.2 : 0,
            hitSplit: [0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.16],
          }),
          hit(TalentType.ULT, `Cull Extra DMG`, percent(talents.ult, 2), 2.5, {
            property: TalentProperty.FUA,
            cr: c >= 6 ? 0.15 : 0,
            res_pen: c >= 6 ? 0.2 : 0,
          }),
          hit(
            TalentType.ULT,
            `Total Cull Extra DMG`,
            [{ scaling: percent(talents.ult, 2), hits: c >= 1 ? 9 : 6, multiplier: Stats.ATK }],
            (c >= 1 ? 9 : 6) * 2.5,
            { property: TalentProperty.FUA, cr: c >= 6 ? 0.15 : 0, res_pen: c >= 6 ? 0.2 : 0, sum: true },
          ),
        ],
        TALENT_SCALING: [
          hit(TalentType.TALENT, 'Counter Main', percent(talents.talent), 10, {
            property: TalentProperty.FUA,
            sum: true,
          }),
          hit(TalentType.TALENT, 'Counter Adjacent', percent(talents.talent, 1), 10, { property: TalentProperty.FUA }),
        ],
        TECHNIQUE_SCALING: [
          hit(TalentType.ULT, 'Intuit Main', percent(talents.ult), 10, {
            property: TalentProperty.FUA,
            bonus: 0.8,
            cr: c >= 6 ? 0.15 : 0,
            res_pen: c >= 6 ? 0.2 : 0,
            sum: true,
            hitSplit: [0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.16],
          }),
          hit(TalentType.ULT, 'Intuit Adjacent', percent(talents.ult, 1), 10, {
            property: TalentProperty.FUA,
            bonus: 0.8,
            cr: c >= 6 ? 0.15 : 0,
            res_pen: c >= 6 ? 0.2 : 0,
            hitSplit: [0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.12, 0.16],
          }),
          hit(TalentType.ULT, `Cull Extra DMG`, percent(talents.ult, 2), 2.5, {
            property: TalentProperty.FUA,
            bonus: 0.8,
            cr: c >= 6 ? 0.15 : 0,
            res_pen: c >= 6 ? 0.2 : 0,
          }),
          hit(
            TalentType.ULT,
            `Total Cull Extra DMG`,
            [{ scaling: percent(talents.ult, 2), multiplier: Stats.ATK, hits: c >= 1 ? 9 : 6 }],
            (c >= 1 ? 9 : 6) * 2.5,
            { property: TalentProperty.FUA, bonus: 0.8, cr: c >= 6 ? 0.15 : 0, res_pen: c >= 6 ? 0.2 : 0, sum: true },
          ),
        ],
      },
      buffs: [
        {
          stat: StatsObjectKeys.ULT_CD,
          name: 'Ultimate',
          value: percent(talents.ult, 3),
          when: (f) => f.yunli_block,
        },
        {
          stat: StatsObjectKeys.DMG_REDUCTION,
          name: 'Ascension 4 Passive',
          value: 0.2,
          when: (f) => f.yunli_block && a.a4,
        },
        {
          stat: Stats.P_ATK,
          name: 'Ascension 6 Passive',
          value: 0.3,
          when: (f) => f.yunli_a6,
        },
        {
          stat: StatsObjectKeys.ULT_DMG,
          name: 'Eidolon 1',
          value: 0.2,
          when: () => c >= 1,
        },
        {
          stat: StatsObjectKeys.FUA_DEF_PEN,
          name: 'Eidolon 2',
          value: 0.2,
          when: () => c >= 2,
        },
        {
          stat: Stats.E_RES,
          name: 'Eidolon 4',
          value: 0.5,
          when: (f) => f.yunli_c4,
        },
      ],
    }
  },
)
