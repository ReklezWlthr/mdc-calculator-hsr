import _ from 'lodash'
import { teamOptionGenerator } from '@src/core/utils/data_format'
import { Element, Stats, SummonName, TalentProperty, TalentType } from '@src/domain/constant'
import { effect, deferRows } from '@src/domain/stats'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { tingyunText } from './text/Tingyun'

const hit = hitsFor(Element.LIGHTNING)

export default defineKit(
  '1202',
  'Tingyun',
  (c) => ({ basic: c >= 3 ? 1 : 0, skill: c >= 5 ? 2 : 0, ult: c >= 3 ? 2 : 0, talent: c >= 5 ? 2 : 0 }),
  tingyunText,
  ({ c, a, talents, team, index }) => ({
    content: [
      {
        type: 'element',
        id: 'tingyun_skill',
        text: `Benediction`,
        short: 'Benediction',
        sub: 'Ally: ATK+, Additional DMG',
        ...talents.skill,
        show: true,
        default: '1',
        options: teamOptionGenerator(team, true),
        duration: 3,
      },
      {
        type: 'toggle',
        id: 'tingyun_ult',
        text: `Ult DMG Bonus`,
        short: talents.ult.title,
        sub: 'DMG+',
        ...talents.ult,
        show: true,
        default: false,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'tingyun_a2',
        text: `A2 SPD Bonus`,
        short: talents.a2.title,
        sub: 'SPD+',
        ...talents.a2,
        show: a.a2,
        default: true,
        duration: 1,
      },
      {
        type: 'toggle',
        id: 'tingyun_c1',
        text: `E1 SPD Bonus`,
        short: 'SPD Boost',
        sub: 'E1: SPD+',
        ...talents.c1,
        show: c >= 1,
        default: false,
        duration: 1,
      },
    ],
    teammate: ['tingyun_skill', 'tingyun_c1'],
    ally: ['tingyun_ult'],
    hits: {
      BASIC_SCALING: [
        hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true, hitSplit: [0.3, 0.7] }),
      ],
    },
    buffs: [
      { stat: Stats.ALL_DMG, name: 'Ultimate', value: percent(talents.ult), when: (f) => f.tingyun_ult, to: 'ally' },
      { stat: Stats.P_SPD, name: 'Ascension 2 Passive', value: 0.2, when: (f) => f.tingyun_a2 },
      { stat: StatsObjectKeys.BASIC_DMG, name: 'Ascension 4 Passive', value: 0.4, when: () => a.a4 },
      // only whoever holds Benediction, and not their summon
      {
        stat: Stats.P_SPD,
        name: 'Eidolon 1',
        value: 0.2,
        when: (f, x) => f.tingyun_c1 && !x.SUMMON_ID,
        to: 'slot',
        slot: 'tingyun_skill',
      },
    ],
    // Benediction goes to one chosen slot and reads that ally's stats
    post: (base, form, _battle, stats, _allForm, callbacks) => {
      callbacks.push(
        effect(
          {
            id: '1202:kit:benediction',
            label: "Target's ATK buff, capped by own ATK",
            source: 'Skill',
            kind: 'snapshot',
            weight: 99,
            rows: 2,
          },
          function (_x, _d, _w, all) {
            _.forEach(all, (f, i) => {
              const buffIndex = +form.tingyun_skill - 1
              const add = hit(
                TalentType.NONE,
                `Benediction's Additional DMG`,
                percent(talents.skill, 2) + (c >= 4 ? 0.2 : 0),
                0,
                { property: TalentProperty.ADD, sum: true },
              )
              // slots 0 to 3 are characters, 10 to 13 are their summons
              if (_.includes([i, i + 10], buffIndex)) {
                const onSummon = buffIndex >= 10
                const target = onSummon ? f?.SUMMON_STATS : f
                if (!target) return
                // damage rows stay on the character; SERVANT rows are calculated with the summon's stats
                const type = onSummon ? TalentType.SERVANT : TalentType.NONE
                deferRows(() => {
                  _.forEach(
                    [
                      f.BASIC_SCALING,
                      f.SKILL_SCALING,
                      f.ULT_SCALING,
                      f.TALENT_SCALING,
                      f.MEMO_SKILL_SCALING,
                      f.MEMO_TALENT_SCALING,
                    ],
                    (rows) => {
                      const attacks = onSummon
                        ? [TalentProperty.SERVANT]
                        : [TalentProperty.NORMAL, TalentProperty.FUA, TalentProperty.ELATION]
                      if (_.some(rows, (item) => _.includes(attacks, item.property))) rows.push({ ...add, type })
                    },
                  )
                })
                const raw = percent(talents.skill) * target.BASE_ATK
                const cap = percent(talents.skill, 1) * all[index].getAtk(true)
                const base = cap > raw ? target.BASE_ATK : all[index].getAtk(true)
                const multiplier = cap > raw ? percent(talents.skill) : percent(talents.skill, 1)
                target[Stats.ATK].push({
                  name: 'Skill',
                  source: index === i ? 'Self' : 'Tingyun',
                  value: _.min([raw, cap]),
                  max: raw >= cap || undefined,
                  base,
                  multiplier,
                })
                deferRows(() => {
                  if (i !== index)
                    stats[index].TALENT_SCALING.push(
                      hit(
                        type,
                        `${onSummon ? SummonName[f.ID] : f.NAME}'s Additional DMG`,
                        percent(talents.talent),
                        0,
                        {
                          property: TalentProperty.ADD,
                          overrideIndex: i,
                          sum: true,
                        },
                      ),
                    )
                })
              }
            })
            return all
          },
        ),
      )
    },
  }),
)
