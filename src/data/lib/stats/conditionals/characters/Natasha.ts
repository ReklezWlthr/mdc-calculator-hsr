import { countDot } from '@src/core/utils/finder'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, flat, hitsFor, percent, heal } from '../kit'
import { natashaText } from './text/Natasha'

const hit = hitsFor(Element.PHYSICAL)

export default defineKit(
  '1105',
  'Natasha',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  natashaText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'nat_talent',
        text: `Target Ally HP <=30%`,
        short: talents.talent.title,
        sub: 'Ally HP ≤30%: Healing+',
        ...talents.talent,
        show: true,
        default: true,
      },
      {
        type: 'toggle',
        id: 'nat_tech',
        text: `Technique Weaken`,
        short: talents.technique.title,
        sub: 'Enemy Weakened',
        ...talents.technique,
        show: true,
        default: true,
        debuff: true,
        chance: { base: 1, fixed: false },
        duration: 1,
      },
    ],
    teammate: ['nat_tech'],
    hits: () => {
      const c6 =
        c >= 6
          ? [
              hit(TalentType.NONE, 'E6 Additional DMG', [{ scaling: 0.4, multiplier: Stats.HP }], 0, {
                property: TalentProperty.ADD,
                sum: true,
              }),
            ]
          : []
      return {
        SKILL_SCALING: [
          heal('Cast Healing', [{ scaling: percent(talents.skill), multiplier: Stats.HP }], {
            flat: flat(talents.skill, 1),
            sum: true,
          }),
          heal('Healing Over Time', [{ scaling: percent(talents.skill, 2), multiplier: Stats.HP }], {
            flat: flat(talents.skill, 3),
          }),
          ...(c >= 1 ? [heal('E1 Auto Healing', [{ scaling: 0.15, multiplier: Stats.HP }], { flat: 400 })] : []),
        ],
        ULT_SCALING: [
          heal('Healing', [{ scaling: percent(talents.ult), multiplier: Stats.HP }], {
            flat: flat(talents.ult, 1),
            sum: true,
          }),
          ...(c >= 1 ? [heal('E2 Healing Over Time', [{ scaling: 0.06, multiplier: Stats.HP }], { flat: 160 })] : []),
        ],
        TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 0.8, 20, { sum: true })],
        BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true }), ...c6],
      }
    },
    buffs: [
      {
        stat: Stats.HEAL,
        name: 'Talent',
        value: percent(talents.talent),
        when: (f) => f.nat_talent,
      },
      {
        stat: StatsObjectKeys.WEAKEN,
        name: 'Technique',
        value: 0.1,
        when: (f) => f.nat_tech,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: Stats.HEAL,
        name: 'Ascension 4 Passive',
        value: 0.1,
        when: () => a.a4,
      },
      {
        stat: Stats.ALL_DMG,
        name: `Eidolon 6`,
        value: 0.3,
        when: (_f, _x, { debuffs }) => c >= 6 && countDot(debuffs, DebuffTypes.SHOCKED),
        at: 'post',
      },
    ],
  }),
)
