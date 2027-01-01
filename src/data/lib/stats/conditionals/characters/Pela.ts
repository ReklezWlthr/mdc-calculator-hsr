import { countDebuff } from '@src/core/utils/finder'
import { DebuffTypes, Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { pelaText } from './text/Pela'

const hit = hitsFor(Element.ICE)

export default defineKit(
  '1106',
  'Pela',
  (c) => ({ basic: c >= 3 ? 1 : 0, skill: c >= 3 ? 2 : 0, ult: c >= 5 ? 2 : 0, talent: c >= 5 ? 2 : 0 }),
  pelaText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'exposed',
        text: `Exposed`,
        short: 'Exposed',
        sub: 'Enemy DEF−',
        ...talents.ult,
        show: true,
        default: true,
        debuff: true,
        chance: { base: 1, fixed: false },
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'pela_tech',
        text: `Technique DEF Reduction`,
        short: 'DEF Reduction',
        sub: 'Enemy DEF−',
        ...talents.technique,
        show: true,
        default: true,
        debuff: true,
        chance: { base: 1, fixed: false },
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'pela_a6',
        text: `A6 DMG Bonus`,
        short: talents.a6.title,
        sub: 'DMG+',
        ...talents.a6,
        show: a.a6,
        default: false,
      },
      {
        type: 'toggle',
        id: 'pela_c2',
        text: `E2 SPD Bonus`,
        short: 'SPD Boost',
        sub: 'E2: SPD+',
        ...talents.c2,
        show: c >= 2,
        default: false,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'pela_c4',
        text: `E4 Ice RES Reduction`,
        short: 'Ice RES Reduction',
        sub: 'E4: Enemy Ice RES−',
        ...talents.c4,
        show: c >= 4,
        default: true,
        debuff: true,
        chance: { base: 1, fixed: false },
        duration: 2,
      },
    ],
    teammate: ['exposed', 'pela_tech'],
    hits: {
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { hitSplit: [0.5, 0.5], sum: true }),
      ],
      SKILL_SCALING: [hit(TalentType.SKILL, 'Single Target', percent(talents.skill), 20, { sum: true })],
      ULT_SCALING: [hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { sum: true })],
      TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 0.8, 20, { sum: true })],
      TALENT_SCALING:
        c >= 6 ? [hit(TalentType.NONE, 'E6 Additional DMG', 0.4, 20, { property: TalentProperty.ADD, sum: true })] : [],
    },
    buffs: [
      {
        stat: Stats.ALL_DMG,
        name: 'Ascension 2 Passive',
        value: 0.2,
        when: (_f, _x, { debuffs }) => a.a2 && countDebuff(debuffs),
        at: 'late',
      },
      {
        stat: StatsObjectKeys.DEF_REDUCTION,
        name: 'Ultimate',
        value: percent(talents.ult, 1),
        when: (f) => f.exposed,
        to: 'team',
        debuff: DebuffTypes.DEF_RED,
      },
      {
        stat: StatsObjectKeys.DEF_REDUCTION,
        name: 'Technique',
        value: 0.2,
        when: (f) => f.pela_tech,
        to: 'team',
        debuff: DebuffTypes.DEF_RED,
      },
      { stat: Stats.EHR, name: 'Ascension 4 Passive', value: 0.1, when: () => a.a4, to: 'team' },
      { stat: Stats.ALL_DMG, name: 'Ascension 6 Passive', value: 0.2, when: (f) => f.pela_a6 },
      { stat: Stats.P_SPD, name: 'Eidolon 2', value: 0.1, when: (f) => f.pela_c2 },
      {
        stat: StatsObjectKeys.ICE_RES_RED,
        name: 'Eidolon 4',
        value: 0.12,
        when: (f) => f.pela_c4,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
    ],
  }),
)
