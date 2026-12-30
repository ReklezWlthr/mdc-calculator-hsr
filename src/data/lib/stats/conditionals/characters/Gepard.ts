import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, flat, hitsFor, percent, shield, heal } from '../kit'
import { gepardText } from './text/Gepard'

const hit = hitsFor(Element.ICE)

export default defineKit(
  '1104',
  'Gepard',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  gepardText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'gepard_c2',
        text: `E2 Frozen SPD Reduction`,
        short: talents.c2.title,
        sub: 'E2: Enemy SPD−',
        ...talents.c2,
        show: c >= 2,
        default: true,
        debuff: true,
        duration: 1,
      },
    ],
    teammate: ['gepard_c2'],
    hits: {
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true, hitSplit: [0.5, 0.5] }),
      ],
      SKILL_SCALING: [
        hit(TalentType.SKILL, 'Main Target', percent(talents.skill), 20, { sum: true, hitSplit: [0.15, 0.35, 0.5] }),
        hit(TalentType.NONE, 'Frozen DMG', percent(talents.skill, 1), 0, {
          property: TalentProperty.FROZEN,
          chance: { base: c >= 1 ? 1 : 0.65, fixed: false },
        }),
      ],
      ULT_SCALING: [
        shield('AoE Shield', [{ scaling: percent(talents.ult), multiplier: Stats.DEF }], {
          flat: flat(talents.ult, 1),
          sum: true,
        }),
      ],
      TALENT_SCALING: [
        heal('Revive Healing', [{ scaling: percent(talents.talent) + (c >= 6 ? 0.5 : 0), multiplier: Stats.HP }]),
      ],
      TECHNIQUE_SCALING: [shield('AoE Shield', [{ scaling: 0.24, multiplier: Stats.DEF }], { flat: 150, sum: true })],
    },
    buffs: [
      {
        stat: StatsObjectKeys.AGGRO,
        name: 'Ascension 2 Passive',
        value: 3,
        when: () => a.a2,
      },
      {
        stat: StatsObjectKeys.SPD_REDUCTION,
        name: 'Eidolon 2',
        value: 0.2,
        when: (f) => f.gepard_c2,
        to: 'team',
        debuff: DebuffTypes.SPD_RED,
      },
      {
        stat: Stats.E_RES,
        name: 'Eidolon 4',
        value: 0.2,
        when: () => c >= 4,
        to: 'team',
      },
      {
        stat: Stats.ATK,
        name: 'Ascension 6 Passive',
        value: (_f, x) => ({ value: x.getDef() * 0.35, base: x.getDef(), multiplier: 0.35 }),
        when: () => a.a6,
        at: 'convert',
        id: 'a6',
        label: 'ATK from DEF',
        kind: 'threshold',
      },
    ],
  }),
)
