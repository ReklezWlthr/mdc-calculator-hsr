import { addAllyExtra } from '../../allyExtra'
import { splitParts } from '@src/core/utils/split_parts'
import { addTrueCopies, afterAllRows } from '../../trueDmg'
import _, { add } from 'lodash'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { DebuffTypes } from '@src/domain/constant'
import { effect } from '@src/domain/stats'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, flat, hitsFor, percent } from '../kit'
import { astraText } from './text/Astra'

const hit = hitsFor(Element.QUANTUM)

export default defineKit(
  '1515',
  'Astra Yao',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }),
  astraText,
  ({ c, a, talents, team, index }) => ({
    content: [
      {
        type: 'toggle',
        id: 'astra_skill',
        text: `Shine for You in Every Hue`,
        short: talents.skill.title,
        sub: 'ATK+',
        ...talents.skill,
        show: true,
        default: true,
        duration: 3,
        expireTurnStart: true,
      },
      {
        type: 'toggle',
        id: 'astra_ult',
        reapplies: true,
        text: `Astral Encore`,
        short: talents.ult.title,
        sub: 'Vulnerability+',
        ...talents.ult,
        show: true,
        debuff: true,
        default: true,
        duration: 4,
        expireTurnStart: true,
      },
      {
        type: 'number',
        id: 'syncopation',
        text: `Syncopation`,
        short: 'Syncopation',
        sub: 'Stacks: Basic ATK DMG+',
        ...splitParts(talents.talent)[0],
        show: true,
        default: 10,
        min: 0,
        max: 10,
        duration: 3,
        expireTurnStart: true,
      },
    ],
    teammate: ['astra_skill', 'astra_ult', 'syncopation'],
    hits: (form) => ({
      BASIC_SCALING: form.astra_skill
        ? [
            hit(TalentType.BA, 'Cadenza Cascade - AoE', percent(talents.normal_alt), 20, {
              sum: true,
              multiplier: c >= 4 ? 1.6 : 1,
              hitSplit: [0.3, 0.3, 0.4],
            }),
          ]
        : [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
      ULT_SCALING: [hit(TalentType.ULT, 'AoE', percent(talents.ult), 20, { sum: true })],
      TALENT_SCALING: [
        hit(TalentType.BA, 'Minuet Pianissimo - Main', percent(talents.normal_alt2), 20, { sum: true }),
        hit(TalentType.BA, 'Minuet Pianissimo - Adjacent', percent(talents.normal_alt2, 1), 10),
      ],
    }),
    buffs: [
      { flag: StatsObjectKeys.BA_ALT, when: (f) => f.astra_skill },
      {
        stat: Stats.CRIT_RATE,
        name: 'Ascension 2 Passive',
        value: 0.5,
        when: () => a.a2,
      },
      {
        stat: StatsObjectKeys.VULNERABILITY,
        name: 'Ultimate',
        value: percent(talents.ult, 1),
        when: (f) => f.astra_ult,
        to: 'team',
        debuff: DebuffTypes.OTHER,
      },
      {
        stat: StatsObjectKeys.ALL_TYPE_RES_PEN,
        name: 'Eidolon 6',
        value: 0.2,
        when: (f) => f.astra_ult && c >= 6,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.BASIC_DMG,
        name: 'Syncopation',
        value: (f) => percent(talents.talent) * f.syncopation,
        when: (f) => f.syncopation,
        to: 'team',
      },
      {
        stat: Stats.ALL_DMG,
        name: 'Ascension 6 Passive',
        value: 0.4,
        when: (f) => f.syncopation && a.a6,
        to: 'team',
      },
      {
        stat: Stats.CRIT_DMG,
        name: 'Eidolon 2',
        value: (f) => 0.04 * f.syncopation,
        when: (f) => f.syncopation && c >= 2,
        to: 'team',
      },
      {
        stat: StatsObjectKeys.ULT_MULT,
        name: 'Eidolon 4',
        value: 1,
        when: () => c >= 4,
      },
    ],
    post: (base, form, _2, team, _4, globalCallback) => {
      if (form.astra_skill) {
        globalCallback.push(
          effect(
            { id: '1515:kit:atk', label: 'Team ATK from own ATK', source: 'Skill', kind: 'snapshot', weight: 99 },
            function (_b, _d, _w, a) {
              const atk = a[index].getAtk(true)
              _.forEach(a, (x, i) => {
                const multiplier = percent(talents.skill) + (c >= 2 ? 0.12 : 0)
                const xATK = {
                  name: 'Skill',
                  source: index === i ? 'Self' : 'Astra Yao',
                  value: multiplier * atk,
                  base: atk,
                  multiplier,
                }
                const bATK = {
                  name: 'Skill',
                  source: index === i ? 'Self' : 'Astra Yao',
                  value: flat(talents.skill, 1),
                  flat: flat(talents.skill, 1),
                }
                x.X_ATK.push(xATK)
                x[Stats.ATK].push(bATK)
                if (x.SUMMON_STATS) {
                  x.SUMMON_STATS.X_ATK.push(xATK)
                  x.SUMMON_STATS[Stats.ATK].push(bATK)
                }
              })
              return a
            },
          ),
        )
      }
      if (form.astra_ult && c >= 1) {
        afterAllRows(globalCallback, (all) =>
          _.forEach(all, (unit) =>
            _.forEach(
              [
                unit.BASIC_SCALING,
                unit.SKILL_SCALING,
                unit.ULT_SCALING,
                unit.TALENT_SCALING,
                unit.MEMO_SKILL_SCALING,
                unit.MEMO_TALENT_SCALING,
              ],
              (list) => {
                if (!_.some(list, (row) => row.type === TalentType.BA)) return
                addTrueCopies(
                  list,
                  0.24,
                  'Astra E1',
                  // the attack's total includes every hit the character dealt with it, whatever that hit's own type
                  (row) =>
                    // ally characters only: not the memosprite's hits, nor what they set off
                    row.property !== TalentProperty.SERVANT &&
                    row.type !== TalentType.SERVANT &&
                    !row.byMemo &&
                    !row.fromMemo &&
                    ![TalentProperty.HEAL, TalentProperty.SHIELD, TalentProperty.TRUE].includes(row.property) &&
                    (row.property !== TalentProperty.DOT || row.detonate),
                )
              },
            ),
          ),
        )
      }
      if (form.astra_ult) {
        _.forEach(team, (t, i) => {
          const lists = [
            t.BASIC_SCALING,
            t.SKILL_SCALING,
            t.ULT_SCALING,
            t.TALENT_SCALING,
            // these two also hold some characters' own attacks
            t.MEMO_SKILL_SCALING,
            t.MEMO_TALENT_SCALING,
          ]
          _.forEach(lists, (s) => {
            const add = {
              name: "Astra's Additional DMG",
              value: [{ scaling: percent(talents.ult, 2), multiplier: Stats.ATK }],
              element: Element.QUANTUM,
              property: TalentProperty.ADD,
              type: TalentType.NONE,
              overrideIndex: index,
              sum: true,
            }
            // characters only: the partner in every Joint Basic ATK is a memosprite
            addAllyExtra(s, add, { applies: (row) => row.type === TalentType.BA, single: true })
          })
        })
      }
      if (a.a2) {
        globalCallback.push(
          effect(
            {
              id: '1515:kit:a2',
              label: 'CRIT DMG from ATK',
              source: 'Ascension 2 Passive',
              kind: 'threshold',
              weight: 999,
            },
            function (_1, _2, _3, a) {
              const base = _.max([a[index].getAtk() - 2000, 0])
              a[index][Stats.CRIT_DMG].push({
                name: 'Ascension 2 Passive',
                source: 'Self',
                value: _.min([(base / 200) * 0.2, 2]),
                base: `(${_.min([2000, base]).toLocaleString()} ÷ 200)`,
                multiplier: 0.2,
              })
              return a
            },
          ),
        )
      }
    },
  }),
)
