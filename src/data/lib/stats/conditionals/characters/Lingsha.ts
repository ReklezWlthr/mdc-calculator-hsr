import { effect } from '@src/domain/stats'
import { addDebuff, countDebuff, countDot, findCharacter, findContentById } from '@src/core/utils/finder'
import _, { chain } from 'lodash'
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

import { toPercentage } from '@src/core/utils/data_format'
import { IContent, ITalent } from '@src/domain/conditional'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'

const Lingsha = (c: number, a: { a2: boolean; a4: boolean; a6: boolean }, t: ITalentLevel, team: ITeamChar[]) => {
  const upgrade = {
    basic: c >= 5 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
  }
  const basic = t.basic + upgrade.basic
  const skill = t.skill + upgrade.skill
  const ult = t.ult + upgrade.ult
  const talent = t.talent + upgrade.talent

  const talents: ITalent = {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Votive Incense`,
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Lingsha's ATK to a single target enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Smoke and Splendor',
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Lingsha's ATK to all enemies. At the same time, restores HP equal to {{1}}% of Lingsha's ATK plus {{2}} for all allies. Fuyuan's action advances by <span class="text-desc">20%</span>.
      <br /><b class="text-violet-400">Finality: Contra-Break</b>: Changes this ability's DMG to Lingsha's {{3}}% <b class="text-hsr-fire">Fire</b> <b class="text-violet-400">Contra-Break DMG</b>.`,
      value: [
        { base: 40, growth: 4, style: 'curved' },
        { base: 10, growth: 0.5, style: 'heal' },
        { base: 125, growth: 75, style: 'flat' },
        { base: 60, growth: 6, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.AOE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Dripping Mistscape`,
      content: `Inflicts <b>Befog</b> on all enemies. While in <b>Befog</b>, Break DMG taken by targets increases by {{0}}%, lasting for <span class="text-desc">2</span> turn(s).
        <br />Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{1}}% of Lingsha's ATK to all enemies. At the same time, restores HP equal to {{2}}% of Lingsha's ATK plus {{3}} for all allies. Fuyuan's <u>Action Advances</u> by <span class="text-desc">100%</span>.
        <br /><b class="text-violet-400">Finality: Contra-Break</b>: When using Ultimate, increases all allies' Break Effect by {{4}}%, lasting for <span class="text-desc">3</span> turn(s). Changes this ability's DMG to Lingsha's {{5}}% <b class="text-hsr-fire">Fire</b> <b class="text-violet-400">Contra-Break DMG</b>.`,
      value: [
        { base: 15, growth: 1, style: 'curved' },
        { base: 75, growth: 7.5, style: 'curved' },
        { base: 8, growth: 0.5, style: 'heal' },
        { base: 120, growth: 72, style: 'flat' },
        { base: 24, growth: 1.6, style: 'curved' },
        { base: 100, growth: 10, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: `Mistdance Manifest`,
      content: `When using Skill, summons Fuyuan, with an initial SPD of <span class="text-desc">90</span> and an initial action count of <span class="text-desc">3</span>.
        <br />When taking action, Fuyuan launch <u>follow-up attack</u>, dealing <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% Lingsha's ATK to all enemies. Additionally deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% Lingsha's ATK to a single random enemy, and this DMG prioritizes targets that have both Toughness greater than <span class="text-desc">0</span> and <b class="text-hsr-fire">Fire</b> Weakness. Dispels <span class="text-desc">1</span> debuff(s) from all allies and restores HP equal to {{1}}% of Lingsha's ATK plus {{2}} to all allies.
        <br />Fuyuan's action count can accumulate up to <span class="text-desc">5</span>. When the action count reaches <span class="text-desc">0</span> or when Lingsha is knocked down, Fuyuan disappears.
        <br />While Fuyuan is present on the field, using Skill increases Fuyuan's action count by <span class="text-desc">3</span>.
        <br /><b class="text-violet-400">Finality: Contra-Break</b>: Changes this ability's DMG to Lingsha's {{3}}% <b class="text-hsr-fire">Fire</b> <b class="text-violet-400">Contra-Break DMG</b> dealt to all enemies, and Lingsha's {{3}}% <b class="text-hsr-fire">Fire</b> <b class="text-violet-400">Contra-Break DMG</b> additionally dealt to one random enemy.`,
      value: [
        { base: 37.5, growth: 3.75, style: 'curved' },
        { base: 8, growth: 0.5, style: 'heal' },
        { base: 120, growth: 72, style: 'flat' },
        { base: 50, growth: 5, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.AOE,
    },
    talent_alt: {
      trace: 'Talent - Finality',
      title: `Coda Amplification: Censer-Sealed Malady`,
      content: `During <b class="text-finality">Finality Chorus</b>, Lingsha enters the <b class="text-violet-400">Finality: Contra-Break</b> state, and Break DMG dealt by this unit is upgraded to <b class="text-violet-400">Contra-Break DMG</b>.`,
      value: [],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: 'Wisps of Aurora',
      content: `After using Technique, immediately summons Fuyuan at the start of the next battle and inflicts <b>Befog</b> on all enemies, lasting for <span class="text-desc">2</span> turn(s).`,
      tag: AbilityTag.SUPPORT,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Vermilion Waft`,
      content: `Increases this unit's ATK or Outgoing Healing by an amount equal to <span class="text-desc">25%</span>/<span class="text-desc">10%</span> of Break Effect, up to a maximum increase of <span class="text-desc">50%</span>/<span class="text-desc">20%</span> respectively.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Sylvan Smoke`,
      content: `When using Basic ATK, additionally regenerates <span class="text-desc">10</span> Energy.
      <br /><b class="text-violet-400">Finality: Contra-Break</b>: While Fuyuan is on the field, the ally target that launched an attack and the ally target with the lowest HP percentage restore HP equal to <span class="text-desc">4%</span> of Lingsha's ATK plus <span class="text-desc">120</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Ember's Echo`,
      content: `When Fuyuan is on the field, Lingsha's CRIT Rate/CRIT DMG increases by <span class="text-desc">50%</span>/<span class="text-desc">100%</span>. When any ally character takes DMG or consumes HP, if a character in the team has their current HP percentage lower than or equal to <span class="text-desc">60%</span>, Fuyuan will immediately launch the Talent's <u>follow-up attack</u>. This does not consume Fuyuan's action count. This effect can trigger again after <span class="text-desc">2</span> turn(s).`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Bloom on Vileward Bouquet`,
      content: `Lingsha's Weakness Break Efficiency increases by <span class="text-desc">50%</span>. When an enemy unit's Weakness is Broken, reduces their DEF by <span class="text-desc">20%</span>.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Leisure in Carmine Smokeveil`,
      content: `When using Ultimate, all allies' Break DMG increases by <span class="text-desc">20%</span>, lasting for <span class="text-desc">3</span> turn(s).`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Shine of Floral Wick`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Redolence from Canopied Banquet`,
      content: `When Fuyuan takes action, restores HP equal to <span class="text-desc">40%</span> of Lingsha's ATK for the ally whose current HP is the lowest.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Poise Atop Twists and Turns`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Arcadia Under Deep Seclusion`,
      content: `While Fuyuan is on the field, reduces all enemies' All-Type RES by <span class="text-desc">20%</span>. When Fuyuan attacks, additionally deals <span class="text-desc">4</span> instance(s) of DMG, with each instance dealing both <b class="text-hsr-fire">Fire DMG</b> equal to <span class="text-desc">50%</span> of Lingsha's ATK and and a Toughness Reduction of <span class="text-desc">5</span> to a single random enemy. This prioritizes targets with both Toughness greater than <span class="text-desc">0</span> and <b class="text-hsr-fire">Fire</b> Weakness.`,
    },
  }

  const content: IContent[] = [
    {
      type: 'toggle',
      id: 'befog',
      text: `Befog`,
      ...talents.ult,
      show: true,
      default: true,
      debuff: true,
    },
    {
      type: 'toggle',
      id: 'lingsha_ult',
      text: `Ult Break Effect Bonus`,
      ...talents.ult,
      show: true,
      default: true,
      duration: 3,
    },
    {
      type: 'toggle',
      id: 'lingsha_c2',
      text: `E2 Break DMG Bonus`,
      ...talents.c2,
      show: c >= 2,
      default: true,
      duration: 3,
    },
  ]

  const teammateContent: IContent[] = [findContentById(content, 'befog'), findContentById(content, 'lingsha_ult')]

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

      base.BASIC_SCALING = [
        {
          name: 'Single Target',
          value: [{ scaling: calcScaling(0.5, 0.1, basic, 'linear'), multiplier: Stats.ATK }],
          element: Element.FIRE,
          property: TalentProperty.NORMAL,
          type: TalentType.BA,
          break: 10,
          sum: true,
        },
      ]
      base.SKILL_SCALING = [
        globalMod.finality
          ? {
              name: 'AoE',
              value: [],
              multiplier: calcScaling(0.6, 0.06, skill, 'curved'),
              element: Element.FIRE,
              property: TalentProperty.BREAK,
              type: TalentType.SKILL,
              break: 10,
              sum: true,
              contra: true,
            }
          : {
              name: 'AoE',
              value: [{ scaling: calcScaling(0.4, 0.04, skill, 'curved'), multiplier: Stats.ATK }],
              element: Element.FIRE,
              property: TalentProperty.NORMAL,
              type: TalentType.SKILL,
              break: 10,
              sum: true,
            },
        {
          name: 'Healing',
          value: [{ scaling: calcScaling(0.1, 0.005, skill, 'heal'), multiplier: Stats.ATK }],
          flat: calcScaling(105, 63, skill, 'flat'),
          element: TalentProperty.HEAL,
          property: TalentProperty.HEAL,
          type: TalentType.SKILL,
        },
      ]
      base.ULT_SCALING = [
        globalMod.finality
          ? {
              name: 'AoE',
              value: [],
              multiplier: calcScaling(1, 0.1, ult, 'curved'),
              element: Element.FIRE,
              property: TalentProperty.BREAK,
              type: TalentType.ULT,
              break: 20,
              sum: true,
              contra: true,
            }
          : {
              name: 'AoE',
              value: [{ scaling: calcScaling(0.75, 0.075, ult, 'curved'), multiplier: Stats.ATK }],
              element: Element.FIRE,
              property: TalentProperty.NORMAL,
              type: TalentType.ULT,
              break: 20,
              sum: true,
            },
        {
          name: 'Healing',
          value: [{ scaling: calcScaling(0.08, 0.005, ult, 'heal'), multiplier: Stats.ATK }],
          flat: calcScaling(120, 72, ult, 'flat'),
          element: TalentProperty.HEAL,
          property: TalentProperty.HEAL,
          type: TalentType.SKILL,
        },
      ]

      base.TALENT_SCALING = globalMod.finality
        ? [
            {
              name: 'Max Single Target DMG',
              value: [],
              multiplier: calcScaling(0.5, 0.05, talent, 'curved') * 2,
              element: Element.FIRE,
              property: TalentProperty.BREAK,
              type: TalentType.TALENT,
              break: 20,
              sum: true,
              summon: true,
              contra: true,
              isFua: true,
            },
            {
              name: 'AoE',
              value: [],
              multiplier: calcScaling(0.5, 0.05, talent, 'curved'),
              element: Element.FIRE,
              property: TalentProperty.BREAK,
              type: TalentType.TALENT,
              break: 10,
              summon: true,
              contra: true,
              isFua: true,
            },
          ]
        : [
            {
              name: 'Max Single Target DMG',
              value: [{ scaling: calcScaling(0.375, 0.0375, talent, 'curved'), hits: 2, multiplier: Stats.ATK }],
              element: Element.FIRE,
              property: TalentProperty.FUA,
              type: TalentType.TALENT,
              break: 20,
              sum: true,
              summon: true,
            },
            {
              name: 'AoE',
              value: [{ scaling: calcScaling(0.375, 0.0375, talent, 'curved'), multiplier: Stats.ATK }],
              element: Element.FIRE,
              property: TalentProperty.FUA,
              type: TalentType.TALENT,
              break: 10,
              summon: true,
            },
          ]

      if (c >= 6) {
        base.TALENT_SCALING.push({
          name: 'E6 Extra Hits',
          value: [{ scaling: 0.5, hits: 4, multiplier: Stats.ATK }],
          element: Element.FIRE,
          property: TalentProperty.FUA,
          type: TalentType.TALENT,
          break: 20,
          summon: true,
          sum: true,
        })
      }
      base.TALENT_SCALING.push({
        name: 'Healing',
        value: [{ scaling: calcScaling(0.08, 0.005, talent, 'heal'), multiplier: Stats.ATK }],
        flat: calcScaling(120, 72, talent, 'flat'),
        element: TalentProperty.HEAL,
        property: TalentProperty.HEAL,
        type: TalentType.TALENT,
      })
      if (c >= 4) {
        base.TALENT_SCALING.push({
          name: 'E4 Healing',
          value: [{ scaling: 0.4, multiplier: Stats.ATK }],
          element: TalentProperty.HEAL,
          property: TalentProperty.HEAL,
          type: TalentType.TALENT,
        })
      }

      if (form.lingsha_ult) {
        base[Stats.BE].push({
          name: 'Ultimate',
          source: 'Self',
          value: calcScaling(0.24, 0.016, ult, 'curved'),
        })
      }
      if (globalMod.finality) {
        base.CONTRA_MODE = 'break'
        base.CONTRA_BREAK_OVERRIDE = true

        if (a.a4) {
          base.TALENT_SCALING.push({
            name: 'A4 Finality Healing',
            value: [{ scaling: 0.04, multiplier: Stats.ATK }],
            flat: 120,
            element: TalentProperty.HEAL,
            property: TalentProperty.HEAL,
            type: TalentType.NONE,
          })
        }
      }

      if (form.befog) {
        base.BREAK_VUL.push({
          name: 'Befog',
          source: 'Self',
          value: calcScaling(0.15, 0.01, ult, 'curved'),
        })
        addDebuff(debuffs, DebuffTypes.OTHER)
      }
      if (c >= 1) {
        base.BREAK_EFF.push({
          name: 'Eidolon 1',
          source: 'Self',
          value: 0.5,
        })
        if (broken) {
          base.DEF_REDUCTION.push({
            name: 'Eidolon 1',
            source: 'Self',
            value: 0.2,
          })
          addDebuff(debuffs, DebuffTypes.DEF_RED)
        }
      }
      if (form.lingsha_c2) {
        base.BREAK_DMG.push({
          name: 'Eidolon 2',
          source: 'Self',
          value: 0.2,
        })
      }
      if (c >= 6) {
        base.ALL_TYPE_RES_RED.push({
          name: 'Eidolon 6',
          source: 'Self',
          value: 0.2,
        })
        addDebuff(debuffs, DebuffTypes.OTHER)
      }

      if (a.a6) {
        base[Stats.CRIT_RATE].push({
          name: 'Ascension 6 Passive',
          source: 'Self',
          value: 0.5,
        })
        base[Stats.CRIT_DMG].push({
          name: 'Ascension 6 Passive',
          source: 'Self',
          value: 1,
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
    ) => {
      if (form.befog) {
        base.BREAK_VUL.push({
          name: 'Befog',
          source: 'Lingsha',
          value: calcScaling(0.15, 0.01, ult, 'curved'),
        })
      }
      if (c >= 1 && broken) {
        base.DEF_REDUCTION.push({
          name: 'Eidolon 1',
          source: 'Lingsha',
          value: 0.2,
        })
      }
      if (form.lingsha_c2) {
        base.BREAK_DMG.push({
          name: 'Eidolon 2',
          source: 'Lingsha',
          value: 0.2,
        })
      }
      if (c >= 6) {
        base.ALL_TYPE_RES_RED.push({
          name: 'Eidolon 6',
          source: 'Lingsha',
          value: 0.2,
        })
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
    ) => {
      if (a.a2) {
        base.CALLBACK.push(effect({ id: '1222:kit:a2', label: "Lingsha: ATK and Healing from Break Effect", kind: 'threshold' }, (x) => {
          x[Stats.HEAL].push({
            name: `Ascension 2 Passive`,
            source: 'Self',
            value: _.min([x.getValue(Stats.BE) * 0.1, 0.2]),
            base: toPercentage(_.min([x.getValue(Stats.BE), 2])),
            multiplier: 0.1,
          })
          x[Stats.P_ATK].push({
            name: `Ascension 2 Passive`,
            source: 'Self',
            value: _.min([x.getValue(Stats.BE) * 0.25, 0.5]),
          })
          return x
        }))
      }

      return base
    },
  }
}

export default Lingsha
