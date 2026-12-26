import _ from 'lodash'
import { teamOptionGenerator, toPercentage } from '@src/core/utils/data_format'
import { Element, Stats, TalentType } from '@src/domain/constant'
import { StatsObject } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { sundayText } from './text/Sunday'

const hit = hitsFor(Element.IMAGINARY)

// E6: CRIT Rate above 100% becomes CRIT DMG
const critOverflow = (source: string) => (x: StatsObject) => {
  const push = (cr: number) => {
    if (cr > 1)
      x[Stats.CRIT_DMG].push({
        name: 'Eidolon 6',
        source,
        value: (cr - 1) * 2,
        multiplier: 2,
        base: toPercentage(cr - 1),
      })
  }
  push(x.getValue(Stats.CRIT_RATE))
  if (x.SUMMON_STATS) push(x.SUMMON_STATS.getValue(Stats.CRIT_RATE))
  return x
}

export default defineKit(
  '1313',
  'Sunday',
  (c) => ({ basic: c >= 3 ? 1 : 0, skill: c >= 5 ? 2 : 0, ult: c >= 3 ? 2 : 0, talent: c >= 5 ? 2 : 0 }),
  sundayText,
  ({ c, talents, team, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'sunday_skill',
        text: `Benison of Paper and Rites`,
        ...talents.skill,
        show: true,
        default: false,
        duration: 2,
      },
      {
        type: 'element',
        id: 'sunday_ult',
        text: `The Beatified`,
        ...talents.ult,
        show: true,
        default: '1',
        duration: 3,
        options: _.filter(teamOptionGenerator(team), (item) => item.value !== (index + 1).toString()),
      },
      {
        type: 'toggle',
        id: 'sunday_tech',
        text: `The Glorious Mysteries`,
        ...talents.technique,
        show: true,
        default: true,
        duration: 2,
      },
      {
        type: 'number',
        id: 'sunday_e6',
        text: `E6 CRIT Rate Stacks`,
        ...talents.skill,
        show: c >= 6,
        default: 1,
        min: 0,
        max: 3,
        duration: 2,
      },
    ],
    teammate: ['sunday_tech', 'sunday_ult'],
    ally: ['sunday_skill', 'sunday_e6'],
    hits: { BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })] },
    buffs: [
      {
        stat: Stats.ALL_DMG,
        name: 'Skill',
        value: (_f, x) =>
          percent(talents.skill) + (x.SUMMON || x.SUMMON_STATS?.SUMMON_ID ? percent(talents.skill, 1) : 0),
        when: (f) => f.sunday_skill,
        ally: true,
        late: true,
      },
      {
        stat: Stats.CRIT_RATE,
        name: 'Talent',
        value: percent(talents.talent),
        when: (f) => f.sunday_skill && c < 6,
        ally: true,
      },
      { stat: 'DEF_PEN', name: 'Eidolon 1', value: 0.16, when: (f) => f.sunday_skill && c >= 1, ally: true },
      {
        stat: Stats.CRIT_RATE,
        name: 'Talent',
        value: (f) => percent(talents.talent) * f.sunday_e6,
        when: (f) => f.sunday_e6,
        ally: true,
      },
      { stat: Stats.ALL_DMG, name: 'Technique', value: 0.5, when: (f) => f.sunday_tech, team: true },
    ],
    // what only an ally gets: the extra summon entries, and the E6 overflow
    shared: (base, _form, aForm) => {
      if (aForm.sunday_skill && c >= 1) {
        base.SUMMON_DEF_PEN.push({ name: 'Eidolon 1', source: 'Sunday', value: 0.24 })
        base.SUMMON_STATS?.DEF_PEN.push({ name: 'Eidolon 1', source: 'Sunday', value: 0.4 })
      }
      if (aForm.sunday_e6) {
        base.SUMMON_STATS?.[Stats.CRIT_RATE].push({
          name: 'Talent',
          source: 'Sunday',
          value: percent(talents.talent) * aForm.sunday_e6,
        })
        base.CALLBACK.push(critOverflow('Sunday'))
      }
    },
    post: (base, form, _battle, team) => {
      _.forEach(team, (t, i) => {
        if (+form.sunday_ult - 1 === i) {
          const multiplier = percent(talents.ult)
          t.CALLBACK.push((x, d, w, all) => {
            const value = {
              name: `The Beatified`,
              source: 'Sunday',
              value: percent(talents.ult, 1) + multiplier * all[index].getValue(Stats.CRIT_DMG),
              multiplier,
              base: toPercentage(all[index].getValue(Stats.CRIT_DMG)),
              flat: toPercentage(percent(talents.ult, 1)),
            }
            x.X_CRIT_DMG.push(value)
            if (x.SUMMON_STATS) x.SUMMON_STATS.X_CRIT_DMG.push(value)
            return x
          })
          if (c >= 2) {
            const value = {
              name: 'Eidolon 2',
              source: 'Sunday',
              value: 0.3,
            }
            t[Stats.ALL_DMG].push(value)
            if (t.SUMMON_STATS) t.SUMMON_STATS[Stats.ALL_DMG].push(value)
          }
        }
      })
      if (form.sunday_e6) base.CALLBACK.push(critOverflow('Self'))
    },
  }),
)
