import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { claraText } from './text/Clara'

const hit = hitsFor(Element.PHYSICAL)

export default defineKit(
  '1107',
  'Clara',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  claraText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'mark_of_counter',
        text: `Mark of Counter`,
        short: 'Mark of Counter',
        sub: 'Skill vs marked enemy+',
        ...talents.talent,
        show: true,
        default: true,
        unique: true,
      },
      {
        type: 'toggle',
        id: 'clara_ult',
        text: `Promise, Not Command`,
        short: talents.ult.title,
        sub: 'Counter+, DMG Reduction+',
        ...talents.ult,
        show: true,
        default: true,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'clara_tech',
        text: `Technique Aggro Bonus`,
        short: talents.technique.title,
        sub: 'Aggro+',
        ...talents.technique,
        show: true,
        default: true,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'clara_c2',
        text: `E2 ATK Bonus`,
        short: 'ATK Boost',
        sub: 'E2: ATK+',
        ...talents.c2,
        show: c >= 2,
        default: true,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'clara_c4',
        text: `E4 DMG Reduction`,
        short: 'DMG Mitigation',
        sub: 'E4: DMG Reduction+',
        ...talents.c4,
        show: c >= 4,
        default: true,
        duration: 1,
        expireTurnStart: true,
      },
    ],
    hits: (form) => ({
      BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
      SKILL_SCALING: [
        hit(TalentType.SKILL, 'AoE', percent(talents.skill) * (form.mark_of_counter ? 2 : 1), 10, {
          sum: true,
          hitSplit: form.mark_of_counter ? [0.125, 0.125, 0.125, 0.125, 0.5] : undefined,
        }),
      ],
      TALENT_SCALING: [
        hit(
          TalentType.TALENT,
          'Counter',
          percent(talents.talent) + (form.clara_ult ? percent(talents.ult, 1) : 0),
          20,
          { property: TalentProperty.FUA, sum: true },
        ),
        ...(form.clara_ult
          ? [
              hit(TalentType.TALENT, 'Adjacent', (percent(talents.talent) + percent(talents.ult, 1)) * 0.5, 20, {
                property: TalentProperty.FUA,
              }),
            ]
          : []),
      ],
    }),
    buffs: [
      {
        stat: StatsObjectKeys.DMG_REDUCTION,
        name: 'Talent',
        value: 0.1,
        when: () => true,
      },
      {
        stat: StatsObjectKeys.DMG_REDUCTION,
        name: 'Ultimate',
        value: percent(talents.ult),
        when: (f) => f.clara_ult,
      },
      {
        stat: StatsObjectKeys.AGGRO,
        name: 'Ultimate',
        value: 5,
        when: (f) => f.clara_ult,
      },
      {
        stat: StatsObjectKeys.AGGRO,
        name: 'Technique',
        value: 5,
        when: (f) => f.clara_tech,
      },
      {
        stat: StatsObjectKeys.TALENT_DMG,
        name: 'Ascension 6 Passive',
        value: 0.3,
        when: () => a.a6,
      },
      {
        stat: Stats.P_ATK,
        name: 'Eidolon 2',
        value: 0.3,
        when: (f) => f.clara_c2,
      },
      {
        stat: StatsObjectKeys.DMG_REDUCTION,
        name: 'Eidolon 4',
        value: 0.3,
        when: (f) => f.clara_c4,
      },
    ],
  }),
)
