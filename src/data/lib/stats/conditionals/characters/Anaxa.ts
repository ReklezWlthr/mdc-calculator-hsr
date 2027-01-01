import { addDebuff, findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { Element, PathType, Stats, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, percent, hitsFor } from '../kit'
import { anaxaText } from './text/Anaxa'

const hit = hitsFor(Element.WIND)

export default defineKit(
  '1405',
  'Anaxa',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  anaxaText,
  ({ c, a, talents, team }) => {
    let globalImplant = []
    let disclosed = false // Qualitative Disclosure was counted during set-up
    const eruditionCount = _.filter(team, (m) => findCharacter(m.cId)?.path === PathType.ERUDITION).length
    return {
      content: [
        {
          type: 'multiple',
          id: 'anaxa_implant',
          reapplies: c >= 2 ? 1 : false,
          text: `Weakness Implant`,
          short: talents.talent.title,
          sub: 'Added Weakness types',
          ...talents.talent,
          show: true,
          default: [],
          options: _.map(
            _.filter(Element, (item) => item !== Element.NONE),
            (item) => ({ name: item, value: item }),
          ),
          duration: 3,
          debuff: true,
        },
        {
          type: 'toggle',
          id: 'sublimation',
          text: `Sublimation`,
          short: 'Sublimation',
          sub: 'Adds all Weaknesses',
          ...talents.ult,
          show: true,
          default: false,
          duration: 1,
          expireTurnStart: true,
          debuff: true,
        },
        {
          type: 'toggle',
          id: 'anaxa_c1',
          text: `E1 DEF Reduction`,
          short: 'Magician, Isolated by Stars',
          sub: 'E1: Enemy DEF−',
          ...talents.c1,
          show: c >= 1,
          default: true,
          duration: 2,
          debuff: true,
        },
        {
          type: 'number',
          id: 'anaxa_c4',
          text: `E4 ATK Bonus Stacks`,
          short: talents.c4.title,
          sub: 'E4, Stacks: ATK+',
          ...talents.c4,
          show: c >= 4,
          default: 1,
          min: 0,
          max: 2,
          duration: 2,
        },
      ],
      teammate: ['anaxa_implant', 'sublimation', 'anaxa_c1'],
      hits: (_f, { globalMod }) => {
        return {
          TECHNIQUE_SCALING: [],
          BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
          SKILL_SCALING: [
            hit(
              TalentType.SKILL,
              'Total Single Target DMG',
              [{ scaling: percent(talents.skill), multiplier: Stats.ATK, hits: 5 }],
              50,
              { sum: true, bonus: globalMod.enemy_count * 0.2 },
            ),
            hit(TalentType.SKILL, 'Bounce DMG', percent(talents.skill), 10, {
              sum: false,
              bonus: globalMod.enemy_count * 0.2,
            }),
          ],
          ULT_SCALING: [hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { sum: true })],
        }
      },
      buffs: [
        { stat: StatsObjectKeys.FINAL_DMG, name: `Eidolon 6`, value: 0.3, when: () => c >= 6 },
        {
          stat: Stats.CRIT_DMG,
          name: `Ascension 4 Passive`,
          value: 1.4,
          when: () => (a.a4 || c >= 6) && (eruditionCount === 1 || c >= 6),
        },
        {
          stat: Stats.ALL_DMG,
          name: `Ascension 4 Passive`,
          value: 0.5,
          when: () => (a.a4 || c >= 6) && (eruditionCount >= 2 || c >= 6),
        },
        {
          stat: StatsObjectKeys.DEF_REDUCTION,
          name: `Eidolon 1`,
          value: 0.16,
          when: (f) => f.anaxa_c1,
          to: 'team',
          debuff: DebuffTypes.DEF_RED,
        },
        {
          stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
          name: `Eidolon 2`,
          value: 0.2,
          when: () => c >= 2,
          to: 'team',
        },
        {
          stat: Stats.P_ATK,
          name: `Eidolon 4`,
          value: (f) => 0.3 * f.anaxa_c4,
          when: (f) => f.anaxa_c4,
        },
        {
          stat: StatsObjectKeys.ADD_DEBUFF,
          name: `Sublimation`,
          when: (f) => f.sublimation,
          to: 'others',
        },
        {
          stat: Stats.ALL_DMG,
          name: `Ascension 4 Passive`,
          value: 0.5,
          when: () => (a.a4 && eruditionCount >= 2) || c >= 6,
          to: 'others',
        },
        // the weakness count is read at post, after every slot has implanted its own
        {
          stat: StatsObjectKeys.ADD_DEBUFF,
          name: 'Qualitative Disclosure',
          when: (_f, _x, { weakness }) => _.size(weakness) >= 5,
          to: 'team',
          at: 'post',
        },
        {
          stat: Stats.ALL_DMG,
          name: `Qualitative Disclosure`,
          value: percent(talents.talent),
          when: (_f, _x, { weakness }) => _.size(weakness) >= 5,
          at: 'post',
        },
        {
          stat: StatsObjectKeys.DEF_PEN,
          name: `Ascension 6 Passive`,
          value: (_f, _x, { weakness }) => 0.04 * _.size(weakness),
          when: () => a.a6,
          at: 'post',
        },
      ],
      self: (base, form, { debuffs, weakness, globalMod }) => {
        if (_.size(form.anaxa_implant)) {
          const newImplant = _.filter<Element>(form.anaxa_implant, (item) => !_.includes(weakness, item))
          weakness.push(...newImplant)
          _.forEach(newImplant, (item) =>
            base.ADD_DEBUFF.push({
              name: `${item} Weakness Implant`,
              source: 'Self',
            }),
          )
          globalImplant = newImplant
          addDebuff(debuffs, DebuffTypes.OTHER, _.size(newImplant))
        }
        if (form.sublimation) {
          weakness.push(
            ..._.filter<Element>(
              _.filter(Element, (item) => item !== Element.NONE),
              (item) => !_.includes(weakness, item),
            ),
          )
          base.ADD_DEBUFF.push({
            name: `Sublimation`,
            source: 'Self',
          })
        }
        addDebuff(debuffs, DebuffTypes.OTHER)
        disclosed = _.size(weakness) >= 5
        if (disclosed) addDebuff(debuffs, DebuffTypes.OTHER)
      },
      shared: (base, form, _2, { weakness }) => {
        if (_.size(form.anaxa_implant)) {
          _.forEach(globalImplant, (item) =>
            base.ADD_DEBUFF.push({
              name: `${item} Weakness Implant`,
              source: 'Anaxa',
            }),
          )
        }
      },
      // counted here if a later slot's implant was what reached 5 weaknesses
      post: (base, _form, { debuffs, weakness }) => {
        if (!base.SUMMON_ID && !disclosed && _.size(weakness) >= 5) addDebuff(debuffs, DebuffTypes.OTHER)
      },
    }
  },
)
