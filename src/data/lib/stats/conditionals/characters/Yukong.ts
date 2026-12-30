import { Element, Stats, TalentType } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { yukongText } from './text/Yukong'

const hit = hitsFor(Element.IMAGINARY)

export default defineKit(
  '1207',
  'Yukong',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  yukongText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'bowstring',
        text: `Roaring Bowstring`,
        short: 'Roaring Bowstrings',
        sub: c >= 4 ? 'ATK+, E4: DMG+' : 'ATK+',
        ...talents.skill,
        show: true,
        default: true,
      },
      {
        type: 'toggle',
        id: 'yukong_ult',
        text: `Ultimate CRIT Bonus`,
        short: talents.ult.title,
        sub: 'CR+, CDMG+',
        ...talents.ult,
        show: true,
        default: true,
      },
      {
        type: 'toggle',
        id: 'yukong_talent',
        text: `Seven Layers, One Arrow`,
        short: talents.talent.title,
        sub: 'Enhanced Basic ATK',
        ...talents.talent,
        show: true,
        default: true,
      },
      {
        type: 'toggle',
        id: 'yukong_c1',
        text: `E1 SPD Bonus`,
        short: talents.c1.title,
        sub: 'E1: SPD+',
        ...talents.c1,
        show: c >= 1,
        default: true,
        duration: 2,
      },
    ],
    teammate: ['bowstring', 'yukong_ult', 'yukong_c1'],
    hits: (form) => ({
      BASIC_SCALING: [
        hit(
          TalentType.BA,
          'Single Target',
          percent(talents.normal) + (form.yukong_talent ? percent(talents.talent) : 0),
          form.yukong_talent ? 20 : 10,
          { sum: true, hitSplit: form.yukong_talent ? [0.2, 0.2, 0.6] : undefined },
        ),
      ],
      ULT_SCALING: [hit(TalentType.ULT, 'Single Target', percent(talents.ult, 2), 30, { sum: true })],
    }),
    buffs: [
      {
        stat: Stats.P_ATK,
        name: 'Skill',
        value: percent(talents.skill),
        when: (f) => f.bowstring,
        to: 'team',
      },
      {
        stat: Stats.ALL_DMG,
        name: 'Eidolon 4',
        value: 0.3,
        when: (f) => f.bowstring && c >= 4,
      },
      {
        stat: Stats.CRIT_RATE,
        name: 'Ultimate',
        value: percent(talents.ult),
        when: (f) => f.yukong_ult,
        to: 'team',
      },
      {
        stat: Stats.CRIT_DMG,
        name: 'Ultimate',
        value: percent(talents.ult, 1),
        when: (f) => f.yukong_ult,
        to: 'team',
      },
      {
        stat: Stats.IMAGINARY_DMG,
        name: 'Ascension 4 Passive',
        value: 0.12,
        when: () => a.a4,
        to: 'team',
      },
      {
        stat: Stats.P_SPD,
        name: 'Eidolon 1',
        value: 0.1,
        when: (f) => f.yukong_c1,
        to: 'team',
      },
    ],
  }),
)
