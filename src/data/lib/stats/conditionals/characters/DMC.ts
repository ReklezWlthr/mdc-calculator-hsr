import { findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { Element, Stats, TalentType } from '@src/domain/constant'
import { defineKit, hitsFor, percent, heal } from '../kit'
import { dmcText } from './text/DMC'

const hit = hitsFor(Element.PHYSICAL)

export default defineKit(
  '8001',
  'Trailblazer (Destruction)',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  dmcText,
  ({ c, a, talents, team }) => {
    const names = _.map(team, (item) => findCharacter(item?.cId)?.name)
    return {
      content: [
        {
          type: 'number',
          id: 'dmc_talent',
          text: `Perfect Pickoff Stacks`,
          short: talents.talent.title,
          sub: 'Stacks: ATK+',
          ...talents.talent,
          show: true,
          default: 2,
          min: 0,
          max: 2,
        },
      ],
      hits: {
        BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
        SKILL_SCALING: [
          hit(TalentType.SKILL, 'Main Target', percent(talents.skill), 20, { bonus: a.a6 ? 0.25 : 0, sum: true }),
          hit(TalentType.SKILL, 'Adjacent', percent(talents.skill), 10),
        ],
        ULT_SCALING: [
          hit(TalentType.ULT, 'Blowout: Farewell Hit', percent(talents.ult), 30, { sum: true }),
          hit(TalentType.ULT, 'Blowout: RIP Home Run Main', percent(talents.ult, 1), 30, { bonus: a.a6 ? 0.25 : 0 }),
          hit(TalentType.ULT, 'Blowout: RIP Home Run Adjacent', percent(talents.ult, 2), 20),
        ],
        TALENT_SCALING: [...(c >= 2 ? [heal('E2 Healing', [{ scaling: 0.05, multiplier: Stats.ATK }])] : [])],
      },
      buffs: [
        {
          stat: Stats.P_ATK,
          name: 'Talent',
          value: (f) => percent(talents.talent) * f.dmc_talent,
          when: (f) => f.dmc_talent,
        },
        {
          stat: Stats.P_DEF,
          name: 'Ascension 4 Passive',
          value: (f) => 0.1 * f.dmc_talent,
          when: (f) => f.dmc_talent && a.a4,
        },
        { stat: Stats.CRIT_RATE, name: 'Eidolon 4', value: 0.25, when: (_f, _x, { broken }) => c >= 4 && broken },
      ],
    }
  },
)
