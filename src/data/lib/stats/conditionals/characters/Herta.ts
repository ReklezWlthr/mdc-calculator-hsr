import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { hertaText } from './text/Herta'

const hit = hitsFor(Element.ICE)

export default defineKit(
  '1013',
  'Herta',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  hertaText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'herta_skill',
        text: `Target HP >= 50%`,
        short: talents.skill.title,
        sub: 'Enemy HP ≥50%: DMG+',
        ...talents.skill,
        show: true,
        default: true,
      },
      {
        type: 'toggle',
        id: 'herta_tech',
        text: `Technique ATK Bonus`,
        short: talents.technique.title,
        sub: 'ATK+',
        ...talents.technique,
        show: true,
        default: true,
        duration: 3,
      },
      {
        type: 'toggle',
        id: 'herta_c1',
        text: `Target HP <= 50%`,
        short: talents.c1.title,
        sub: 'E1, Enemy HP ≤50%: extra hit',
        ...talents.c1,
        show: c >= 1,
        default: false,
      },
      {
        type: 'number',
        id: 'herta_c2',
        text: `Talent CRIT Rate Bonus Stacks`,
        short: talents.c2.title,
        sub: 'E2, Stacks: CR+',
        ...talents.c2,
        show: c >= 2,
        default: 5,
        min: 0,
        max: 5,
      },
      {
        type: 'toggle',
        id: 'herta_c6',
        text: `E6 Ult ATK Bonus`,
        short: talents.c6.title,
        sub: 'E6: ATK+',
        ...talents.c6,
        show: c >= 6,
        default: true,
        duration: 1,
      },
    ],
    hits: (form) => ({
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { energy: 20, sum: true }),
        ...(form.herta_c1
          ? [hit(TalentType.NONE, 'Additional DMG', 0.4, 0, { property: TalentProperty.ADD, sum: true })]
          : []),
      ],
      SKILL_SCALING: [
        hit(TalentType.SKILL, 'AoE', percent(talents.skill), 10, { energy: 30, sum: true, hitSplit: [0.3, 0.7] }),
      ],
      ULT_SCALING: [hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { energy: 5, sum: true })],
      TALENT_SCALING: [
        hit(TalentType.TALENT, 'AoE', percent(talents.talent), 5, {
          property: TalentProperty.FUA,
          energy: 5,
          sum: true,
        }),
      ],
    }),
    buffs: [
      {
        stat: StatsObjectKeys.SKILL_DMG,
        name: `Skill`,
        value: 0.2 + (a.a2 ? 0.25 : 0),
        when: (f) => f.herta_skill,
      },
      {
        stat: Stats.P_ATK,
        name: `Technique`,
        value: 0.4,
        when: (f) => f.herta_tech,
      },
      {
        stat: Stats.CRIT_RATE,
        name: `Eidolon 2`,
        value: (f) => f.herta_c2 * 0.03,
        when: (f) => f.herta_c2,
      },
      {
        stat: StatsObjectKeys.TALENT_DMG,
        name: `Eidolon 4`,
        value: 0.1,
        when: () => c >= 4,
      },
      {
        stat: Stats.P_ATK,
        name: `Eidolon 6`,
        value: 0.25,
        when: (f) => f.herta_c6,
      },
      {
        stat: StatsObjectKeys.ULT_DMG,
        name: `Ascension 6 Passive`,
        value: 0.2,
        when: (_f, _x, { globalMod }) => globalMod.frozen && a.a6,
        at: 'post',
      },
    ],
  }),
)
