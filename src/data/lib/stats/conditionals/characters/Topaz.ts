import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { topazText } from './text/Topaz'

const hit = hitsFor(Element.FIRE)

export default defineKit(
  '1112',
  'Topaz and Numby',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  topazText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'debt',
        text: `Proof of Debt`,
        short: 'Proof of Debt',
        sub: 'FUA Vulnerability+',
        ...talents.skill,
        show: true,
        default: true,
        debuff: true,
      },
      {
        type: 'number',
        id: 'debtor',
        text: `Debtor`,
        short: 'Debtor',
        sub: 'E1, Stacks: FUA CDMG+',
        ...talents.c1,
        show: c >= 1,
        default: 2,
        min: 0,
        max: 2,
        debuff: true,
      },
      {
        type: 'toggle',
        id: 'windfall',
        text: `Windfall Bonanza!`,
        short: 'Windfall Bonanza!',
        sub: 'Numby DMG+, CDMG+',
        ...talents.ult,
        show: true,
        default: true,
      },
    ],
    teammate: ['debt', 'debtor'],
    hits: (form) => ({
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, {
          property: a.a2 ? TalentProperty.FUA : TalentProperty.NORMAL,
          sum: true,
        }),
      ],
      SKILL_SCALING: [
        hit(
          TalentType.SKILL,
          'Single Target',
          percent(talents.skill, 1) + (form.windfall ? percent(talents.ult) : 0),
          20,
          {
            property: TalentProperty.FUA,
            res_pen: form.windfall && c >= 6 ? 0.1 : 0,
            cd: form.windfall ? percent(talents.ult, 1) : 0,
            sum: true,
            hitSplit: form.windfall
              ? [0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.3]
              : [1 / 7, 1 / 7, 1 / 7, 1 / 7, 1 / 7, 1 / 7, 1 / 7],
          },
        ),
      ],
      TALENT_SCALING: [
        hit(
          TalentType.TALENT,
          'Single Target',
          percent(talents.talent) + (form.windfall ? percent(talents.ult) : 0),
          20,
          {
            property: TalentProperty.FUA,
            res_pen: form.windfall && c >= 6 ? 0.1 : 0,
            cd: form.windfall ? percent(talents.ult, 1) : 0,
            sum: true,
            hitSplit: form.windfall
              ? [0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.1, 0.3]
              : [1 / 7, 1 / 7, 1 / 7, 1 / 7, 1 / 7, 1 / 7, 1 / 7],
            summon: true,
          },
        ),
      ],
    }),
    buffs: [
      {
        stat: StatsObjectKeys.FUA_VUL,
        name: 'Proof of Debt',
        value: percent(talents.skill),
        when: (f) => f.debt,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: StatsObjectKeys.FUA_CD,
        name: 'Debtor',
        value: (f) => f.debtor * 0.25,
        when: (f) => f.debtor,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: StatsObjectKeys.ADD_DEBUFF,
        name: 'Debtor',
        when: (f) => f.debtor,
        to: 'team',
      },
      {
        stat: Stats.ALL_DMG,
        name: 'Ascension 4 Passive',
        value: 0.15,
        when: (_f, _x, { weakness }) => a.a4 && _.includes(weakness, Element.FIRE),
        at: 'post',
      },
    ],
  }),
)
