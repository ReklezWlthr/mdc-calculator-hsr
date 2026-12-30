import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { archerText } from './text/Archer'

const hit = hitsFor(Element.QUANTUM)

export default defineKit(
  '1015',
  'Archer',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  archerText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'number',
        id: 'archer_skill',
        text: `Skill Bonus Stacks`,
        short: 'Circuit Connection',
        sub: 'Stacks: Skill DMG+',
        ...talents.skill,
        show: true,
        default: 2,
        min: 0,
        max: c >= 6 ? 3 : 2,
      },
      {
        type: 'toggle',
        id: 'archer_a6',
        text: `A6 CRIT DMG Bonus`,
        short: talents.a6.title,
        sub: 'CDMG+',
        ...talents.a6,
        show: a.a6,
        default: true,
        duration: 1,
      },
      {
        type: 'toggle',
        id: 'archer_c2',
        debuff: true,
        text: `C2 Quantum Weakness Implant`,
        short: talents.c2.title,
        sub: 'E2: Quantum RES−, Weakness+',
        ...talents.c2,
        show: c >= 2,
        default: true,
        duration: 2,
      },
    ],
    hits: {
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true, hitSplit: [0.3, 0.35, 0.35] }),
      ],
      SKILL_SCALING: [hit(TalentType.SKILL, 'Single Target', percent(talents.skill), 20, { sum: true })],
      TALENT_SCALING: [
        hit(TalentType.TALENT, 'Single Target', percent(talents.talent), 10, {
          property: TalentProperty.FUA,
          sum: true,
        }),
      ],
      ULT_SCALING: [
        hit(TalentType.ULT, 'Single Target', percent(talents.ult), 30, {
          sum: true,
          hitSplit: [...Array(14).fill(0.04), 0.44],
        }),
      ],
    },
    buffs: [
      {
        stat: StatsObjectKeys.SKILL_DMG,
        name: `Skill`,
        value: (f) => percent(talents.skill, 1) * f.archer_skill,
        when: (f) => f.archer_skill,
      },
      {
        stat: Stats.CRIT_DMG,
        name: `Ascension 6 Passive`,
        value: 1.2,
        when: (f) => f.archer_a6,
      },
      {
        stat: StatsObjectKeys.ULT_DMG,
        name: `Eidolon 4`,
        value: 1.5,
        when: () => c >= 4,
      },
      {
        stat: StatsObjectKeys.SKILL_DEF_PEN,
        name: `Eidolon 6`,
        value: 0.2,
        when: () => c >= 6,
      },
      { add: StatsObjectKeys.MAX_SP, amount: 2, when: () => true },
      {
        stat: StatsObjectKeys.QUANTUM_RES_RED,
        name: `Eidolon 2`,
        value: 0.2,
        when: (f) => f.archer_c2,
        debuff: DebuffTypes.OTHER,
        to: 'team',
      },
      { implant: Element.QUANTUM, when: (f) => f.archer_c2 },
      { add: StatsObjectKeys.MAX_SP, amount: 2, when: () => true, to: 'others' },
    ],
  }),
)
