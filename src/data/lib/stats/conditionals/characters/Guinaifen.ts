import { output } from '@src/domain/stats'
import { countDebuff, findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { guinaifenText } from './text/Guinaifen'

const hit = hitsFor(Element.FIRE)

export default defineKit(
  '1210',
  'Guinaifen',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  guinaifenText,
  ({ c, a, talents, team, index }) => {
    const names = _.map(team, (item) => findCharacter(item?.cId)?.name)
    return {
      content: [
        {
          type: 'number',
          id: 'firekiss',
          text: `Firekiss Stacks`,
          short: 'Firekiss',
          sub: 'Stacks: Vulnerability+',
          ...talents.talent,
          show: true,
          default: 1,
          min: 0,
          max: c >= 6 ? 4 : 3,
          chance: { base: 1, fixed: false },
          debuff: true,
          duration: 1,
        },
        {
          type: 'toggle',
          id: 'gui_burn',
          text: `Skill Burn`,
          short: talents.skill.title,
          sub: 'Burn DoT',
          ...talents.skill,
          show: true,
          default: true,
          chance: { base: 1, fixed: false },
          debuff: true,
          duration: 2,
          debuffElement: Element.FIRE,
        },
        {
          type: 'toggle',
          id: 'gui_c1',
          text: `E1 Effect RES Reduction`,
          short: talents.c1.title,
          sub: 'E1: Enemy Effect RES−',
          ...talents.c1,
          show: c >= 1,
          default: true,
          chance: { base: 1, fixed: false },
          debuff: true,
          duration: 2,
        },
        {
          type: 'toggle',
          id: 'gui_c2',
          text: `Enhanced Burn DMG`,
          short: talents.c2.title,
          sub: 'E2: Burn DoT+',
          ...talents.c2,
          show: c >= 2,
          default: true,
          unique: true,
        },
      ],
      teammate: ['firekiss', 'gui_burn', 'gui_c1', 'gui_c2'],
      hits: (form) => {
        const burn = hit(TalentType.NONE, 'Burn DMG', percent(talents.skill, 2) + (form.gui_c2 ? 0.4 : 0), 0, {
          property: TalentProperty.DOT,
          chance: { base: 1, fixed: false },
          debuffElement: Element.FIRE,
          sum: true,
        })
        return {
          BASIC_SCALING: [
            hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true }),
            ...(form.gui_burn && a.a2 ? [{ ...burn, chance: { base: 0.8, fixed: false } }] : []),
          ],
          SKILL_SCALING: [
            hit(TalentType.SKILL, 'Main Target', percent(talents.skill), 20, { sum: true }),
            hit(TalentType.SKILL, 'Adjacent', percent(talents.skill, 1), 10),
            ...(form.gui_burn ? [burn] : []),
          ],
          ULT_SCALING: [hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { sum: true })],
          TECHNIQUE_SCALING: [
            hit(TalentType.TECH, 'Bounce', 0.5, 5),
            hit(TalentType.TECH, 'Max Single Target DMG', [{ scaling: 0.5, multiplier: Stats.ATK, hits: 4 }], 20, {
              sum: true,
            }),
          ],
          DOT_SCALING: form.gui_burn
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
          stat: StatsObjectKeys.VULNERABILITY,
          name: 'Firekiss',
          value: (f) => percent(talents.talent) * f.firekiss,
          when: (f) => f.firekiss,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        {
          stat: StatsObjectKeys.E_RES_RED,
          name: 'Eidolon 1',
          value: 0.1,
          when: (f) => f.gui_c1,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        { when: (f) => f.gui_burn, debuff: DebuffTypes.BURN },
        {
          stat: Stats.ALL_DMG,
          name: 'Ascension 6 Passive',
          value: 0.2,
          when: (_f, _x, { debuffs }) => countDebuff(debuffs, DebuffTypes.BURN) && a.a6,
          at: 'post',
        },
      ],
      post: (base, _1, { debuffs }) => {
        base.CALLBACK.push(
          output((x, d, w, all) => {
            const burn = _.filter(
              _.flatMap(all, (item) => item.DOT_SCALING),
              (item) => _.includes([DebuffTypes.BURN, DebuffTypes.DOT], item.dotType),
            )
            x.ULT_SCALING.push(
              ..._.map(burn, (item, i) => ({
                ...item,
                chance: undefined,
                name: `${names?.[item.overrideIndex]}'s ${item.name}`.replace('DMG', 'Detonation'),
                ofOriginal: percent(talents.ult, 1),
                sum: true,
                detonate: true,
              })),
            )
            return x
          }),
        )
      },
    }
  },
)
