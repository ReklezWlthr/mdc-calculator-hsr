import { findContentById } from '@src/core/utils/finder'
import _ from 'lodash'
import { AbilityTag, Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { Banger, IContent } from '@src/domain/conditional'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { effect } from '@src/domain/stats'
import { StatsObjectKeys } from '../../baseConstant'
import { defineKit, hitsFor, percent } from '../kit'
import { emcText } from './text/EMC'

const hit = hitsFor(Element.LIGHTNING)

export default defineKit(
  '8009',
  'Trailblazer',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
    elation: c >= 5 ? 2 : c >= 3 ? 1 : 0,
  }),
  emcText,
  ({ c, a, level, talents, team }) => {
    const { skill } = level
    const nihilux = _.find(team, (x) => x?.cId === '1511')
    if (nihilux) {
      talents.innate = {
        trace: `Innate Trace`,
        title: `Faces of Elation ★ Plot Armor`,
        content: `When <i class="text-red">the Path of Elation ascends</i>, the Ultimate's CRIT DMG boost effect additionally increases by {{0}}% and applies to all allies. Before the Ultimate triggers Aeon ★ Aha's Elation Skill, additionally triggers one instance of the Trailblazer's Elation Skill. And the DMG multiplier of this Elation Skill increases by {{1}}% of its original value, and is calculated based on the highest value of <b class="text-indigo-300">Party Trick</b> held by ally characters. For the Aeon ★ Aha's Elation Skill triggered afterward, its <b class="text-true">True DMG</b> is instead calculated as <span class="text-desc">20%</span> of the DMG dealt by the aforementioned Trailblazer's Elation Skill, and is distributed evenly among all enemies.`,
        value: [
          { base: 20, growth: 10, style: 'linear' },
          { base: 200, growth: 100, style: 'linear' },
        ],
        tag: AbilityTag.ENHANCE,
        level: (nihilux?.cons ?? -1) >= 2 ? 2 : 1,
        image: 'SkillIcon_8009_Aha.png',
      }
    }
    const content: IContent[] = [
      Banger,
      {
        type: 'element',
        id: 'emc_tech',
        text: `Technique Elation Bonus`,
        short: talents.technique.title,
        sub: 'Pick tier: Elation+',
        ...talents.technique,
        show: true,
        default: '0.2',
        duration: 3,
        options: [
          { name: 'Peal of Laughter', value: '0.3' },
          { name: 'Unrestrained Laughter', value: '0.2' },
          { name: 'None', value: '0' },
        ],
      },
      {
        type: 'toggle',
        id: 'emc_ult',
        text: `EMC Ult Bonus`,
        short: talents.ult.title,
        sub: 'Ally: CDMG+',
        ...talents.ult,
        show: true,
        default: !!nihilux,
        duration: 3,
      },
      {
        type: 'toggle',
        id: 'emc_e2',
        text: `E2 Elation Bonus`,
        short: talents.c2.title,
        sub: 'E2: Elation+',
        ...talents.c2,
        show: c >= 2 && !!nihilux,
        default: true,
        duration: 2,
      },
      {
        type: 'toggle',
        id: 'emc_e4',
        text: `E4 Vulnerability`,
        short: talents.c4.title,
        sub: 'E4: Vulnerability+',
        ...talents.c4,
        show: c >= 4,
        default: true,
        duration: 2,
        debuff: true,
      },
      {
        type: 'toggle',
        id: 'emc_e6',
        text: `E6 CRIT DMG Bonus`,
        short: talents.c6.title,
        sub: 'E6: CDMG+',
        ...talents.c6,
        show: c >= 6,
        default: true,
        duration: 3,
      },
      {
        type: 'toggle',
        id: 'emc_aha_elation',
        text: `Faces of Elation ★ Plot Armor`,
        short: 'Faces of Elation',
        sub: 'Elation Skill DMG+',
        ...talents.innate,
        show: !!nihilux,
        default: true,
      },
    ]

    return {
      content,
      teammate: nihilux ? ['emc_e4', 'emc_ult'] : ['emc_e4'],
      // off by default for allies, since only one of them can hold it
      ally: nihilux ? [{ ...findContentById(content, 'emc_e2'), default: false }] : ['emc_ult'],
      hits: (_f, { globalMod }) => ({
        BASIC_SCALING: [
          hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true, hitSplit: [0.5, 0.5] }),
        ],
        SKILL_SCALING: [hit(TalentType.SKILL, 'AoE', calcScaling(0.3, 0.03, skill, 'curved'), 20, { sum: true })],
        MEMO_SKILL_SCALING: [
          hit(
            TalentType.ELATION,
            'Total Bounce DMG',
            [{ scaling: percent(talents.summon_skill), hits: 8, multiplier: Stats.ELATION }],
            0,
            { property: TalentProperty.ELATION, sum: true },
          ),
          hit(
            TalentType.ELATION,
            'DMG per Bounce',
            [{ scaling: percent(talents.summon_skill), multiplier: Stats.ELATION }],
            0,
            { property: TalentProperty.ELATION },
          ),
          hit(
            TalentType.ELATION,
            'AoE',
            [{ scaling: percent(talents.summon_skill, 1), multiplier: Stats.ELATION }],
            20,
            { multiplier: 1 / globalMod.enemy_count, property: TalentProperty.ELATION, sum: true },
          ),
        ],
      }),
      buffs: [
        {
          stat: Stats.CRIT_RATE,
          name: `Ascension 4 Passive`,
          value: 0.15,
          when: () => a.a4,
        },
        {
          stat: Stats.CRIT_DMG,
          name: `Ultimate`,
          value: percent(talents.ult) + (nihilux ? ((nihilux?.cons ?? -1) >= 2 ? 0.3 : 0.2) : 0),
          when: (f) => f.emc_ult,
        },
        {
          stat: Stats.ELATION,
          name: `Eidolon 2`,
          value: 0.12,
          when: (f) => !nihilux && f.emc_ult && c >= 2,
        },
        // with Nihilux the Ultimate toggle covers every ally, but E2 still goes to one
        { stat: Stats.ELATION, name: `Eidolon 2`, value: 0.12, when: (f) => nihilux && f.emc_e2 && c >= 2, to: 'ally' },
        {
          stat: StatsObjectKeys.VULNERABILITY,
          name: `Eidolon 4`,
          value: 0.1,
          when: (f) => f.emc_e4,
          to: 'team',
          debuff: DebuffTypes.OTHER,
        },
        {
          stat: Stats.ELATION,
          name: `Technique`,
          value: (f) => +f.emc_tech,
          when: (f) => +f.emc_tech,
          to: 'team',
        },
        {
          stat: Stats.CRIT_DMG,
          name: `Eidolon 6`,
          value: 1,
          when: (f) => f.emc_e6,
        },
        {
          stat: StatsObjectKeys.ELATION_SKILL_MULT,
          name: `Faces of Elation ★ Plot Armor`,
          value: (nihilux?.cons ?? -1) >= 2 ? 3 : 2,
          when: (f) => f.emc_aha_elation,
        },
      ],
      shared: (base, form, aForm) => {
        if (nihilux ? form.emc_ult : aForm.emc_ult) {
          base[Stats.CRIT_DMG].push({
            name: `Ultimate`,
            source: 'Trailblazer',
            value: percent(talents.ult) + (nihilux ? ((nihilux?.cons ?? -1) >= 2 ? 0.3 : 0.2) : 0),
          })
          if (c >= 2 && !nihilux) {
            base[Stats.ELATION].push({
              name: `Eidolon 2`,
              source: 'Trailblazer',
              value: 0.12,
            })
          }
        }
      },
      post: (base, form, _2, _3, allForm) => {
        base.CALLBACK.push(
          effect(
            {
              id: '8009:kit:a2',
              label: 'Elation from ATK',
              source: 'Ascension 2 Passive',
              kind: 'threshold',
              cross: true,
              weight: 999,
            },
            function (x) {
              const atk = x.getAtk()
              if (atk > 1000)
                x.Elation.push({
                  name: `Ascension 2 Passive`,
                  source: 'Self',
                  value: _.min([((atk - 1000) / 200) * 0.1, 0.6]),
                  base: `${_.floor(_.min([atk - 1000, 1200]), 1).toLocaleString()} ÷ 100`,
                  multiplier: 0.1,
                })

              return x
            },
          ),
        )
        base.SKILL_SCALING.push(
          hit(
            TalentType.SKILL,
            'Certified Banger DMG',
            [{ scaling: percent(talents.talent), multiplier: Stats.ELATION }],
            0,
            { property: TalentProperty.ELATION, sum: true, punchline: _.max(_.map(allForm, (f) => f.banger || 0)) },
          ),
        )
        if (form.emc_aha_elation) {
          base.MEMO_SKILL_SCALING = _.map(base.MEMO_SKILL_SCALING, (tt) => ({
            ...tt,
            punchline: _.max(_.map(allForm, (f) => f.banger || 0)),
          }))
        }
      },
    }
  },
)
