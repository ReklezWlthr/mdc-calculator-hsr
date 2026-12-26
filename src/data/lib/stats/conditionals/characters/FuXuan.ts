import { effect } from '@src/domain/stats'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, percent } from '../kit'
import { fuXuanText } from './text/FuXuan'

export default defineKit(
  '1208',
  'Fu Xuan',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  fuXuanText,
  ({ c, a, talents, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'knowledge',
        text: `Knowledge`,
        ...talents.skill,
        show: true,
        default: true,
        duration: 3,
      },
      {
        type: 'toggle',
        id: 'misfortune',
        text: `Misfortune Avoidance`,
        ...talents.talent,
        show: true,
        default: true,
        duration: 2,
      },

      {
        type: 'number',
        id: 'fx_c6',
        text: `Total HP Loss Tally`,
        ...talents.c6,
        show: c >= 6,
        default: 0,
        min: 0,
      },
    ],
    teammate: ['knowledge', 'misfortune'],
    hits: {
      BASIC_SCALING: [
        {
          name: 'Single Target',
          value: [{ scaling: percent(talents.normal), multiplier: Stats.HP }],
          element: Element.QUANTUM,
          property: TalentProperty.NORMAL,
          type: TalentType.BA,
          break: 10,
          energy: 20,
          sum: true,
        },
      ],
      ULT_SCALING: a.a4
        ? [
            {
              name: 'Ally Healing',
              value: [{ scaling: 0.05, multiplier: Stats.HP }],
              flat: 133,
              element: TalentProperty.HEAL,
              property: TalentProperty.HEAL,
              type: TalentType.ULT,
            },
          ]
        : [],
    },
    buffs: [
      {
        stat: Stats.CRIT_RATE,
        name: `Skill`,
        value: percent(talents.skill, 1),
        when: (f) => f.knowledge,
      },
      {
        stat: Stats.CRIT_DMG,
        name: `Eidolon 1`,
        value: 0.3,
        when: (f) => f.knowledge && c >= 1,
      },
      {
        stat: StatsObjectKeys.DMG_REDUCTION,
        name: `Talent`,
        value: percent(talents.talent),
        when: (f) => f.misfortune,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.X_HP,
        name: `Skill`,
        value: (_f, x) => ({
          value: percent(talents.skill) * x.getHP(true),
          base: x.getHP(true),
          multiplier: percent(talents.skill),
        }),
        when: (f) => f.knowledge,
        at: 'post',
      },
    ],
    shared: (base, form) => {
      if (form.knowledge) {
        base[Stats.CRIT_RATE].push({
          name: `Skill`,
          source: 'Fu Xuan',
          value: percent(talents.skill, 1),
        })
        base.CALLBACK.push(
          effect({ id: '1208:kit:skill_hp', label: 'Fu Xuan: Max HP buff', kind: 'aura', weight: -3 }, (x, d, w, all) => {
            x.X_HP.push({
              name: `Skill`,
              source: 'Fu Xuan',
              value: percent(talents.skill) * all[index].getHP(true),
              base: all[index].getHP(true),
              multiplier: percent(talents.skill),
            })
            return x
          }),
        )
        if (c >= 1)
          base[Stats.CRIT_DMG].push({
            name: `Eidolon 6`,
            source: 'Fu Xuan',
            value: 0.3,
          })
      }
    },
    post: (base, form) => {
      base.ULT_SCALING = [
        {
          name: 'AoE',
          value: [{ scaling: percent(talents.ult), multiplier: Stats.HP }],
          flat: form.fx_c6 ? _.min([base.getHP() * 1.2, form.fx_c6 * 2]) : 0,
          element: Element.QUANTUM,
          property: TalentProperty.NORMAL,
          type: TalentType.ULT,
          break: 20,
          energy: 5,
          sum: true,
        },
      ]
      if (a.a4) {
        base.ULT_SCALING.push({
          name: 'A4 Healing',
          value: [{ scaling: 0.05, multiplier: Stats.HP }],
          flat: 133,
          element: TalentProperty.HEAL,
          property: TalentProperty.HEAL,
          type: TalentType.ULT,
        })
      }
    },
  }),
)
