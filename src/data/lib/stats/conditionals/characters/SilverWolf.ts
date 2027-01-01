import { addDebuff, findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { silverWolfText } from './text/SilverWolf'

const hit = hitsFor(Element.QUANTUM)

export default defineKit(
  '1006',
  'Silver Wolf',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  silverWolfText,
  ({ c, a, talents, team }) => {
    const elements = _.compact(_.uniq(_.map(team, (item) => findCharacter(item.cId)?.element)))
    return {
      content: [
        {
          type: 'element',
          id: 'sw_implant',
          text: `Skill Weakness Implant`,
          short: 'Extra Weakness',
          sub: 'Weakness+, RES−',
          ...talents.skill,
          show: true,
          default: Element.QUANTUM,
          options: _.map(elements, (item) => ({ name: item, value: item })),
          duration: 3,
          debuff: true,
          chance: { base: percent(talents.skill), fixed: false },
        },
        {
          type: 'toggle',
          id: 'sw_skill',
          text: `Skill RES Shred`,
          short: 'All-Type RES Reduction',
          sub: 'Enemy All-Type RES−',
          ...talents.skill,
          show: true,
          default: true,
          duration: 2,
          debuff: true,
          chance: { base: 1, fixed: false },
        },
        {
          type: 'toggle',
          id: 'sw_ult',
          text: `Ult DEF Reduction`,
          short: 'DEF Reduction',
          sub: 'Enemy DEF−',
          ...talents.ult,
          show: true,
          default: true,
          duration: 3,
          debuff: true,
          chance: { base: percent(talents.ult), fixed: false },
        },
        {
          type: 'toggle',
          id: 'atk_bug',
          text: `Bug [ATK]`,
          short: 'Bug [ATK]',
          sub: 'Enemy ATK−',
          ...talents.talent,
          show: true,
          default: true,
          duration: a.a2 ? 4 : 3,
          debuff: true,
          chance: { base: percent(talents.talent, 3), fixed: false },
        },
        {
          type: 'toggle',
          id: 'def_bug',
          text: `Bug [DEF]`,
          short: 'Bug [DEF]',
          sub: 'Enemy DEF−',
          ...talents.talent,
          show: true,
          default: true,
          duration: a.a2 ? 4 : 3,
          debuff: true,
          chance: { base: percent(talents.talent, 3), fixed: false },
        },
        {
          type: 'toggle',
          id: 'spd_bug',
          text: `Bug [SPD]`,
          short: 'Bug [SPD]',
          sub: 'Enemy SPD−',
          ...talents.talent,
          show: true,
          default: true,
          debuff: true,
          chance: { base: percent(talents.talent, 3), fixed: false },
          duration: a.a2 ? 4 : 3,
        },
        {
          type: 'toggle',
          id: 'sw_c2',
          reapplies: c >= 2,
          text: `E2 Vulnerability`,
          short: 'Vulnerability',
          sub: 'E2: Vulnerability+',
          ...talents.c2,
          show: c >= 2,
          default: true,
          debuff: true,
        },
      ],
      teammate: ['sw_implant', 'sw_skill', 'sw_ult', 'atk_bug', 'def_bug', 'spd_bug', 'sw_c2'],
      hits: {
        BASIC_SCALING: [
          hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, {
            energy: 20,
            sum: true,
            hitSplit: [0.25, 0.25, 0.5],
          }),
        ],
        SKILL_SCALING: [
          hit(TalentType.SKILL, 'Single Target', percent(talents.skill, 2), 20, { energy: 30, sum: true }),
        ],
        ULT_SCALING: [hit(TalentType.ULT, 'AoE', percent(talents.ult, 2), 30, { energy: 5, sum: true })],
        TECHNIQUE_SCALING: [hit(TalentType.TECH, 'AoE', 0.8, 20, { sum: true })],
      },
      buffs: [
        {
          stat: StatsObjectKeys.ALL_TYPE_RES_RED,
          name: `Skill`,
          value: percent(talents.skill, 1),
          when: (f) => f.sw_skill,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        {
          stat: StatsObjectKeys.DEF_REDUCTION,
          name: `Ultimate`,
          value: percent(talents.ult, 1),
          when: (f) => f.sw_ult,
          to: 'team',
          debuff: DebuffTypes.DEF_RED,
        },
        {
          stat: StatsObjectKeys.ATK_REDUCTION,
          name: `Bug [ATK]`,
          value: percent(talents.talent),
          when: (f) => f.atk_bug,
          to: 'team',
          debuff: DebuffTypes.ATK_RED,
        },
        {
          stat: StatsObjectKeys.DEF_REDUCTION,
          name: `Bug [DEF]`,
          value: percent(talents.talent, 1),
          when: (f) => f.def_bug,
          to: 'team',
          debuff: DebuffTypes.DEF_RED,
        },
        {
          stat: StatsObjectKeys.SPD_REDUCTION,
          name: `Bug [SPD]`,
          value: percent(talents.talent, 2),
          when: (f) => f.spd_bug,
          to: 'team',
          debuff: DebuffTypes.SPD_RED,
        },
        {
          stat: StatsObjectKeys.VULNERABILITY,
          name: `Eidolon 2`,
          value: 0.2,
          when: (f) => f.sw_c2,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        {
          stat: Stats.P_ATK,
          name: `Ascension 6 Passive`,
          value: (_f, x) => _.min([0.5, x.getValue(Stats.EHR)]),
          when: () => a.a6,
          at: 'convert',
          id: 'a6',
          label: 'ATK from EHR',
          kind: 'threshold',
        },
        {
          stat: Stats.ALL_DMG,
          name: `Eidolon 6`,
          value: (_f, _x, { debuffs }) => _.min([_.sumBy(debuffs, (item) => item.count), 5]) * 0.2,
          when: () => c >= 6,
          at: 'late',
        },
      ],
      self: (base, form, { debuffs, weakness }) => {
        // `shared` reads this flag, so it must not outlive the implant that set it
        form.sw_implant_ally = false
        if (form.sw_implant) {
          const isQuantumWeak = _.includes(weakness, form.sw_implant)
          if (isQuantumWeak) {
            form.sw_implant_ally = false
          } else {
            form.sw_implant_ally = true
            weakness.push(form.sw_implant)
            base[`${form.sw_implant.toUpperCase()}_RES_RED`].push({
              name: `Skill`,
              source: 'Self',
              value: 0.2,
            })
            addDebuff(debuffs, DebuffTypes.OTHER)
          }
        }
      },
      shared: (base, form) => {
        if (form.sw_implant_ally)
          base[`${form.sw_implant.toUpperCase()}_RES_RED`].push({
            name: `Skill`,
            source: 'Silver Wolf',
            value: 0.2,
          })
      },
      post: (base) => {
        // counts debuffs, so it waits until every kit has registered its own
        if (c >= 4)
          base.CALLBACK.push((x, debuffs) => {
            x.ULT_SCALING.push(
              hit(
                TalentType.NONE,
                'Additional DMG Per Debuff',
                0.2 * _.min([_.sumBy(debuffs, (item) => item.count), 5]),
                0,
                { property: TalentProperty.ADD, sum: true },
              ),
            )
            return x
          })
      },
    }
  },
)
