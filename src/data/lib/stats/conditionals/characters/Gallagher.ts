import { effect, output } from '@src/domain/stats'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { toPercentage } from '@src/core/utils/data_format'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, flat, hitsFor, percent } from '../kit'
import { gallagherText } from './text/Gallagher'

const hit = hitsFor(Element.FIRE)

export default defineKit(
  '1301',
  'Gallagher',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  gallagherText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'gall_ba',
        text: `Enhanced Basic Attack`,
        short: 'Nectar Blitz',
        sub: 'Enhanced Basic ATK',
        ...talents.ult,
        show: true,
        default: true,
        sync: true,
      },
      {
        type: 'toggle',
        id: 'besotted',
        text: `Besotted`,
        short: 'Besotted',
        sub: 'Break Vulnerability+',
        ...talents.talent,
        show: true,
        default: true,
        debuff: true,
        duration: c >= 4 ? 3 : 2,
      },
      {
        type: 'toggle',
        id: 'gall_ba_debuff',
        text: `Enhanced BA ATK Reduction`,
        short: talents.normal_alt.title,
        sub: 'Enemy ATK−',
        ...talents.normal_alt,
        show: true,
        default: true,
        debuff: true,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'gall_c2',
        text: `E2 Effect RES Bonus`,
        short: talents.c2.title,
        sub: 'E2: Effect RES+',
        ...talents.c2,
        show: c >= 2,
        default: false,
        duration: 2,
      },
    ],
    teammate: ['besotted', 'gall_ba_debuff'],
    ally: ['gall_c2'],
    hits: (form) => ({
      SKILL_SCALING: [
        {
          name: 'Skill Healing',
          value: [],
          flat: flat(talents.skill),
          element: TalentProperty.HEAL,
          property: TalentProperty.HEAL,
          type: TalentType.NONE,
          sum: true,
        },
      ],
      ULT_SCALING: [hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { energy: 5, sum: true })],
      TALENT_SCALING: [
        {
          name: 'Besotted Healing On-Hit',
          value: [],
          flat: flat(talents.talent, 1),
          element: TalentProperty.HEAL,
          property: TalentProperty.HEAL,
          type: TalentType.NONE,
          sum: true,
        },
      ],
      TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 0.5, 20, { sum: true })],
      BASIC_SCALING: form.gall_ba
        ? [
            {
              name: 'Single Target',
              value: [{ scaling: percent(talents.normal_alt), multiplier: Stats.ATK }],
              element: Element.FIRE,
              property: TalentProperty.NORMAL,
              type: TalentType.BA,
              break: 30,
              energy: 20,
              sum: true,
              hitSplit: [0.25, 0.15, 0.6],
            },
          ]
        : [
            {
              name: 'Single Target',
              value: [{ scaling: percent(talents.normal), multiplier: Stats.ATK }],
              element: Element.FIRE,
              property: TalentProperty.NORMAL,
              type: TalentType.BA,
              break: 10,
              energy: 20,
              sum: true,
              hitSplit: [0.5, 0.5],
            },
          ],
    }),
    buffs: [
      {
        stat: StatsObjectKeys.BREAK_VUL,
        name: `Besotted`,
        value: percent(talents.talent),
        when: (f) => f.besotted,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: StatsObjectKeys.ATK_REDUCTION,
        name: `Enhanced Basic ATK`,
        value: percent(talents.normal_alt, 1),
        when: (f) => f.gall_ba_debuff,
        to: 'team',
        debuff: DebuffTypes.ATK_RED,
      },
      {
        stat: Stats.E_RES,
        name: `Eidolon 1`,
        value: 0.5,
        when: () => c >= 1,
      },
      {
        stat: Stats.E_RES,
        name: `Skill (Eidolon 2)`,
        value: 0.3,
        when: (f) => f.gall_c2,
        to: 'ally',
      },
      {
        stat: StatsObjectKeys.BREAK_EFF,
        name: `Eidolon 6`,
        value: 0.2,
        when: () => c >= 6,
      },
      {
        stat: Stats.BE,
        name: 'Eidolon 6',
        value: 0.2,
        when: () => c >= 6,
      },
      { flag: StatsObjectKeys.BA_ALT, when: (f) => f.gall_ba },
    ],
    post: (base) => {
      if (a.a2)
        base.CALLBACK.push(
          output(
            effect(
              { id: '1301:kit:a2', label: 'Gallagher: Outgoing Healing from Break Effect', kind: 'threshold' },
              (x) => {
                x[Stats.HEAL].push({
                  name: `Ascension 2 Passive`,
                  source: 'Self',
                  value: _.min([base.getValue(Stats.BE) * 0.5, 0.75]),
                  base: toPercentage(_.min([base.getValue(Stats.BE), 1.5])),
                  multiplier: 0.5,
                })
                return x
              },
            ),
          ),
        )
    },
  }),
)
