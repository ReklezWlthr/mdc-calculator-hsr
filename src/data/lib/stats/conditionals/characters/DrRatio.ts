import { ordered, output } from '@src/domain/stats'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { drRatioText } from './text/DrRatio'

const hit = hitsFor(Element.IMAGINARY)

export default defineKit(
  '1305',
  'Dr. Ratio',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  drRatioText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'number',
        id: 'ratio_a2',
        text: `Summation Stacks`,
        short: talents.a2.title,
        sub: 'Stacks: CR+, CDMG+',
        ...talents.a2,
        show: a.a2,
        default: c >= 1 ? 4 : 0,
        min: c >= 1 ? 4 : 0,
        max: c >= 1 ? 10 : 6,
      },
      {
        type: 'toggle',
        id: 'ratio_a4',
        text: `A4 Effect RES Reduction`,
        short: 'Effect RES Reduction',
        sub: 'Enemy Effect RES−',
        ...talents.a4,
        show: a.a4,
        default: true,
        debuff: true,
        chance: { base: 1, fixed: false },
        duration: 2,
      },
    ],
    teammate: ['ratio_a4'],
    hits: {
      BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
      SKILL_SCALING: [hit(TalentType.SKILL, 'Single Target', percent(talents.skill), 20, { sum: true })],
      ULT_SCALING: [hit(TalentType.ULT, 'Single Target', percent(talents.ult), 30, { sum: true })],
    },
    buffs: [
      {
        stat: Stats.CRIT_RATE,
        name: `Ascension 2 Passive`,
        value: (f) => f.ratio_a2 * 0.025,
        when: (f) => f.ratio_a2,
      },
      {
        stat: Stats.CRIT_DMG,
        name: `Ascension 2 Passive`,
        value: (f) => f.ratio_a2 * 0.05,
        when: (f) => f.ratio_a2,
      },
      {
        stat: StatsObjectKeys.E_RES_RED,
        name: `Skill`,
        value: 0.1,
        when: (f) => f.ratio_a4,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: StatsObjectKeys.TALENT_DMG,
        name: `Eidolon 6`,
        value: 0.5,
        when: () => c >= 6,
      },
    ],
    post: (base) => {
      base.CALLBACK.push(
        output(
          ordered(-999, function (x, d) {
            const count = _.sumBy(d, (item) => item.count)
            base.TALENT_SCALING = [
              hit(TalentType.TALENT, 'Skill DMG', percent(talents.talent), 10, {
                property: TalentProperty.FUA,
                chance: { base: _.min([0.4 + count * 0.2, 1]), fixed: true },
                sum: true,
              }),
            ]
            if (a.a6 && count >= 3)
              base[Stats.ALL_DMG].push({
                name: `Ascension 6 Passive`,
                source: 'Self',
                value: _.min([0.1 * count, 0.5]),
              })
            if (c >= 2 && count)
              base.TALENT_SCALING.push(
                hit(TalentType.NONE, 'Additional DMG per Debuff', 0.2 * count, 0, {
                  property: TalentProperty.ADD,
                  sum: true,
                }),
              )
            return x
          }),
        ),
      )
    },
  }),
)
