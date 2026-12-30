import { countDot } from '@src/core/utils/finder'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { himekoText } from './text/Himeko'

const hit = hitsFor(Element.FIRE)

export default defineKit(
  '1003',
  'Himeko',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  himekoText,
  ({ c, a, talents, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'himeko_tech',
        text: `Technique Fire Vulnerability`,
        short: talents.technique.title,
        sub: 'Fire Vulnerability+',
        ...talents.technique,
        show: true,
        default: false,
        debuff: true,
        chance: { base: 1, fixed: false },
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'himeko_a6',
        text: `Current HP >= 80%`,
        short: talents.a6.title,
        sub: 'HP ≥80%: CR+',
        ...talents.a6,
        show: a.a6,
        default: true,
      },
      {
        type: 'toggle',
        id: 'himeko_c1',
        text: `E1 Talent SPD Bonus`,
        short: talents.c1.title,
        sub: 'E1: SPD+',
        ...talents.c1,
        show: c >= 1,
        default: true,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'himeko_c2',
        text: `Target HP <= 50%`,
        short: talents.c2.title,
        sub: 'E2, Enemy HP ≤50%: DMG+',
        ...talents.c2,
        show: c >= 2,
        default: true,
      },
      {
        type: 'toggle',
        id: 'himeko_a2',
        text: `A2 Burn`,
        short: talents.a2.title,
        sub: 'Burn DoT',
        ...talents.a2,
        show: a.a2,
        default: true,
        debuff: true,
        chance: { base: 0.5, fixed: false },
        duration: 2,
        debuffElement: Element.FIRE,
      },
    ],
    teammate: ['himeko_tech', 'himeko_a2'],
    hits: (form) => {
      const burn = hit(TalentType.NONE, 'Burn DMG', 0.3, 0, {
        property: TalentProperty.DOT,
        chance: { base: 0.5, fixed: false },
        debuffElement: Element.FIRE,
      })
      return {
        BASIC_SCALING: [
          hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, {
            energy: 20,
            sum: true,
            hitSplit: [0.4, 0.6],
          }),
          ...(form.himeko_a2 ? [burn] : []),
        ],
        SKILL_SCALING: [
          hit(TalentType.SKILL, 'Main Target', percent(talents.skill), 20, {
            energy: 30,
            sum: true,
            hitSplit: [0.2, 0.2, 0.05, 0.05, 0.05, 0.05, 0.4],
          }),
          hit(TalentType.SKILL, 'Adjacent', percent(talents.skill, 1), 10, { energy: 30, hitSplit: [0.2, 0.2, 0.6] }),
          ...(form.himeko_a2 ? [burn] : []),
        ],
        ULT_SCALING: [
          hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { energy: 5, sum: true }),
          ...(form.himeko_a2 ? [burn] : []),
          ...(c >= 6
            ? [hit(TalentType.ULT, 'Additional DMG [x2]', percent(talents.ult), 0, { ofOriginal: 0.8, sum: true })]
            : []),
        ],
        TALENT_SCALING: [
          hit(TalentType.TALENT, 'AoE', percent(talents.talent), 10, {
            property: TalentProperty.FUA,
            energy: 10,
            sum: true,
            hitSplit: [0.2, 0.2, 0.2, 0.4],
          }),
          ...(form.himeko_a2 ? [burn] : []),
        ],
        DOT_SCALING: form.himeko_a2
          ? [
              {
                ...burn,
                overrideIndex: index,
                dotType: DebuffTypes.BURN,
              },
            ]
          : [],
      }
    },
    buffs: [
      {
        stat: StatsObjectKeys.FIRE_VUL,
        name: `Technique`,
        value: 0.1,
        when: (f) => f.himeko_tech,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: Stats.CRIT_RATE,
        name: `Ascension 6 Passive`,
        value: 0.15,
        when: (f) => f.himeko_a6,
      },
      {
        stat: Stats.SPD,
        name: `Eidolon 1`,
        value: 0.2,
        when: (f) => f.himeko_c1,
      },
      {
        stat: Stats.ALL_DMG,
        name: `Eidolon 2`,
        value: 0.15,
        when: (f) => f.himeko_c2,
      },
      { when: (f) => f.himeko_a2, debuff: DebuffTypes.BURN },
      {
        stat: StatsObjectKeys.SKILL_DMG,
        name: `Ascension 4 Passive`,
        value: 0.2,
        when: (_f, _x, { debuffs }) => a.a4 && countDot(debuffs, DebuffTypes.BURN),
        at: 'post',
      },
    ],
  }),
)
