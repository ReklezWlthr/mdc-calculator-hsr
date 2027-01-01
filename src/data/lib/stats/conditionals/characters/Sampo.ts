import { output } from '@src/domain/stats'
import { countDot, findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { sampoText } from './text/Sampo'

const hit = hitsFor(Element.WIND)

export default defineKit(
  '1108',
  'Self',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  sampoText,
  ({ c, a, talents, team, index }) => {
    const names = _.map(team, (item) => findCharacter(item?.cId)?.name)
    return {
      content: [
        {
          type: 'toggle',
          id: 'sampo_ult',
          text: `Surprise Present DoT Vulnerability`,
          short: 'DoT Vulnerability',
          sub: 'DoT Vulnerability+',
          ...talents.ult,
          show: true,
          default: true,
          debuff: true,
          chance: { base: 1, fixed: false },
          duration: 2,
        },
        {
          type: 'number',
          id: 'sampo_wind_shear',
          text: `Talent Wind Shear`,
          short: 'Wind Shear',
          sub: 'Stacks: Wind Shear DoT',
          ...talents.talent,
          show: true,
          default: 1,
          min: 0,
          max: 5,
          debuff: true,
          chance: { base: 0.65, fixed: false },
          duration: a.a2 ? 4 : 3,
          debuffElement: Element.WIND,
        },
      ],
      teammate: ['sampo_ult', 'sampo_wind_shear'],
      hits: (form) => {
        const wind_shear = hit(TalentType.NONE, 'Wind Shear DMG', percent(talents.talent) + (c >= 6 ? 0.15 : 0), 0, {
          property: TalentProperty.DOT,
          chance: { base: 0.65, fixed: false },
          multiplier: form.sampo_wind_shear,
          debuffElement: Element.WIND,
          sum: true,
        })
        return {
          BASIC_SCALING: [
            hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true, hitSplit: [0.3, 0.3, 0.4] }),
          ],
          SKILL_SCALING: [
            hit(TalentType.SKILL, 'First Hit', percent(talents.skill), 10),
            hit(TalentType.SKILL, `Bounce`, percent(talents.skill), 5),
            hit(
              TalentType.SKILL,
              `Max Single Target DMG`,
              [{ scaling: percent(talents.skill), hits: c >= 1 ? 6 : 5, multiplier: Stats.ATK }],
              10 + (c >= 1 ? 5 : 4) * 5,
              { sum: true },
            ),
          ],
          ULT_SCALING: [
            hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { sum: true, hitSplit: [0.25, 0.25, 0.25, 0.25] }),
          ],
          TALENT_SCALING: form.sampo_wind_shear ? [wind_shear] : [],
          DOT_SCALING: form.sampo_wind_shear
            ? [
                {
                  ...wind_shear,
                  overrideIndex: index,
                  dotType: DebuffTypes.WIND_SHEAR,
                },
              ]
            : [],
        }
      },
      buffs: [
        {
          stat: StatsObjectKeys.DOT_VUL,
          name: 'Ultimate',
          value: percent(talents.ult, 1),
          when: (f) => f.sampo_ult,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        {
          add: StatsObjectKeys.WIND_SHEAR_STACK,
          amount: (f) => f.sampo_wind_shear,
          when: (f) => f.sampo_wind_shear,
          to: 'team',
          debuff: DebuffTypes.WIND_SHEAR,
        },
        {
          stat: StatsObjectKeys.WEAKEN,
          name: 'Ascension 6 Passive',
          value: 0.15,
          when: (_f, _x, { debuffs }) => countDot(debuffs, DebuffTypes.WIND_SHEAR) && a.a6,
          at: 'post',
        },
      ],
      post: (base, _1, { debuffs }) => {
        if (base.WIND_SHEAR_STACK >= 5)
          base.CALLBACK.push(
            output((x, d, w, all) => {
              const wind_shear = _.filter(
                _.flatMap(all, (item) => item.DOT_SCALING),
                (item) => _.includes([DebuffTypes.WIND_SHEAR, DebuffTypes.DOT], item.dotType),
              )
              x.SKILL_SCALING.push(
                ..._.map(wind_shear, (item, i) => ({
                  ...item,
                  chance: undefined,
                  name: `${names?.[item.overrideIndex]}'s ${item.name}`.replace('DMG', 'Detonation'),
                  ofOriginal: 0.08,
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
