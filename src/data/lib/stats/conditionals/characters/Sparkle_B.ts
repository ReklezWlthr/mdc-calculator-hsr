import { CallbackType, effect } from '@src/domain/stats'
import { FINAL_WEIGHT } from '../kit'
import { findCharacter, findContentById } from '@src/core/utils/finder'
import _ from 'lodash'
import { baseStatsObject, StatsObject } from '../../baseConstant'
import { AbilityTag, Element, ITalentLevel, ITeamChar, Stats, TalentProperty, TalentType } from '@src/domain/constant'

import { toPercentage } from '@src/core/utils/data_format'
import { IContent, ITalent } from '@src/domain/conditional'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'

const SparkleBase = (c: number, a: { a2: boolean; a4: boolean; a6: boolean }, t: ITalentLevel, team: ITeamChar[]) => {
  const upgrade = {
    basic: c >= 5 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }
  const basic = t.basic + upgrade.basic
  const skill = t.skill + upgrade.skill
  const ult = t.ult + upgrade.ult
  const talent = t.talent + upgrade.talent

  const index = _.findIndex(team, (item) => item?.cId === '1306')
  const quantumCount = _.filter(team, (item) => findCharacter(item.cId)?.element === Element.QUANTUM).length - 1
  const multiplier = calcScaling(0.12, 0.012, skill, 'curved') + (c >= 6 ? 0.3 : 0)

  const talents: ITalent = {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Monodrama',
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Sparkle's ATK to a single target enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Dreamdiver',
      content: `Increases the CRIT DMG of a single ally by {{0}}% of Sparkle's CRIT DMG plus {{1}}%, lasting for <span class="text-desc">1</span> turn(s). And at the same time, <u>Advances Forward</u> this ally's action by <span class="text-desc">50%</span>.
      <br />When Sparkle uses this ability on herself, the <u>Action Advance</u> effect will not trigger.`,
      value: [
        { base: 12, growth: 1.2, style: 'curved' },
        { base: 27, growth: 1.8, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.SUPPORT,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'The Hero with a Thousand Faces',
      content: `Recovers <span class="text-desc">4</span> Skill Points for the team and grants all allies <b class="text-hsr-quantum">Cipher</b>. When allies with <b class="text-hsr-quantum">Cipher</b> trigger the DMG Boost effect provided by Sparkle's Talent, each stack additionally increases its effect by {{0}}%, lasting for <span class="text-desc">2</span> turns.`,
      value: [{ base: 6, growth: 0.4, style: 'curved' }],
      level: ult,
      tag: AbilityTag.SUPPORT,
    },
    talent: {
      trace: 'Talent',
      title: 'Red Herring',
      content: `While Sparkle is on the battlefield, additionally increases the max number of Skill Points by <span class="text-desc">2</span>. Whenever an ally consumes <span class="text-desc">1</span> Skill Point, all allies' DMG increases by {{0}}%. This effect lasts for <span class="text-desc">2</span> turn(s) and can stack up to <span class="text-desc">3</span> time(s).`,
      value: [{ base: 3, growth: 0.3, style: 'curved' }],
      level: talent,
      tag: AbilityTag.SUPPORT,
    },
    technique: {
      trace: 'Technique',
      title: 'Unreliable Narrator',
      content: `Using the Technique grants all allies Misdirect for <span class="text-desc">20</span> seconds. Characters with Misdirect will not be detected by enemies, and entering battle in the Misdirect state recovers <span class="text-desc">3</span> Skill Point(s) for the team.`,
      tag: AbilityTag.SUPPORT,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Almanac',
      content: `When using Basic ATK, additionally regenerates <span class="text-desc">10</span> Energy.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Artificial Flower',
      content: `The CRIT DMG Boost effect provided by the Skill will extend to last until the start of the target's next turn.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Nocturne',
      content: `Increases all allies' ATK by <span class="text-desc">15%</span>. When there are <span class="text-desc">1/2/3</span> <b class="text-hsr-quantum">Quantum</b> allies in your team, increases <b class="text-hsr-quantum">Quantum</b>-Type allies' ATK by <span class="text-desc">5%/15%/30%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Suspension of Disbelief',
      content: `The <b class="text-hsr-quantum">Cipher</b> effect applied by the Ultimate lasts for <span class="text-desc">1</span> extra turn. All allies affected by <b class="text-hsr-quantum">Cipher</b> have their ATK increased by <span class="text-desc">40%</span>.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: 'Purely Fictitious',
      content: `Each Talent stack allows allies to ignore <span class="text-desc">8%</span> of the enemy target's DEF when dealing DMG to enemies.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Pipedream',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Flitting Phantasm',
      content: `The Ultimate recovers <span class="text-desc">1</span> more Skill Point. The Talent additionally increases Max Skill Points by <span class="text-desc">1</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: 'Parallax Truth',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Narrative Polysemy',
      content: `The CRIT DMG Boost effect of Sparkle's Skill additionally increases by <span class="text-desc">30%</span> of Sparkle's CRIT DMG, and when she uses her Skill, the CRIT DMG Boost effect will apply to all allies currently with <b class="text-hsr-quantum">Cipher</b>. When Sparkle uses her Ultimate, this effect will spread to all allies with <b class="text-hsr-quantum">Cipher</b> should the allied target have the CRIT DMG increase effect provided by the Skill active on them.`,
    },
  }

  const content: IContent[] = [
    {
      type: 'toggle',
      id: 'sparkle_skill',
      text: `Dreamdiver CRIT DMG`,
      ...talents.skill,
      show: true,
      default: false,
      duration: a.a4 ? 2 : 1,
    },
    {
      type: 'number',
      id: 'red_herring',
      text: `Red Herring Stacks`,
      ...talents.talent,
      show: true,
      default: 3,
      min: 0,
      max: 3,
      duration: 2,
    },

    {
      type: 'toggle',
      id: 'cipher',
      text: `Cipher Effect`,
      ...talents.ult,
      show: true,
      default: true,
      duration: 2,
    },
  ]

  const teammateContent: IContent[] = [findContentById(content, 'red_herring'), findContentById(content, 'cipher')]

  const allyContent: IContent[] = [findContentById(content, 'sparkle_skill')]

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
      }[]
    ) => {
      const base = _.cloneDeep(x)

      base.MAX_SP += c >= 4 ? 3 : 2

      base.BASIC_SCALING = [
        {
          name: 'Single Target',
          value: [{ scaling: calcScaling(0.5, 0.1, basic, 'linear'), multiplier: Stats.ATK }],
          element: Element.QUANTUM,
          property: TalentProperty.NORMAL,
          type: TalentType.BA,
          break: 10,
          energy: a.a2 ? 30 : 20,
          sum: true,
        },
      ]

      if (form.red_herring) {
        base[Stats.ALL_DMG].push({
          name: `Talent`,
          source: 'Self',
          value:
            form.red_herring *
            (calcScaling(0.03, 0.003, talent, 'curved') +
              (form.cipher ? calcScaling(0.06, 0.004, ult, 'curved') : 0)),
        })
        if (c >= 2)
          base.DEF_PEN.push({
            name: `Eidolon 2`,
            source: 'Self',
            value: 0.08 * form.red_herring,
          })
      }
      if (form.cipher && c >= 1)
        base[Stats.P_ATK].push({
          name: `Eidolon 1`,
          source: 'Self',
          value: 0.4,
        })
      if (a.a6) {
        if (!quantumCount)
          base[Stats.P_ATK].push({
            name: `Ascension 6 Passive`,
            source: 'Self',
            value: 0.15,
          })
        if (quantumCount === 1)
          base[Stats.P_ATK].push({
            name: `Ascension 6 Passive`,
            source: 'Self',
            value: 0.2,
          })
        if (quantumCount === 2)
          base[Stats.P_ATK].push({
            name: `Ascension 6 Passive`,
            source: 'Self',
            value: 0.3,
          })
        if (quantumCount === 3)
          base[Stats.P_ATK].push({
            name: `Ascension 6 Passive`,
            source: 'Self',
            value: 0.45,
          })
      }

      return base
    },
    preComputeShared: (
      own: StatsObject,
      base: StatsObject,
      form: Record<string, any>,
      aForm: Record<string, any>,
      debuffs: { type: DebuffTypes; count: number }[]
    ) => {
      base.MAX_SP += c >= 4 ? 3 : 2

      if (form.red_herring) {
        base[Stats.ALL_DMG].push({
          name: `Talent`,
          source: 'Sparkle',
          value:
            form.red_herring *
            (calcScaling(0.03, 0.003, talent, 'curved') +
              (form.cipher ? calcScaling(0.06, 0.004, ult, 'curved') : 0)),
        })
        if (c >= 2)
          base.DEF_PEN.push({
            name: `Eidolon 2`,
            source: 'Sparkle',
            value: 0.08 * form.red_herring,
          })
      }
      if (form.cipher && c >= 1)
        base[Stats.P_ATK].push({
          name: `Eidolon 1`,
          source: 'Sparkle',
          value: 0.4,
        })
      if (a.a6) {
        if (form.element === Element.QUANTUM) {
          if (quantumCount === 1)
            base[Stats.P_ATK].push({
              name: `Ascension 6 Passive`,
              source: 'Sparkle',
              value: 0.2,
            })
          if (quantumCount === 2)
            base[Stats.P_ATK].push({
              name: `Ascension 6 Passive`,
              source: 'Sparkle',
              value: 0.3,
            })
          if (quantumCount === 3)
            base[Stats.P_ATK].push({
              name: `Ascension 6 Passive`,
              source: 'Sparkle',
              value: 0.45,
            })
        } else {
          base[Stats.P_ATK].push({
            name: `Ascension 6 Passive`,
            source: 'Sparkle',
            value: 0.15,
          })
        }
      }
      return base
    },
    postCompute: (
      base: StatsObject,
      form: Record<string, any>,
      team: StatsObject[],
      allForm: Record<string, any>[],
      debuffs: { type: DebuffTypes; count: number }[],
      weakness: Element[],
      broken: boolean,
      globalCallback: CallbackType[],
    ) => {

      // Skill CRIT DMG comes after every other bonus, so it counts all of Sparkle's own
      globalCallback.push(
        effect({ id: '1306:kit:skill', label: "Sparkle: Skill CRIT DMG", kind: 'snapshot', weight: FINAL_WEIGHT }, (_x, _d, _w, all) => {
          const flat = calcScaling(0.27, 0.018, skill, 'curved')
          const critDmg = all[index].getValue(Stats.CRIT_DMG)
          const entry = (source: string) => ({
            name: `Skill`,
            source,
            value: flat + multiplier * critDmg,
            multiplier,
            base: toPercentage(critDmg),
            flat: toPercentage(flat),
          })
          // E6 with Cipher gives it to the whole team, memosprites included, once anyone has the Skill
          const teamWide = c >= 6 && form.cipher
          _.forEach(all, (unit, i) => {
            if (teamWide) {
              if (_.some(allForm, (item) => item.sparkle_skill || item.memo?.sparkle_skill)) {
                unit.X_CRIT_DMG.push(entry('Sparkle'))
                unit.SUMMON_STATS?.X_CRIT_DMG.push(entry('Sparkle'))
              }
              return
            }
            if (i === index) {
              if (form.sparkle_skill) unit.X_CRIT_DMG.push(entry('Self'))
              return
            }
            if (allForm[i]?.sparkle_skill) unit.X_CRIT_DMG.push(entry('Sparkle'))
            if (allForm[i]?.memo?.sparkle_skill) unit.SUMMON_STATS?.X_CRIT_DMG.push(entry('Sparkle'))
          })
          return all
        }),
      )

      return base
    },
  }
}

export default SparkleBase
