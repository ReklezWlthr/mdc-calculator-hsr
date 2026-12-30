import { countDot } from '@src/core/utils/finder'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { defineKit, hitsFor, percent } from '../kit'
import { servalText } from './text/Serval'

const hit = hitsFor(Element.LIGHTNING)

export default defineKit(
  '1103',
  'Serval',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  servalText,
  ({ c, a, talents, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'serval_skill',
        text: `Skill Shock`,
        short: talents.skill.title,
        sub: 'Shock DoT',
        ...talents.skill,
        show: true,
        default: true,
        debuff: true,
        chance: { base: a.a2 ? 1 : 0.8, fixed: false },
        duration: 2,
        debuffElement: Element.LIGHTNING,
      },
      {
        type: 'toggle',
        id: 'serval_tech',
        text: `Technique Shock`,
        short: talents.technique.title,
        sub: 'Shock DoT',
        ...talents.technique,
        show: true,
        default: true,
        debuff: true,
        chance: { base: 1, fixed: false },
        duration: 3,
        debuffElement: Element.LIGHTNING,
      },
      {
        type: 'toggle',
        id: 'serval_a6',
        text: `On-Kill ATK Bonus`,
        short: talents.a6.title,
        sub: 'ATK+',
        ...talents.a6,
        show: a.a6,
        default: true,
        duration: 2,
      },
    ],
    teammate: ['serval_skill', 'serval_tech'],
    hits: (form) => {
      const skillShock = hit(TalentType.NONE, 'Skill Shocked DMG', percent(talents.skill, 2), 0, {
        property: TalentProperty.DOT,
        debuffElement: Element.LIGHTNING,
      })
      const techniqueShock = hit(TalentType.NONE, 'Technique Shocked DMG', 0.5, 0, {
        property: TalentProperty.DOT,
        debuffElement: Element.LIGHTNING,
      })
      return {
        BASIC_SCALING: [
          hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true }),
          ...(c >= 1
            ? [
                hit(TalentType.NONE, 'E1 Additional DMG', percent(talents.normal) * 0.6, 10, {
                  property: TalentProperty.ADD,
                }),
              ]
            : []),
        ],
        SKILL_SCALING: [
          hit(TalentType.SKILL, 'Main Target', percent(talents.skill), 20, { sum: true }),
          hit(TalentType.SKILL, 'Adjacent', percent(talents.skill, 1), 10),
          ...(form.serval_skill ? [{ ...skillShock, chance: { base: a.a2 ? 1 : 0.8, fixed: false } }] : []),
        ],
        ULT_SCALING: [
          hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { sum: true }),
          ...(form.serval_skill && c >= 4 ? [{ ...skillShock, chance: { base: 1, fixed: false } }] : []),
        ],
        TALENT_SCALING: [
          hit(TalentType.NONE, 'Additional DMG', percent(talents.talent), 0, {
            property: TalentProperty.ADD,
            sum: true,
          }),
        ],
        TECHNIQUE_SCALING: [
          hit(TalentType.TECH, 'AoE', 0.5, 20, { sum: true }),
          ...(form.serval_tech ? [{ ...techniqueShock, chance: { base: 1, fixed: false } }] : []),
        ],
        DOT_SCALING: [
          ...(form.serval_skill ? [{ ...skillShock, overrideIndex: index, dotType: DebuffTypes.SHOCKED }] : []),
          ...(form.serval_tech ? [{ ...techniqueShock, overrideIndex: index, dotType: DebuffTypes.SHOCKED }] : []),
        ],
      }
    },
    buffs: [
      {
        stat: Stats.P_ATK,
        name: `Ascension 6 Passive`,
        value: 0.2,
        when: (f) => f.serval_a6,
      },
      {
        stat: Stats.ALL_DMG,
        name: `Eidolon 6`,
        value: 0.3,
        when: (_f, _x, { debuffs }) => c >= 6 && countDot(debuffs, DebuffTypes.SHOCKED),
        at: 'post',
      },
      // the Skill and the Technique inflict the same Shock
      { when: (f) => f.serval_skill || f.serval_tech, debuff: DebuffTypes.SHOCKED },
    ],
  }),
)
