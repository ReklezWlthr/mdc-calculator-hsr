import { addDebuff, countDebuff, countDot, findCharacter, findContentById } from '@src/core/utils/finder'
import _, { add, chain } from 'lodash'
import { baseStatsObject, StatsObject } from '../../baseConstant'
import {
  AbilityTag,
  Element,
  GlobalModifiers,
  ITalentLevel,
  ITeamChar,
  PathType,
  Stats,
  TalentProperty,
  TalentType,
} from '@src/domain/constant'

import { teamOptionGenerator, toPercentage } from '@src/core/utils/data_format'
import { IContent, IScaling, ITalent } from '@src/domain/conditional'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { CallbackType, effect } from '@src/domain/stats'

const Heartlorn = (c: number, a: { a2: boolean; a4: boolean; a6: boolean }, t: ITalentLevel, team: ITeamChar[]) => {
  const upgrade = {
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
    finality: c >= 5 ? 2 : c >= 3 ? 1 : 0,
  }
  const basic = t.basic + upgrade.basic
  const skill = t.skill + upgrade.skill
  const ult = t.ult + upgrade.ult
  const talent = t.talent + upgrade.talent
  const finality = t.finality + upgrade.finality

  const index = _.findIndex(team, (item) => item?.cId === '1602')
  const filmset = _.some(team, (cc) => findCharacter(cc.cId)?.path === PathType.FINALITY) ? 'finality' : 'trailblaze'

  const talents: ITalent = {
    normal: {
      trace: 'Basic ATK',
      title: `Rod Cast at Tides`,
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Hearthlorn's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
      energy: 20,
    },
    skill: {
      trace: 'Skill',
      title: `Be My Lighthouse`,
      content: `Makes one designated ally character other than this unit the <b class="text-desc">First Mate</b>. <b class="text-desc">First Mate</b> only takes effect on the most recent target. Grants corresponding effects to the target based on the active Filmset in the Innate Trace:
      <br /><b class="text-orange-300">Trailblaze Filmset</b>: Regenerates a fixed amount of <span class="text-desc">20</span> Energy.
      <br /><b class="text-teal-400">Finality Filmset</b>: Gains a fixed amount of <span class="text-desc">350</span> Finality Energy.
      <br />Afterward, Hearthlorn enters the <b class="text-cyan-400">Voyage</b> state for <span class="text-desc">3</span> turn(s). This duration decreases by <span class="text-desc">1</span> at the start of this unit's turn. While in the <b class="text-cyan-400">Voyage</b> state, Hearthlorn's Skill is enhanced, Basic ATK cannot be used, and Hearthlorn cannot receive action advance effects from ally targets.
      <br />When the <b class="text-desc">First Mate</b> uses an attack, Hearthlorn gains <span class="text-desc">1</span> point of <b class="text-indigo-400">Course</b>, up to <span class="text-desc">20</span> point(s). Increases the CRIT DMG of both Hearthlorn and the <b class="text-desc">First Mate</b> by ({{0}}% + {{1}}% × <b class="text-indigo-400">Course</b>). When <b class="text-cyan-400">Voyage</b> ends, <span class="text-desc">75%</span> of <b class="text-indigo-400">Course</b> is deducted.`,
      value: [
        { base: 10, growth: 1, style: 'curved' },
        { base: 1, growth: 0.2, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.SUPPORT,
      sp: -1,
      energy: 30,
    },
    skill_alt: {
      trace: 'Enhanced Skill',
      title: `Join My Voyage`,
      content: `Gains <span class="text-desc">1</span> <b class="text-indigo-400">Course</b> and deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Hearthlorn's ATK to all enemies. This ability does not consume Skill Points.`,
      value: [{ base: 100, growth: 10, style: 'curved' }],
      level: skill,
      tag: AbilityTag.AOE,
      energy: 30,
      image: 'SkillIcon_1602_BP.webp',
    },
    ult: {
      trace: 'Ultimate',
      title: `A New Era Roars for You!`,
      content: `Gains <span class="text-desc">3</span> <b class="text-indigo-400">Course</b> and increases all allies' <b>All-Type RES PEN</b> by {{0}}% for <span class="text-desc">3</span> turn(s). Then, deals <b class="text-hsr-physical">Physical DMG</b> equal to {{1}}% of Hearthlorn's ATK to all enemies.`,
      value: [
        { base: 15, growth: 1, style: 'curved' },
        { base: 150, growth: 15, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
      energy: 5,
    },
    talent: {
      trace: 'Talent',
      title: `Star by Star, the Clockhand Runs`,
      content: `Activates the corresponding effect based on the active Filmset in Innate Trace:
      <br /><b class="text-orange-300">Trailblaze Filmset</b>: Increases the Skill DMG dealt by the <b class="text-desc">First Mate</b> by {{0}}%, and additionally increases the Skill DMG dealt outside of their turn by <span class="text-desc">30%</span>. When the <b class="text-desc">First Mate</b> uses their Ultimate, Hearthlorn immediately uses <span class="text-desc">1</span> instance of Enhanced Skill that is considered as a <u>Follow-Up ATK</u>. This effect can trigger up to <span class="text-desc">1</span> time per turn, and its trigger count resets at the start of Hearthlorn's turn.
      <br /><b class="text-teal-400">Finality Filmset</b>: The <b class="text-desc">First Mate</b> gains a {{1}}% <b class="text-indigo-300">Contra-Time DMG</b> Boost. While Hearthlorn is in the <b class="text-indigo-300">Finality: Contra-Time</b> state, Direct DMG dealt by the <b class="text-desc">First Mate</b> is upgraded to <b class="text-indigo-300">Contra-Time DMG</b>.
      <br /><b>Finality Overture</b>: Hearthlorn immediately uses <span class="text-desc">1</span> instance of Enhanced Skill considered as a <u>Follow-Up ATK</u>, and the <b class="text-desc">First Mate</b> gains a <span class="text-desc">15%</span> <b class="text-indigo-300">Contra-Time DMG</b> Boost, lasting for <span class="text-desc">3</span> turn(s). This effect can trigger up to <span class="text-desc">4</span> time(s), and its trigger count resets at the start of Hearthlorn's turn.`,
      value: [
        { base: 40, growth: 2, style: 'curved' },
        { base: 15, growth: 1, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.SUPPORT,
    },
    talent_alt: {
      trace: 'Talent - Finality',
      title: `Finality's Chronocosm: Beyond Time and Tide`,
      content: `If there are no Finality characters in the team, activates <b class="text-orange-300">Trailblaze Filmset</b>: All allies' CRIT DMG increases by <span class="text-desc">35%</span>.
      <br />If there are Finality characters in the team, activates <b class="text-teal-400">Finality Filmset</b>: All allies' base <b class="text-indigo-300">Contra-Time DMG</b> increases by <span class="text-desc">15%</span>. During <b class="text-finality">Finality Chorus</b>, Hearthlorn enters the <b class="text-indigo-300">Finality: Contra-Time</b> state, and Direct DMG dealt is upgraded to <b class="text-indigo-300">Contra-Time DMG</b>. When <b class="text-finality">Finality Chorus</b> starts, triggers this unit's <b>Contra-Time Overture</b> effect.`,
      value: [
        { base: 175, growth: 17.5, style: 'curved' },
        { base: 125, growth: 12.5, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: `Forsaken of the Shore`,
      content: `After using Technique, creates a Dimension that lasts for <span class="text-desc">15</span> second(s). Enemies within the Dimension are pulled by the Dimension and cannot move. After actively entering combat with enemies within the Dimension, Hearthlorn gains <span class="text-desc">5</span> <b class="text-indigo-400">Course</b> and automatically triggers the Skill <span class="text-desc">1</span> time on the combat initiator other than this unit. This trigger does not consume Skill Points. Only <span class="text-desc">1</span> Dimension Effect created by allies can exist at the same time.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `The Dream From Youth`,
      content: `When Hearthlorn's SPD is equal to or higher than <span class="text-desc">120</span>, increases his DMG dealt by <span class="text-desc">30%</span>. For every <span class="text-desc">1</span> point of SPD exceeded, additionally increases his DMG dealt by <span class="text-desc">1%</span>. Up to a max of <span class="text-desc">200</span> excess SPD can be taken into account for this effect.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `The Stride Without Rest`,
      content: `When <b class="text-desc">First Mate</b> is present on the field, increases Hearthlorn's CRIT Rate by <span class="text-desc">100%</span>. When using Ultimate, recovers <span class="text-desc">1</span> Skill Point.`,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `The Course Through Fog`,
      content: `When <b class="text-desc">First Mate</b> uses Skill, Hearthlorn additionally uses Enhanced Skill <span class="text-desc">1</span> time, which is considered as a <u>Follow-Up ATK</u>. This effect can trigger up to <span class="text-desc">1</span> time, and the trigger count resets when <b class="text-cyan-400">Voyage</b> ends.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Call Me Mikhail`,
      content: `After using the Skill <b>Be My Lighthouse</b>, immediately uses <span class="text-desc">1</span> Enhanced Skill that is considered as a <u>Follow-Up ATK</u>, and reduces the duration of <b class="text-cyan-400">Voyage</b> by <span class="text-desc">1</span> turn. When <b class="text-cyan-400">Voyage</b> ends, <b class="text-indigo-400">Course</b> will no longer be deducted.
      <br />When using the Enhanced Skill, reduces enemy targets' DEF by <span class="text-desc">15%</span> for <span class="text-desc">3</span> turn(s).`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `From Golden Harbor, I Sailed Anew`,
      content: `Increases Hearthlorn's SPD by <span class="text-desc">20%</span> and Max <b class="text-indigo-400">Course</b> by <span class="text-desc">10</span>, and additionally gains <span class="text-desc">10</span> <b class="text-indigo-400">Course</b> upon entering combat. Provides additional effects to <b class="text-desc">First Mate</b> based on the active Filmset in the Innate Trace:
      <br /><b class="text-orange-300">Trailblaze Filmset</b>: Additionally increases Skill DMG dealt by (<span class="text-desc">2%</span> × <b class="text-indigo-400">Course</b>).
      <br /><b class="text-teal-400">Finality Filmset</b>: Gains a (<span class="text-desc">1%</span> × <b class="text-indigo-400">Course</b>) <b class="text-indigo-300">Contra-Time DMG</b> Boost.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Yet Reefs of Dark Beset My Tale`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Afar Stood Hearth and Home Forlorn`,
      content: `Increases the DMG Boost effect of the Trace <b>The Dream From Youth</b> by <span class="text-desc">100%</span> of its original value.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `I Dwelt Not On the Wreck of Yore`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Yes, Time Is What We Are`,
      content: `Grants additional effects to the <b class="text-desc">First Mate</b> based on the active Filmset in the Innate Trace:
      <br /><b class="text-orange-300">Trailblaze Filmset</b>: Skill DMG dealt is equal to <span class="text-desc">120%</span> of its original DMG.
      <br /><b class="text-teal-400">Finality Filmset</b>: <b class="text-indigo-300">Contra-Time DMG</b> dealt gains <span class="text-desc">15%</span> Final Amplification.
      <br />Hearthlorn can also gain the continuous buff effects provided by the <b class="text-desc">First Mate</b> state.
      <br />At the start of this unit's turn, resets the trigger count of the Trace <b>The Course Through Fog</b>. Enhanced Skill additionally deals <span class="text-desc">3</span> instance(s) of DMG, with each instance dealing <b class="text-hsr-physical">Physical DMG</b> equal to <span class="text-desc">120%</span> of Hearthlorn's ATK to one random enemy.`,
    },
  }

  const content: IContent[] = [
    {
      type: 'element',
      id: 'first_mate',
      text: `First Mate`,
      ...talents.skill,
      show: true,
      default: '1',
      options: _.filter(teamOptionGenerator(team), (item) => item.value !== (index + 1).toString()),
    },
    {
      type: 'number',
      id: 'course',
      text: `Course`,
      ...talents.skill,
      show: true,
      default: 20,
      min: 0,
      max: c >= 2 ? 30 : 20,
    },
    {
      type: 'toggle',
      id: 'heartlorn_talent_ot',
      text: `Off-Turn Skill DMG Bonus`,
      ...talents.talent,
      show: true,
      default: false,
    },
    {
      type: 'toggle',
      id: 'heartlorn_ult',
      text: `Ult All-Type RES PEN`,
      ...talents.ult,
      show: true,
      default: true,
      duration: 3,
    },
    {
      type: 'toggle',
      id: 'heartlorn_talent',
      text: `Overture C-Time Boost`,
      ...talents.talent,
      show: true,
      default: true,
      duration: 3,
    },
    {
      type: 'toggle',
      id: 'heartlorn_c1',
      text: `E1 DEF Reduction`,
      ...talents.c1,
      show: c >= 1,
      default: true,
      duration: 3,
      debuff: true,
    },
  ]

  const teammateContent: IContent[] = [
    findContentById(content, 'first_mate'),
    findContentById(content, 'course'),
    findContentById(content, 'heartlorn_ult'),
    findContentById(content, 'heartlorn_talent'),
    findContentById(content, 'heartlorn_talent_ot'),
    findContentById(content, 'heartlorn_c1'),
  ]

  const allyContent: IContent[] = []

  return {
    upgrade,
    talents,
    content,
    teammateContent,
    allyContent,
    preCompute: (
      x: StatsObject,
      form: Record<string, any>,
      debuffs: {
        type: DebuffTypes
        count: number
      }[],
      weakness: Element[],
      broken: boolean,
      globalMod: GlobalModifiers,
    ) => {
      const base = _.cloneDeep(x)

      base.SKILL_ALT = true

      base.BASIC_SCALING = [
        {
          name: 'Single Target',
          value: [{ scaling: calcScaling(0.5, 0.1, basic, 'linear'), multiplier: Stats.ATK }],
          element: Element.PHYSICAL,
          property: TalentProperty.NORMAL,
          type: TalentType.BA,
          break: 10,
          sum: true,
        },
      ]
      base.SKILL_SCALING = [
        {
          name: 'AoE',
          value: [{ scaling: calcScaling(1, 0.1, skill, 'curved'), multiplier: Stats.ATK }],
          element: Element.PHYSICAL,
          property: TalentProperty.NORMAL,
          type: TalentType.SKILL,
          break: 10,
          sum: c < 6,
        },
      ]
      base.ULT_SCALING = [
        {
          name: 'AoE',
          value: [{ scaling: calcScaling(1.5, 0.15, ult, 'curved'), multiplier: Stats.ATK }],
          element: Element.PHYSICAL,
          property: TalentProperty.NORMAL,
          type: TalentType.ULT,
          break: 20,
          sum: true,
        },
      ]

      if (+form.first_mate - 1 >= 0) {
        base[Stats.CRIT_DMG].push({
          name: 'Skill',
          source: 'Self',
          value: calcScaling(0.1, 0.01, skill, 'curved') + calcScaling(0.01, 0.002, skill, 'curved') * form.course,
        })
        if (a.a4) {
          base[Stats.CRIT_RATE].push({
            name: 'Ascension 4 Passive',
            source: 'Self',
            value: 1,
          })
        }
      }
      if (c >= 6 ? +form.first_mate - 1 === index : +form.first_mate - 1 >= 0) {
        if (filmset === 'trailblaze') {
          base.SKILL_DMG.push({
            name: 'Talent',
            source: 'Self',
            value:
              calcScaling(0.4, 0.02, talent, 'curved') +
              (c >= 2 ? form.course * 0.02 : 0) +
              (form.heartlorn_talent_ot ? 0.3 : 0),
          })
          if (c >= 6) {
            base.SKILL_MULT.push({
              name: 'Eidolon 6',
              source: 'Self',
              value: 0.2,
            })
          }
        } else {
          base.CONTRA_TIME_BOOST.push({
            name: 'Talent',
            source: 'Self',
            value: calcScaling(0.15, 0.01, talent, 'curved') + (c >= 2 ? form.course * 0.01 : 0),
          })
          if (globalMod.finality) {
            base.CONTRA_TIME_OVERRIDE = true
          }
          if (c >= 6) {
            base.CONTRA_AMP.push({
              name: 'Eidolon 6',
              source: 'Self',
              value: 0.15,
            })
          }
        }
        if (form.heartlorn_talent) {
          base.CONTRA_TIME_BOOST.push({
            name: 'Finality Overture',
            source: 'Self',
            value: 0.15,
          })
        }
      }
      if (form.heartlorn_ult) {
        base.ALL_TYPE_RES_PEN.push({
          name: 'Ultimate',
          source: 'Self',
          value: calcScaling(0.15, 0.01, ult, 'curved'),
        })
      }

      if (filmset === 'trailblaze') {
        base[Stats.CRIT_DMG].push({
          name: 'Talent',
          source: 'Self',
          value: 0.35,
        })
      } else {
        base.BASE_CONTRA_TIME.push({
          name: 'Talent',
          source: 'Self',
          value: 0.15,
        })
        if (globalMod.finality) {
          base.CONTRA_MODE = 'time'
          base.CONTRA_TIME_OVERRIDE = true
        }
      }

      if (a.a4) {
        base.TALENT_SCALING.push({
          name: 'AoE FUA',
          value: [{ scaling: calcScaling(1, 0.1, skill, 'curved'), multiplier: Stats.ATK }],
          element: Element.PHYSICAL,
          property: TalentProperty.FUA,
          type: TalentType.SKILL,
          break: 10,
          sum: c < 6,
        })
        if (c >= 6) {
          base.TALENT_SCALING.push(
            {
              name: 'DMG per Bounce',
              value: [{ scaling: 1.2, multiplier: Stats.ATK }],
              element: Element.PHYSICAL,
              property: TalentProperty.FUA,
              type: TalentType.SKILL,
            },
            {
              name: 'Total E6 DMG',
              value: [
                { scaling: calcScaling(1, 0.1, skill, 'curved'), multiplier: Stats.ATK },
                { scaling: 1.2, multiplier: Stats.ATK, hits: 3 },
              ],
              element: Element.PHYSICAL,
              property: TalentProperty.FUA,
              type: TalentType.SKILL,
              sum: true,
            },
          )
        }
      }

      if (c >= 6) {
        base.SKILL_SCALING.push(
          {
            name: 'DMG per Bounce',
            value: [{ scaling: 1.2, multiplier: Stats.ATK }],
            element: Element.PHYSICAL,
            property: TalentProperty.NORMAL,
            type: TalentType.SKILL,
          },
          {
            name: 'Total E6 DMG',
            value: [
              { scaling: calcScaling(1, 0.1, skill, 'curved'), multiplier: Stats.ATK },
              { scaling: 1.2, multiplier: Stats.ATK, hits: 3 },
            ],
            element: Element.PHYSICAL,
            property: TalentProperty.NORMAL,
            type: TalentType.SKILL,
            sum: true,
          },
        )
      }

      if (form.heartlorn_c1) {
        base.DEF_REDUCTION.push({
          name: 'Eidolon 1',
          source: 'Self',
          value: 0.15,
        })
        addDebuff(debuffs, DebuffTypes.DEF_RED)
      }

      if (c >= 2) {
        base[Stats.P_SPD].push({
          name: 'Eidolon 2',
          source: 'Self',
          value: 0.2,
        })
      }

      return base
    },
    preComputeShared: (
      own: StatsObject,
      base: StatsObject,
      form: Record<string, any>,
      aForm: Record<string, any>,
      debuffs: { type: DebuffTypes; count: number }[],
      weakness: Element[],
      broken: boolean,
      globalMod: GlobalModifiers,
    ) => {
      _.forEach(team, (x, i) => {
        if (+form.first_mate - 1 === i && x?.cId === base.ID && x?.cId !== own.ID) {
          base[Stats.CRIT_DMG].push({
            name: 'Skill',
            source: 'Heartlorn',
            value: calcScaling(0.1, 0.01, skill, 'curved') + calcScaling(0.01, 0.002, skill, 'curved') * form.course,
          })
          if (form.heartlorn_talent) {
            base.CONTRA_TIME_BOOST.push({
              name: 'Finality Overture',
              source: 'Heartlorn',
              value: 0.15,
            })
          }
          if (filmset === 'trailblaze') {
            base.SKILL_DMG.push({
              name: 'Talent',
              source: 'Heartlorn',
              value:
                calcScaling(0.4, 0.02, talent, 'curved') +
                (c >= 2 ? form.course * 0.02 : 0) +
                (form.heartlorn_talent_ot ? 0.3 : 0),
            })
            if (c >= 6) {
              base.SKILL_MULT.push({
                name: 'Eidolon 6',
                source: 'Heartlorn',
                value: 0.2,
              })
            }
          } else {
            base.CONTRA_TIME_BOOST.push({
              name: 'Talent',
              source: 'Heartlorn',
              value: calcScaling(0.15, 0.01, talent, 'curved') + (c >= 2 ? form.course * 0.01 : 0),
            })
            if (c >= 6) {
              base.CONTRA_AMP.push({
                name: 'Eidolon 6',
                source: 'Heartlorn',
                value: 0.15,
              })
            }
            if (globalMod.finality) {
              base.CONTRA_TIME_OVERRIDE = true
            }
          }
        }
      })
      if (form.heartlorn_ult) {
        base.ALL_TYPE_RES_PEN.push({
          name: 'Ultimate',
          source: 'Heartlorn',
          value: calcScaling(0.15, 0.01, ult, 'curved'),
        })
      }

      if (filmset === 'trailblaze') {
        base[Stats.CRIT_DMG].push({
          name: 'Talent',
          source: 'Heartlorn',
          value: 0.35,
        })
      } else {
        base.BASE_CONTRA_TIME.push({
          name: 'Finality Skill',
          source: 'Heartlorn',
          value: 0.15,
        })
      }

      if (form.heartlorn_c1) {
        base.DEF_REDUCTION.push({
          name: 'Eidolon 1',
          source: 'Self',
          value: 0.15,
        })
        addDebuff(debuffs, DebuffTypes.DEF_RED)
      }

      return base
    },
    postCompute: (
      base: StatsObject,
      form: Record<string, any>,
      team: StatsObject[],
      allForm: Record<string, any>[],
      debuffs: {
        type: DebuffTypes
        count: number
      }[],
      weakness: Element[],
      broken: boolean,
      globalCallback: CallbackType[],
    ) => {
      globalCallback.push(effect({ id: '1602:kit:a6', label: "Heartlorn: DMG from SPD", kind: 'threshold', weight: 999 }, function (_x, _d, _w, all) {
        const spd = all[index].getSpd()
        if (spd >= 120 && a.a6) {
          all[index][Stats.ALL_DMG].push({
            name: `Ascension 6 Passive`,
            source: 'Self',
            value: (0.3 + _.min([spd - 120, 200]) * 0.01) * (c >= 4 ? 2 : 1),
            base: _.floor(_.min([spd - 120, 200]), 1).toLocaleString(),
            multiplier: c >= 4 ? 0.02 : 0.01,
            flat: c >= 4 ? `60%` : `30%`,
          })
        }

        return all
      }))

      return base
    },
  }
}

export default Heartlorn
