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
import { CallbackType } from '@src/domain/stats'

const FMC = (c: number, a: { a2: boolean; a4: boolean; a6: boolean }, t: ITalentLevel, team: ITeamChar[]) => {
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

  const index = _.findIndex(team, (item) => item?.cId === '8011')

  const talents: ITalent = {
    normal: {
      trace: 'Basic ATK',
      title: `The Splitting of a Second`,
      content: `Deals <b class="text-hsr-wind">Wind</b> <b class="text-indigo-300">Contra-Time DMG</b> equal to {{0}}% of the Trailblazer's ATK to one designated enemy.
      <br /><b class="text-violet-400">Finality: Contra-Break</b>: Changes this ability's DMG to Trailblazer's {{1}}% <b class="text-hsr-wind">Wind</b> <b class="text-violet-400">Contra-Break DMG</b>.`,
      value: [
        { base: 50, growth: 10, style: 'linear' },
        { base: 100, growth: 20, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
      energy: 20,
    },
    skill: {
      trace: 'Skill',
      title: `Rewind! The Moment of Truth`,
      content: `Makes one ally character become the <b class="text-desc">Doomsday Harbinger</b> and increases their CRIT Rate by {{0}}%. <b class="text-desc">Doomsday Harbinger</b> only takes effect on the newest target using Skill.
      <br /><b class="text-violet-400">Finality: Contra-Break</b>: <b class="text-desc">Doomsday Harbinger</b>'s Break Effect increases by {{1}}%.
      <br />Other <b class="text-finality">Finality states</b>: DMG dealt by <b class="text-desc">Doomsday Harbinger</b> increases by {{1}}%.`,
      value: [
        { base: 10, growth: 1, style: 'curved' },
        { base: 20, growth: 2, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.ENHANCE,
      sp: -1,
      energy: 30,
    },
    ult: {
      trace: 'Ultimate',
      title: `Blaze Beyond Bounds`,
      content: `Gains <span class="text-desc">100</span> fixed Finality Energy. Deals <b class="text-hsr-wind">Wind</b> <b class="text-indigo-300">Contra-Time DMG</b> equal to {{0}}% of the Trailblazer's ATK to all enemies.
      <br /><b class="text-violet-400">Finality: Contra-Break</b>: Changes this ability's DMG to Trailblazer's {{0}}% <b class="text-hsr-wind">Wind</b> <b class="text-violet-400">Contra-Break DMG</b>.`,
      value: [{ base: 120, growth: 8, style: 'curved' }],
      level: ult,
      tag: AbilityTag.AOE,
      energy: 5,
    },
    talent: {
      trace: 'Talent',
      title: `Frozen Time, Flow Anew!`,
      content: `When the Trailblazer attacks, inflicts <span class="text-desc">1</span> random Weakness Type on the target for <span class="text-desc">3</span> turn(s), prioritizing Weakness Type(s) of the Types of characters currently in the team.
      <br />When the Trailblazer takes action, gains <span class="text-desc">1</span> <b>Charge</b>. While the Trailblazer is in any Finality state, when <b>Charge</b> reaches <span class="text-desc">6</span> point(s), consumes <span class="text-desc">6</span> <b>Charge</b> and launches the corresponding <u>Follow-Up ATK</u> based on the current state:
      <br /><b class="text-violet-400">Finality: Contra-Break</b>: Deals Trailblazer's {{0}}% <b class="text-hsr-wind">Wind</b> <b class="text-violet-400">Contra-Break DMG</b> to all enemies, and additionally deals Trailblazer's {{2}}% <b class="text-hsr-wind">Wind</b> <b class="text-violet-400">Contra-Break DMG</b> to enemy targets with at least <span class="text-desc">3</span> Weakness Type(s).
      <br />Other <b class="text-finality">Finality states</b>: Deals <b class="text-hsr-wind">Wind</b> <b class="text-indigo-300">Contra-Time DMG</b> equal to {{1}}% of the Trailblazer's ATK to all enemies, and additionally deals <b class="text-hsr-wind">Wind</b> <b class="text-indigo-300">Contra-Time DMG</b> equal to {{2}}% of the Trailblazer's ATK to enemy targets with at least <span class="text-desc">3</span> Weakness Type(s).`,
      value: [
        { base: 150, growth: 15, style: 'curved' },
        { base: 100, growth: 10, style: 'curved' },
        { base: 50, growth: 5, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.AOE,
      energy: 5,
    },
    talent_alt: {
      trace: 'Talent - Finality',
      title: `Finality's Chronocosm: Your End Is Mine`,
      content: `During <b class="text-finality">Finality Chorus</b>, if <b class="text-desc">Doomsday Harbinger</b> is not the Trailblazer and is in the <b class="text-violet-400">Finality: Contra-Break</b> state, the Trailblazer enters the <b class="text-violet-400">Finality: Contra-Break</b> state. Otherwise, enters the <b class="text-indigo-300">Finality: Contra-Time</b> state.
      <br /><b class="text-violet-400">Finality: Contra-Break</b>: Break DMG dealt is upgraded to <b class="text-violet-400">Contra-Break DMG</b>.
      <br />Other <b class="text-finality">Finality states</b>: Direct DMG dealt is upgraded to <b class="text-indigo-300">Contra-Time DMG</b>.
      <br />
      <br />When the Trailblazer is on the field, all allies' base <b class="text-indigo-300">Contra-Time DMG</b> increases by <span class="text-desc">15%</span>.`,
      value: [
        { base: 175, growth: 17.5, style: 'curved' },
        { base: 125, growth: 12.5, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: `This Is "My" Finality!`,
      content: `After using Technique, at the start of the next battle, gains a fixed <span class="text-desc">250</span> Finality Energy. If the Trailblazer is the Finality Leader, additionally gains a fixed <span class="text-desc">250</span> Finality Energy.`,
    },
    summon_skill: {
      trace: 'Finality Skill [1]',
      title: 'Contratemporal Traversal',
      content: `Activates <b class="text-finality">Finality Chorus</b>. During this time, increases the SPD of the Trailblazer and <b class="text-desc">Doomsday Harbinger</b> by <span class="text-desc">10%</span>. When an enemy target has at least <span class="text-desc">3</span>/<span class="text-desc">5</span>/<span class="text-desc">7</span> Type Weakness(es), the <b class="text-indigo-300">Contra-Time DMG</b> they receive increases by {{0}}%/{{1}}%/{{2}}%.`,
      value: [
        { base: 5, growth: 0.5, style: 'curved' },
        { base: 7.5, growth: 0.75, style: 'curved' },
        { base: 12.5, growth: 1.25, style: 'curved' },
      ],
      level: finality,
      tag: AbilityTag.ENHANCE,
    },
    summon_skill_alt: {
      trace: 'Finality Skill [2]',
      title: `It's Never Too Late`,
      content: `Outside of <b class="text-finality">Finality Chorus</b>, when an ally target attacks, if they hit any enemy target's Weakness Type, gain <span class="text-desc">100</span> Finality Energy. This effect can trigger up to <span class="text-desc">5</span> time(s), and the trigger count resets at the start of the Trailblazer's turn.
      <br />The max limit of Finality Energy is <span class="text-desc">1,000</span>, and Finality Countdown has a base SPD of <span class="text-desc">80</span>.`,
      value: [],
      level: finality,
      tag: AbilityTag.ENHANCE,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Onward! To the Journey That Is Yours`,
      content: `When using Basic ATK, additionally gains <span class="text-desc">1</span> point of <b>Charge</b>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Embrace Tomorrow's Stars`,
      content: `Any <b class="text-finality">Finality state</b>: When using an attack, gains a fixed <span class="text-desc">25</span> Finality Energy. This effect can trigger up to <span class="text-desc">4</span> time(s) in a single <b class="text-finality">Finality Chorus</b>.`,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Unseal Yesterday's Script`,
      content: `<b class="text-violet-400">Finality: Contra-Break</b>: When using the Talent's <u>Follow-Up ATK</u>, Break Effect increases by <span class="text-desc">100%</span>, lasting until the current attack ends.
      <br />Other <b class="text-finality">Finality state</b>: When using the Talent's <u>Follow-Up ATK</u>, DMG dealt increases by <span class="text-desc">100%</span>, lasting until the current attack ends.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Terra Innominata, Falsely Mirrored`,
      content: `When using Ultimate, <b class="text-indigo-300">Contra-Time DMG</b> taken by enemy targets increases by <span class="text-desc">10%</span>, lasting for <span class="text-desc">3</span> turn(s).`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Golden Gaze, Inexorably Tethered`,
      content: `Any <b class="text-finality">Finality state</b>: CRIT Rate increases by <span class="text-desc">20%</span> and CRIT DMG increases by <span class="text-desc">50%</span>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `To Step in the Same River Twice`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Finality Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `To "You" Who Treads This Trail`,
      content: `When the Trailblazer uses an attack and hits an enemy target with at least <span class="text-desc">2</span> Weakness(es), the Trailblazer gains a <span class="text-desc">15%</span> <b class="text-indigo-300">Contra-Time DMG</b> Boost, lasting for <span class="text-desc">3</span> turn(s).`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `To "Me" Who Closes This Course`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.
      <br />Finality Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Yes, Time Is What We Are`,
      content: `When using the Talent's <u>Follow-Up ATK</u>, increases the CRIT DMG received by enemy targets with at least <span class="text-desc">3</span> Weaknesses by <span class="text-desc">100%</span>, lasting until the end of this attack.`,
    },
  }

  const content: IContent[] = [
    {
      type: 'element',
      id: 'doomsday_harbinger',
      text: `Doomsday Harbinger`,
      ...talents.skill,
      show: true,
      default: '1',
      options: teamOptionGenerator(team),
    },
    {
      type: 'toggle',
      id: 'fmc_ult',
      text: `E1 C-Time Vulnerability`,
      ...talents.c1,
      show: c >= 1,
      default: true,
      debuff: true,
    },
    {
      type: 'toggle',
      id: 'fmc_c4',
      text: `E4 C-Time Boost`,
      ...talents.c4,
      show: c >= 4,
      default: true,
      duration: 3,
    },
  ]

  const teammateContent: IContent[] = [
    findContentById(content, 'doomsday_harbinger'),
    findContentById(content, 'fmc_ult'),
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

      base.COUNTDOWN = 80
      const finality_mode = globalMod.finality
        ? +form.doomsday_harbinger - 1 !== index && team[+form.doomsday_harbinger - 1]?.cId === '1601' // Update this later when more break appears
          ? 'break'
          : 'time'
        : null

      base.BASIC_SCALING =
        finality_mode === 'break'
          ? [
              {
                name: 'Single Target',
                value: [],
                multiplier: calcScaling(1, 0.2, basic, 'linear'),
                element: Element.WIND,
                property: TalentProperty.BREAK,
                type: TalentType.BA,
                break: 10,
                sum: true,
                contra: true,
              },
            ]
          : [
              {
                name: 'Single Target',
                value: [{ scaling: calcScaling(0.5, 0.1, basic, 'linear'), multiplier: Stats.ATK }],
                element: Element.WIND,
                property: TalentProperty.NORMAL,
                type: TalentType.BA,
                break: 10,
                sum: true,
                contra: true,
              },
            ]
      base.ULT_SCALING =
        finality_mode === 'break'
          ? [
              {
                name: 'Single Target',
                value: [],
                multiplier: calcScaling(1.2, 0.8, ult, 'curved'),
                element: Element.WIND,
                property: TalentProperty.BREAK,
                type: TalentType.ULT,
                break: 20,
                sum: true,
                contra: true,
              },
            ]
          : [
              {
                name: 'Single Target',
                value: [{ scaling: calcScaling(1.2, 0.8, ult, 'curved'), multiplier: Stats.ATK }],
                element: Element.WIND,
                property: TalentProperty.NORMAL,
                type: TalentType.ULT,
                break: 20,
                sum: true,
                contra: true,
              },
            ]
      base.TALENT_SCALING =
        finality_mode === 'break'
          ? [
              {
                name: 'AoE',
                value: [],
                multiplier: calcScaling(1.5, 0.15, talent, 'curved'),
                element: Element.WIND,
                property: TalentProperty.BREAK,
                type: TalentType.TALENT,
                break: 20,
                sum: true,
                contra: true,
                breakEffect: a.a2 ? 1 : 0,
              },
              {
                name: 'Extra Weakness DMG',
                value: [],
                multiplier: calcScaling(0.5, 0.05, talent, 'curved'),
                element: Element.WIND,
                property: TalentProperty.BREAK,
                type: TalentType.TALENT,
                break: 5,
                sum: true,
                contra: true,
                breakEffect: a.a2 ? 1 : 0,
              },
            ]
          : [
              {
                name: 'AoE',
                value: [{ scaling: calcScaling(1, 0.1, talent, 'curved'), multiplier: Stats.ATK }],
                element: Element.WIND,
                property: TalentProperty.NORMAL,
                type: TalentType.TALENT,
                break: 20,
                sum: true,
                contra: true,
              },
              {
                name: 'Extra Weakness DMG',
                value: [{ scaling: calcScaling(0.5, 0.05, talent, 'curved'), multiplier: Stats.ATK }],
                element: Element.WIND,
                property: TalentProperty.NORMAL,
                type: TalentType.TALENT,
                break: 5,
                sum: true,
                contra: true,
              },
            ]

      if (globalMod.finality) {
        if (finality_mode === 'break') {
          base.CONTRA_MODE = 'break'
          base.CONTRA_BREAK_OVERRIDE = true
        } else {
          base.CONTRA_MODE = 'time'
          base.CONTRA_TIME_OVERRIDE = true
          if (a.a2) {
            base.TALENT_DMG.push({
              name: 'Ascension 2 Passive',
              source: 'Self',
              value: 1,
            })
          }
        }
        if (c >= 6 && _.size(weakness) >= 3) {
          base.TALENT_CD.push({
            name: 'Eidolon 6',
            source: 'Self',
            value: 1,
          })
        }
      }

      base.BASE_CONTRA_TIME.push({
        name: 'Finality Skill',
        source: 'Self',
        value: 0.15,
      })

      if (form.fmc_ult) {
        base.CONTRA_TIME_VUL.push({
          name: 'Eidolon 1',
          source: 'Self',
          value: 0.1,
        })
        addDebuff(debuffs, DebuffTypes.OTHER)
      }

      if (form.fmc_c4) {
        base.CONTRA_TIME_BOOST.push({
          name: 'Eidolon 4',
          source: 'Self',
          value: 0.15,
        })
      }

      if (+form.doomsday_harbinger - 1 >= 0) {
        if (+form.doomsday_harbinger - 1 === index) {
          base[Stats.CRIT_RATE].push({
            name: 'Skill',
            source: 'Self',
            value: calcScaling(0.1, 0.01, skill, 'curved'),
          })
          if (finality_mode === 'break') {
            base[Stats.BE].push({
              name: 'Skill',
              source: 'Self',
              value: calcScaling(0.2, 0.02, skill, 'curved'),
            })
          } else {
            base[Stats.ALL_DMG].push({
              name: 'Skill',
              source: 'Self',
              value: calcScaling(0.2, 0.02, skill, 'curved'),
            })
          }
        }
        if (globalMod.finality) {
          base[Stats.P_SPD].push({
            name: 'Finality Skill',
            source: 'Self',
            value: 0.1,
          })
        }
      }

      if (globalMod.finality) {
        base.CONTRA_TIME_VUL.push({
          name: 'Finality Skill',
          source: 'Self',
          value:
            _.size(weakness) >= 7
              ? calcScaling(0.125, 0.0125, finality, 'curved')
              : _.size(weakness) >= 5
                ? calcScaling(0.075, 0.0075, finality, 'curved')
                : _.size(weakness) >= 3
                  ? calcScaling(0.05, 0.005, finality, 'curved')
                  : 0,
        })
        addDebuff(debuffs, DebuffTypes.OTHER)

        if (c >= 2) {
          base[Stats.CRIT_RATE].push({
            name: 'Eidolon 2',
            source: 'Self',
            value: 0.2,
          })
          base[Stats.CRIT_DMG].push({
            name: 'Eidolon 2',
            source: 'Self',
            value: 0.5,
          })
        }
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
      const finality_mode = globalMod.finality
        ? +form.doomsday_harbinger - 1 !== index && team[+form.doomsday_harbinger - 1].cId === '1601' // Update this later when more break appears
          ? 'break'
          : 'time'
        : null

      if (form.fmc_ult) {
        base.CONTRA_TIME_VUL.push({
          name: 'Eidolon 1',
          source: 'Trailblazer',
          value: 0.1,
        })
      }
      if (globalMod.finality) {
        base.CONTRA_TIME_VUL.push({
          name: 'Finality Skill',
          source: 'Trailblazer',
          value:
            _.size(weakness) >= 7
              ? calcScaling(0.125, 0.0125, finality, 'curved')
              : _.size(weakness) >= 5
                ? calcScaling(0.075, 0.0075, finality, 'curved')
                : _.size(weakness) >= 3
                  ? calcScaling(0.05, 0.005, finality, 'curved')
                  : 0,
        })
        addDebuff(debuffs, DebuffTypes.OTHER)
      }

      _.forEach(team, (x, i) => {
        if (+form.doomsday_harbinger - 1 === i && x?.cId === base.ID) {
          base[Stats.CRIT_RATE].push({
            name: 'Skill',
            source: i === index ? 'Self' : 'Trailblazer',
            value: calcScaling(0.1, 0.01, skill, 'curved'),
          })
          if (finality_mode === 'break') {
            base[Stats.BE].push({
              name: 'Skill',
              source: i === index ? 'Self' : 'Trailblazer',
              value: calcScaling(0.2, 0.02, skill, 'curved'),
            })
          } else {
            base[Stats.ALL_DMG].push({
              name: 'Skill',
              source: i === index ? 'Self' : 'Trailblazer',
              value: calcScaling(0.2, 0.02, skill, 'curved'),
            })
          }
          if (globalMod.finality) {
            base[Stats.P_SPD].push({
              name: 'Finality Skill',
              source: i === index ? 'Self' : 'Trailblazer',
              value: 0.1,
            })
          }
        }
      })

      base.BASE_CONTRA_TIME.push({
        name: 'Finality Skill',
        source: 'Trailblazer',
        value: 0.15,
      })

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
      return base
    },
  }
}

export default FMC
