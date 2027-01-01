import _ from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { StatsObject, StatsObjectKeys } from '../../baseConstant'
import { defineKit, flat, heal, hitsFor, percent, shield } from '../kit'
import { output } from '@src/domain/stats'
import { marchText } from './text/March'

const hit = hitsFor(Element.ICE)

export default defineKit(
  '1001',
  'March 7th',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  marchText,
  ({ c, a, talents }) => ({
    content: [
      {
        type: 'toggle',
        id: 'march_aggro',
        text: c >= 6 ? `Skill Shield Aggro & Healing` : `Skill Shield Aggro`,
        short: talents.skill.title,
        sub: c >= 6 ? 'Aggro+, E6: Healing' : 'Aggro+',
        ...talents.skill,
        show: true,
        default: false,
        duration: a.a4 ? 4 : 3,
      },
    ],
    ally: ['march_aggro'],
    hits: () => {
      const c4Scaling = c >= 4 ? [{ scaling: 0.3, multiplier: Stats.DEF }] : []
      return {
        BASIC_SCALING: [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { energy: 20, sum: true })],
        SKILL_SCALING: [
          shield('Skill Shield', [{ scaling: percent(talents.skill), multiplier: Stats.DEF }], {
            flat: flat(talents.skill, 1),
            sum: true,
          }),
          ...(c >= 2 ? [shield('Passive E2 Shield', [{ scaling: 0.24, multiplier: Stats.DEF }], { flat: 320 })] : []),
        ],
        ULT_SCALING: [
          hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, {
            energy: 5,
            sum: true,
            hitSplit: [0.25, 0.25, 0.25, 0.25],
          }),
          hit(TalentType.NONE, 'Frozen DMG', percent(talents.ult, 1), 0, {
            property: TalentProperty.FROZEN,
            chance: { base: 0.5 + (a.a6 ? 0.15 : 0), fixed: false },
          }),
        ],
        TECHNIQUE_SCALING: [
          hit(TalentType.NONE, 'Frozen DMG', 0.5, 0, {
            property: TalentProperty.FROZEN,
            chance: { base: 1, fixed: false },
          }),
        ],
        TALENT_SCALING: [
          hit(
            TalentType.TALENT,
            'Follow-Up Counter',
            [{ scaling: percent(talents.talent), multiplier: Stats.ATK }, ...c4Scaling],
            0,
            { property: TalentProperty.FUA, sum: true },
          ),
        ],
      }
    },
    buffs: [
      {
        stat: StatsObjectKeys.AGGRO,
        name: `Skill`,
        value: 5,
        when: (f) => f.march_aggro,
        to: 'ally',
      },
    ],
    post: (base, _form, _battle, team, allForm, callbacks) => {
      if (c < 6) return
      // one row per shielded ally, on their final Max HP and March's Outgoing Healing
      callbacks.push(
        output((_base, _debuffs, _weakness, all) => {
          _.forEach(all, (x, i) => {
            const shielded = _.compact([
              allForm[i]?.march_aggro && x,
              allForm[i]?.memo?.march_aggro && x?.SUMMON_STATS,
            ]) as StatsObject[]
            _.forEach(shielded, (unit) => {
              base.SKILL_SCALING.push(
                heal(
                  `E6 Turn-Start Healing (${unit.NAME})`,
                  [{ scaling: 0.04, multiplier: Stats.HP, override: unit.getHP() }],
                  { flat: 106 },
                ),
              )
            })
          })
          return all
        }),
      )
    },
  }),
)
