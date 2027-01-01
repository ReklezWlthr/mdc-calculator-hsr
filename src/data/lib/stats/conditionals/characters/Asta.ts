import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { defineKit, flat, hitsFor, percent } from '../kit'
import { astaText } from './text/Asta'

const hit = hitsFor(Element.FIRE)

export default defineKit(
  '1009',
  'Asta',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  astaText,
  ({ c, a, talents, index }) => ({
    content: [
      {
        type: 'number',
        id: 'charging',
        text: `Charging Stacks`,
        short: 'Charging',
        sub: 'Stacks: ATK+',
        ...talents.talent,
        show: true,
        default: 0,
        min: 0,
        max: 5,
      },
      {
        type: 'toggle',
        id: 'asta_ult',
        text: `Astral Blessing SPD Bonus`,
        short: 'SPD Boost',
        sub: 'SPD+',
        ...talents.ult,
        show: true,
        default: true,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'asta_a2',
        text: `A2 Basic ATK Burn`,
        short: 'Burn',
        sub: 'Basic ATK Burn DoT',
        ...talents.a2,
        show: a.a2,
        default: true,
        debuff: true,
        duration: 3,
        chance: { base: 0.8, fixed: false },
        debuffElement: Element.FIRE,
      },
    ],
    teammate: ['charging', 'asta_ult', 'asta_a2'],
    hits: (form) => {
      const burn = hit(TalentType.NONE, 'Burn DMG', percent(talents.normal) * 0.5, 0, {
        property: TalentProperty.DOT,
        chance: { base: 0.8, fixed: false },
        debuffElement: Element.FIRE,
      })
      return {
        BASIC_SCALING: [
          hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { energy: 20, sum: true }),
          ...(form.asta_a2 ? [burn] : []),
        ],
        SKILL_SCALING: [
          hit(TalentType.SKILL, 'First Hit', percent(talents.skill), 10),
          hit(TalentType.SKILL, `Bounce`, percent(talents.skill), 5),
          hit(
            TalentType.SKILL,
            'Max Single Target DMG',
            [{ scaling: percent(talents.skill), hits: c >= 1 ? 6 : 5, multiplier: Stats.ATK }],
            10 + 5 * (c >= 1 ? 6 : 5),
            { sum: true },
          ),
        ],
        TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 0.5, 20, { sum: true })],
        DOT_SCALING: form.asta_a2 ? [{ ...burn, overrideIndex: index, dotType: DebuffTypes.BURN }] : [],
      }
    },
    buffs: [
      {
        stat: Stats.P_ATK,
        name: `Talent`,
        value: (f) => f.charging * percent(talents.talent),
        when: (f) => f.charging,
        to: 'team',
      },
      {
        stat: Stats.P_DEF,
        name: `Talent (Ascension 6)`,
        value: (f) => f.charging * 0.06,
        when: (f) => f.charging && a.a6,
      },
      {
        stat: Stats.SPD,
        name: `Ultimate`,
        value: flat(talents.ult),
        when: (f) => f.asta_ult,
        to: 'team',
      },
      {
        stat: Stats.FIRE_DMG,
        name: `Ascension 4 Passive`,
        value: 0.18,
        when: () => a.a4,
        to: 'team',
      },
      {
        stat: Stats.ERR,
        name: `Eidolon 4`,
        value: 0.15,
        when: (f) => c >= 4 && f.charging >= 2,
      },
      { when: (f) => f.asta_a2, debuff: DebuffTypes.BURN },
    ],
  }),
)
