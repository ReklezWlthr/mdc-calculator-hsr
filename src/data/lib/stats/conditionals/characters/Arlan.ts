import { Element, Stats, TalentType } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent, heal } from '../kit'
import { arlanText } from './text/Arlan'

const hit = hitsFor(Element.LIGHTNING)

export default defineKit(
  '1008',
  'Arlan',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  arlanText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'number',
        id: 'arlan_hp',
        text: `Current HP%`,
        short: talents.talent.title,
        sub: 'Current HP%: DMG+',
        ...talents.talent,
        show: true,
        default: 50,
        min: 0,
        max: 100,
        unique: true,
      },
    ],
    hits: (form) => ({
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, {
          energy: 20,
          sum: true,
          hitSplit: [0.3, 0.7],
        }),
      ],
      SKILL_SCALING: [
        hit(TalentType.SKILL, 'Single Target', percent(talents.skill), 20, { energy: 30, sum: true, spendsSp: false }),
        ...(form.arlan_hp <= 30 && a.a2 ? [heal('Healing On-Kill', [{ scaling: 0.2, multiplier: Stats.HP }])] : []),
        ...(c >= 4 ? [heal('E4 Revive Healing', [{ scaling: 0.25, multiplier: Stats.HP }])] : []),
      ],
      ULT_SCALING: [
        hit(TalentType.ULT, 'Main Target', percent(talents.ult), 20, {
          energy: 5,
          sum: true,
          hitSplit: [0.3, 0.1, 0.6],
        }),
        hit(TalentType.ULT, 'Adjacent', c >= 6 ? percent(talents.ult) : percent(talents.ult, 1), 20, { energy: 5 }),
      ],
      TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 0.8, 20, { sum: true })],
    }),
    buffs: [
      {
        stat: Stats.ALL_DMG,
        name: `Talent`,
        value: (f) => percent(talents.talent) * (1 - f.arlan_hp / 100),
        when: () => true,
      },
      {
        stat: StatsObjectKeys.SKILL_DMG,
        name: `Eidolon 1`,
        value: 0.1,
        when: (f) => f.arlan_hp <= 50 && c >= 1,
      },
      {
        stat: StatsObjectKeys.ULT_DMG,
        name: `Eidolon 6`,
        value: 0.2,
        when: (f) => f.arlan_hp <= 50 && c >= 6,
      },
    ],
  }),
)
