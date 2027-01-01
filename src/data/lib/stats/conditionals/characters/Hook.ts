import { countDot, findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent, heal } from '../kit'
import { hookText } from './text/Hook'

const hit = hitsFor(Element.FIRE)

export default defineKit(
  '1109',
  'Hook',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  hookText,
  ({ c, a, level, talents, team, index }) => {
    const { skill } = level
    const names = _.map(team, (item) => findCharacter(item?.cId)?.name)
    return {
      content: [
        {
          type: 'toggle',
          id: 'hook_enhanced_skill',
          unique: true,
          text: `Enhanced Skill`,
          short: talents.ult.title,
          sub: 'Enhanced Skill',
          ...talents.ult,
          show: true,
          default: true,
          sync: true,
        },
        {
          type: 'toggle',
          id: 'hook_skill',
          text: `Skill Burn`,
          short: talents.skill.title,
          sub: 'Burn DoT',
          ...talents.skill,
          show: true,
          default: true,
          debuff: true,
          chance: { base: 1, fixed: false },
          duration: c >= 2 ? 3 : 2,
          debuffElement: Element.FIRE,
        },
        {
          type: 'toggle',
          id: 'hook_tech',
          text: `Technique Burn`,
          short: talents.technique.title,
          sub: 'Burn DoT',
          ...talents.technique,
          show: true,
          default: true,
          debuff: true,
          chance: { base: 1, fixed: false },
          duration: 3,
        },
      ],
      teammate: ['hook_skill', 'hook_tech'],
      hits: (form) => {
        const burn = hit(TalentType.NONE, 'Skill Burn DMG', calcScaling(0.25, 0.025, skill, 'dot'), 0, {
          property: TalentProperty.DOT,
          chance: { base: 1, fixed: false },
          debuffElement: Element.FIRE,
        })
        const talentBurn = hit(TalentType.NONE, 'Technique Burn DMG', percent(talents.normal) * 0.5, 0, {
          property: TalentProperty.DOT,
          chance: { base: 1, fixed: false },
          debuffElement: Element.FIRE,
        })
        return {
          BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
          ULT_SCALING: [
            hit(TalentType.ULT, 'Single Target', percent(talents.ult), 30, { sum: true, hitSplit: [0.3, 0.7] }),
          ],
          TALENT_SCALING: [
            hit(TalentType.NONE, 'Additional DMG', percent(talents.talent), 30, {
              property: TalentProperty.ADD,
              sum: true,
            }),
            ...(form.hook_skill && c >= 4 ? [burn] : []),
            ...(a.a2 ? [heal('Healing', [{ scaling: 0.05, multiplier: Stats.HP }])] : []),
          ],
          TECHNIQUE_SCALING: [
            hit(TalentType.ULT, 'Random Target', 0.5, 30, { sum: true }),
            ...(form.hook_tech ? [talentBurn] : []),
          ],
          SKILL_SCALING: [
            ...(form.hook_enhanced_skill
              ? [
                  hit(TalentType.SKILL, 'Main Target', percent(talents.skill_alt), 20, { sum: true }),
                  hit(TalentType.SKILL, `Adjacent`, percent(talents.skill_alt, 1), 10),
                ]
              : [hit(TalentType.SKILL, 'Single Target', percent(talents.skill), 20, { sum: true })]),
            ...(form.hook_skill ? [burn] : []),
          ],
          DOT_SCALING: [
            ...(form.hook_skill
              ? [
                  {
                    ...burn,
                    overrideIndex: index,
                    dotType: DebuffTypes.BURN,
                  },
                ]
              : []),
            ...(form.hook_tech
              ? [
                  {
                    ...talentBurn,
                    overrideIndex: index,
                    dotType: DebuffTypes.BURN,
                  },
                ]
              : []),
          ],
        }
      },
      buffs: [
        {
          stat: StatsObjectKeys.SKILL_DMG,
          name: 'Eidolon 1',
          value: 0.2,
          when: (f) => c >= 1 && f.hook_enhanced_skill,
        },
        { flag: StatsObjectKeys.SKILL_ALT, when: (f) => f.hook_enhanced_skill },
        {
          stat: Stats.ALL_DMG,
          name: 'Eidolon 6',
          value: 0.2,
          when: (_f, _x, { debuffs }) => countDot(debuffs, DebuffTypes.BURN) && c >= 6,
          at: 'post',
        },
        { when: (f) => f.hook_skill, debuff: DebuffTypes.BURN },
        { when: (f) => f.hook_tech, debuff: DebuffTypes.BURN },
      ],
    }
  },
)
