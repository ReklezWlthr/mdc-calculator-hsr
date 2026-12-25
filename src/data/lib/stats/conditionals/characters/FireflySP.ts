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

import { toPercentage } from '@src/core/utils/data_format'
import { IContent, IScaling, ITalent } from '@src/domain/conditional'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { CallbackType } from '@src/domain/stats'

const FireflySP = (c: number, a: { a2: boolean; a4: boolean; a6: boolean }, t: ITalentLevel, team: ITeamChar[]) => {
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

  const index = _.findIndex(team, (item) => item?.cId === '1601')

  const talents: ITalent = {
    normal: {
      trace: 'Basic ATK',
      title: `A Cloudburst of Blades`,
      content: `Deals Firefly • Afterflare's {{0}}% <b class="text-hsr-fire">Fire</b> <b class="text-violet-400">Contra-Break DMG</b> to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      trace: 'Skill',
      title: `Galaxy Lit at Fingertips`,
      content: `Deals Firefly • Afterflare's {{0}}% <b class="text-hsr-fire">Fire</b> <b class="text-violet-400">Contra-Break DMG</b> to all enemies, then deals <span class="text-desc">5</span> instance(s) of DMG. Each instance reduces the Toughness of one random enemy by <span class="text-desc">5</span> and deals Firefly • Afterflare's {{0}}% <b class="text-hsr-fire">Fire</b> <b class="text-violet-400">Contra-Break DMG</b> to them.`,
      value: [{ base: 25, growth: 2.5, style: 'curved' }],
      level: skill,
      tag: AbilityTag.AOE,
      sp: -1,
    },
    skill_alt: {
      trace: 'Enhanced Skill',
      title: `Until I Become Light`,
      content: `<b class="text-violet-400">Finality: Contra-Break</b>: Unlocks this ability.
      <br />Deals Firefly • Afterflare's {{0}}% <b class="text-hsr-fire">Fire</b> <b class="text-violet-400">Contra-Break DMG</b> to all enemies, then deals <span class="text-desc">5</span> instance(s) of DMG. Each instance reduces the Toughness of the enemy target with the highest current HP by <span class="text-desc">5</span> and deals Firefly • Afterflare's {{0}}% <b class="text-hsr-fire">Fire</b> <b class="text-violet-400">Contra-Break DMG</b> to them.`,
      value: [{ base: 80, growth: 8, style: 'curved' }],
      level: skill,
      tag: AbilityTag.AOE,
    },
    ult: {
      trace: 'Ultimate',
      title: `Brave Souls, Soar With Me`,
      content: `<b class="text-violet-400">Finality: Contra-Break</b>: Unlocks this ability.
      <br />Deals Firefly • Afterflare's {{1}}% <b class="text-hsr-fire">Fire</b> <b class="text-violet-400">Contra-Break DMG</b> to all enemies, then deals <span class="text-desc">6</span> instance(s) of DMG. Each instance reduces the Toughness of the enemy target with the highest current HP by <span class="text-desc">5</span> and deals Firefly • Afterflare's {{0}}% <b class="text-hsr-fire">Fire</b> <b class="text-violet-400">Contra-Break DMG</b> to them.`,
      value: [
        { base: 80, growth: 8, style: 'curved' },
        { base: 160, growth: 16, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: `Even Flame Fears This Ardor`,
      content: `<b class="text-violet-400">Finality: Contra-Break</b>: Firefly • Afterflare's Skill is enhanced and she cannot use Basic ATK. Firefly • Afterflare's SPD increases by {{0}}, CRIT Rate increases by {{1}}%, and she gains <b class="text-cyan-400">Emberglow</b> equal to <span class="text-desc">8%</span> of allies' attack Toughness Reduction, up to a max of <span class="text-desc">20</span> point(s) of <b class="text-cyan-400">Emberglow</b> during each action. When <b class="text-cyan-400">Emberglow</b> reaches <span class="text-desc">100</span> point(s), her Ultimate can be activated. Firefly • Afterflare cannot gain <b class="text-cyan-400">Emberglow</b> while using her Ultimate.`,
      value: [
        { base: 30, growth: 3, style: 'curved' },
        { base: 10, growth: 1, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    talent_alt: {
      trace: 'Talent - Joint',
      title: `A Vow That Never Fades`,
      content: `When Firefly • Afterflare or Trailblazer: Finality uses their Ultimate, Firefly • Afterflare gains <span class="text-desc">1</span> <b class="text-orange-500">Starwish</b>.
      <br /><b class="text-violet-400">Finality: Contra-Break</b>: When <b class="text-orange-500">Starwish</b> reaches <span class="text-desc">2</span> point(s), Firefly • Afterflare and Trailblazer: Finality launch a <u>Joint Follow-Up ATK</u>, consuming <span class="text-desc">2</span> <b class="text-orange-500">Starwish</b> to deal Firefly • Afterflare's {{0}}% <b class="text-hsr-fire">Fire</b> <b class="text-violet-400">Contra-Break DMG</b> and Trailblazer: Finality's {{1}}% <b class="text-hsr-wind">Wind</b> <b class="text-violet-400">Contra-Break DMG</b> to all enemies.`,
      value: [
        { base: 175, growth: 17.5, style: 'curved' },
        { base: 125, growth: 12.5, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    talent_3: {
      trace: 'Talent - Finality',
      title: `Finality's Chronocosm: Noctilucence`,
      content: `During <b class="text-finality">Finality Chorus</b>, Firefly • Afterflare enters the <b class="text-violet-400">Finality: Contra-Break</b> state, Break DMG dealt by all allies is upgraded to <b class="text-violet-400">Contra-Break DMG</b>, and applies Contra-Toughness to all enemies.
      <br />While Firefly • Afterflare is on the field, all allies' base <b class="text-violet-400">Contra-Break DMG</b> increases by <span class="text-desc">15%</span>.`,
      value: [],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: `Night Drapes Her Cool on Me`,
      content: `Enters the <b>Revive</b> state. Use again to exit this state. Using this Technique does not consume Technique Points. When Technique Points reach <span class="text-desc">0</span>, exits this state and cannot use this Technique.
      <br />In the <b>Revive</b> state, enemies within a certain area cannot move. After normal enemies enter a certain area, consumes <span class="text-desc">1</span> Technique Point to immediately defeat them without entering battle.
      <br />If entering battle in the <b>Revive</b> state, deals Firefly • Afterflare's <span class="text-desc">20%</span> <b class="text-hsr-fire">Fire</b> <b class="text-violet-400">Contra-Break DMG</b> to all enemies at the start of each wave.`,
    },
    summon_skill: {
      trace: 'Finality Skill [1]',
      title: 'Glow Across Dusk and Dawn',
      content: `Activates <b class="text-finality">Finality Chorus</b>. During this time, all allies' Break Effect increases by {{0}}%, and all enemies gain infinite stacks of Contra-Toughness. When an enemy target's Weakness is Broken or <b class="text-violet-400">Contra-Break DMG</b> is triggered, they enter the <b class="text-red">Dreamward</b> state.
      <br />Targets in the <b class="text-red">Dreamward</b> state have their recoverable Max Toughness reduced by <span class="text-desc">50%</span> and SPD reduced by <span class="text-desc">20%</span>. The <b class="text-red">Dreamward</b> state is removed when <b class="text-finality">Finality Chorus</b> ends or when the enemy target changes phases.`,
      value: [{ base: 15, growth: 1.5, style: 'curved' }],
      level: finality,
      tag: AbilityTag.ENHANCE,
    },
    summon_skill_alt: {
      trace: 'Finality Skill [2]',
      title: 'Life Calls at Every Turn',
      content: `Outside of <b class="text-finality">Finality Chorus</b>, Firefly • Afterflare's Finality Energy Acquisition Rate increases by <span class="text-desc">100%</span>. When allies attack, gain Finality Energy based on the attack's Toughness Reduction, gaining <span class="text-desc">20</span> Finality Energy for every <span class="text-desc">10</span> Toughness Reduction.
      <br />The max limit of Finality Energy is <span class="text-desc">1,000</span>, and Finality Countdown has a base SPD of <span class="text-desc">70</span>.`,
      value: [],
      level: finality,
      tag: AbilityTag.ENHANCE,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Limpid Heart`,
      content: `When entering the <b class="text-violet-400">Finality: Contra-Break</b> state, action advances by <span class="text-desc">100%</span>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Gossamer Dream`,
      content: `The <b class="text-violet-400">Contra-Break DMG</b> multiplier dealt by ally characters to enemy targets in the Weakness Protected state increases to <span class="text-desc">250%</span> of the original multiplier, and the amount of <b class="text-cyan-400">Emberglow</b> gained from triggering the Talent increases by <span class="text-desc">100%</span>.`,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Selfhood Silhouette`,
      content: `<b class="text-violet-400">Finality: Contra-Break</b>: Whenever an ally reduces an enemy target's Toughness to <span class="text-desc">0</span> or triggers Contra-Break, Firefly • Afterflare gains <span class="text-desc">1</span> point(s) of <b class="text-cyan-400">Emberglow</b>. If the target is an Elite enemy or higher, gains an additional <span class="text-desc">4</span> point(s) of <b class="text-cyan-400">Emberglow</b>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Wings Wet and Heavy`,
      content: `When Firefly • Afterflare is the Finality Leader, at the start of battle, gains a fixed <span class="text-desc">300</span> Finality Energy. During <b class="text-finality">Finality Chorus</b>, Firefly • Afterflare gains a fixed <span class="text-desc">50</span> Finality Energy after each action (up to <span class="text-desc">800</span> Finality Energy can be gained via this effect within a single <b class="text-finality">Finality Chorus</b>).
      <br />When the Contra-Toughness applied by Firefly • Afterflare triggers Contra-Break, increases the multiplier of this <b class="text-violet-400">Contra-Break DMG</b> by <span class="text-desc">50%</span>.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Tremor in a Stilled Cocoon`,
      content: `The Ultimate additionally deals fixed <b class="text-hsr-fire">Fire</b> Toughness Reduction equal to <span class="text-desc">20%</span> of their original Max Toughness to all enemies (at least <span class="text-desc">10</span> and at most <span class="text-desc">300</span>).
      <br />When causing the target to go into Weakness Break state using Enhanced Skill, when triggering Contra-Break, or when hitting a target in the Weakness Protected state, Firefly • Afterflare immediately gains <span class="text-desc">1</span> extra turn during which an Ultimate can be inserted and used. This effect can trigger <span class="text-desc">1</span> time per turn, and the trigger count resets at the start of Firefly • Afterflare's turn.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Flare across a Forsaken Land`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Finality Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Blaze through a Bygone Dream`,
      content: `<b class="text-violet-400">Finality: Contra-Break</b>: Immune to Crowd Control debuffs. DMG taken by all allies reduces by <span class="text-desc">10%</span>, and their <b>All-Type RES PEN</b> increases by <span class="text-desc">10%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Eclosion at a Kindled Dawn`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.
      <br />Finality Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `The Fervent Wish, Once More`,
      content: `While Firefly • Afterflare is on the field, enemy targets' recoverable Max Toughness decreases by <span class="text-desc">20%</span>.
      <br /><b class="text-violet-400">Finality: Contra-Break</b>: <b class="text-indigo-300">Contra-Time DMG</b> dealt by Firefly • Afterflare gains <span class="text-desc">25%</span> Final Amplification. After Firefly • Afterflare uses an attack, she additionally deals <span class="text-desc">1</span> instance of <b class="text-true">True DMG</b> to each enemy target hit by this attack, with the DMG amount equal to <span class="text-desc">20%</span> of the total <b class="text-violet-400">Contra-Break DMG</b> dealt by this unit to that target during this attack.`,
    },
  }

  const content: IContent[] = [
    {
      type: 'toggle',
      id: 'dreamward',
      text: `Dreamward`,
      ...talents.finality,
      show: true,
      default: true,
      debuff: true,
    },
    {
      type: 'toggle',
      id: 'ffsp_protect',
      text: `Enemy Weakness Protected`,
      ...talents.a4,
      show: a.a4,
      default: false,
    },
  ]

  const teammateContent: IContent[] = [findContentById(content, 'dreamward'), findContentById(content, 'ffsp_protect')]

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

      base.COUNTDOWN = 70
      base.TALENT_ALT = true
      base.SKILL_ALT = globalMod.finality

      base.BASIC_SCALING = [
        {
          name: 'Single Target',
          value: [],
          multiplier: calcScaling(0.5, 0.1, basic, 'linear'),
          element: Element.FIRE,
          property: TalentProperty.BREAK,
          type: TalentType.BA,
          break: 10,
          sum: true,
          contra: true,
        },
      ]
      base.SKILL_SCALING = globalMod.finality
        ? [
            {
              name: 'Total Single Target DMG',
              value: [],
              multiplier: calcScaling(0.8, 0.08, skill, 'curved') * 6,
              element: Element.FIRE,
              property: TalentProperty.BREAK,
              type: TalentType.SKILL,
              break: 45,
              contra: true,
              sum: true,
            },
            {
              name: 'AoE',
              value: [],
              multiplier: calcScaling(0.8, 0.08, skill, 'curved'),
              element: Element.FIRE,
              property: TalentProperty.BREAK,
              type: TalentType.SKILL,
              break: 20,
              contra: true,
            },
            {
              name: 'DMG per Bounce',
              value: [],
              multiplier: calcScaling(0.8, 0.08, skill, 'curved'),
              element: Element.FIRE,
              property: TalentProperty.BREAK,
              type: TalentType.SKILL,
              break: 5,
              contra: true,
            },
          ]
        : [
            {
              name: 'Total Single Target DMG',
              value: [],
              multiplier: calcScaling(0.25, 0.025, skill, 'curved') * 6,
              element: Element.FIRE,
              property: TalentProperty.BREAK,
              type: TalentType.SKILL,
              break: 45,
              contra: true,
              sum: true,
            },
            {
              name: 'AoE',
              value: [],
              multiplier: calcScaling(0.25, 0.025, skill, 'curved'),
              element: Element.FIRE,
              property: TalentProperty.BREAK,
              type: TalentType.SKILL,
              break: 20,
              contra: true,
            },
            {
              name: 'DMG per Bounce',
              value: [],
              multiplier: calcScaling(0.25, 0.025, skill, 'curved'),
              element: Element.FIRE,
              property: TalentProperty.BREAK,
              type: TalentType.SKILL,
              break: 5,
              contra: true,
            },
          ]
      base.ULT_SCALING = globalMod.finality
        ? [
            {
              name: 'Total Single Target DMG',
              value: [],
              multiplier: calcScaling(1.6, 0.16, ult, 'curved') + calcScaling(0.8, 0.08, ult, 'curved') * 6,
              element: Element.FIRE,
              property: TalentProperty.BREAK,
              type: TalentType.ULT,
              break: 55,
              contra: true,
              sum: true,
            },
            {
              name: 'AoE',
              value: [],
              multiplier: calcScaling(1.6, 0.16, ult, 'curved'),
              element: Element.FIRE,
              property: TalentProperty.BREAK,
              type: TalentType.ULT,
              break: 30,
              contra: true,
            },
            {
              name: 'DMG per Bounce',
              value: [],
              multiplier: calcScaling(0.8, 0.08, ult, 'curved'),
              element: Element.FIRE,
              property: TalentProperty.BREAK,
              type: TalentType.ULT,
              break: 5,
              contra: true,
            },
          ]
        : []
      base.TECHNIQUE_SCALING = [
        {
          name: 'AoE',
          value: [],
          multiplier: 0.2,
          element: Element.FIRE,
          property: TalentProperty.BREAK,
          type: TalentType.ULT,
          break: 5,
          contra: true,
          sum: true,
        },
      ]

      if (c >= 2) {
        base.ULT_SUPER_BREAK_SCALING.push({
          name: 'Firefly E2 Bonus Toughness DMG',
          break: 0.2,
          element: Element.FIRE,
          min: 10,
          max: 300,
        })
      }

      if (globalMod.finality) {
        base[Stats.SPD].push({
          name: 'Talent',
          source: 'Self',
          value: calcScaling(30, 3, talent, 'curved'),
        })
        base[Stats.CRIT_RATE].push({
          name: 'Talent',
          source: 'Self',
          value: calcScaling(0.1, 0.01, talent, 'curved'),
        })

        if (globalMod.finality_leader === '1601') {
          base[Stats.BE].push({
            name: 'Finality Skill',
            source: 'Self',
            value: calcScaling(0.15, 0.015, finality, 'curved'),
          })
        }

        base.CONTRA_BREAK_OVERRIDE = true
      }

      if (form.dreamward) {
        base.SPD_REDUCTION.push({
          name: 'Finality Skill',
          source: 'Self',
          value: 0.2,
        })
        addDebuff(debuffs, DebuffTypes.SPD_RED)
      }

      base.BASE_CONTRA_BREAK.push({
        name: 'Finality Skill',
        source: 'Self',
        value: 0.15,
      })

      if (form.ffsp_protect) {
        base.CONTRA_BREAK_MULT.push({
          name: 'Ascension 4 Passive',
          source: 'Self',
          value: 1.5,
        })
      }

      if (c >= 1) {
        base.NATURAL_C_BREAK_MULT.push({
          name: 'Eidolon 1',
          source: 'Self',
          value: 0.5,
        })
      }

      if (c >= 4) {
        base.DMG_REDUCTION.push({
          name: 'Eidolon 4',
          source: 'Self',
          value: 0.1,
        })
        base.ALL_TYPE_RES_PEN.push({
          name: 'Eidolon 4',
          source: 'Self',
          value: 0.1,
        })
      }

      if (c >= 6) {
        base.CONTRA_AMP.push({
          name: 'Eidolon 6',
          source: 'Self',
          value: 0.25,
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
      if (form.ffsp_protect) {
        base.CONTRA_BREAK_MULT.push({
          name: 'Ascension 4 Passive',
          source: 'Firefly • Afterflare',
          value: 1.5,
        })
      }

      if (base.ID === '8011' && globalMod.finality) {
        const ffIndex = _.findIndex(team, (item) => item?.cId === own.ID)
        const tbIndex = _.findIndex(team, (item) => item?.cId === base.ID)

        const joint: IScaling[] = [
          {
            name: 'Firefly Joint AoE DMG',
            value: [],
            multiplier: calcScaling(1.75, 0.175, talent, 'curved'),
            element: Element.FIRE,
            property: TalentProperty.BREAK,
            type: TalentType.TALENT,
            break: 20,
            overrideIndex: ffIndex,
            sum: true,
            contra: true,
            isFua: true,
          },
          {
            name: 'Trailblazer Joint AoE DMG',
            value: [],
            multiplier: calcScaling(1.25, 0.125, talent, 'curved'),
            element: Element.WIND,
            property: TalentProperty.BREAK,
            type: TalentType.TALENT,
            break: 20,
            overrideIndex: tbIndex,
            sum: true,
            contra: true,
            isFua: true,
          },
        ]
        // base.TALENT_SCALING.push(...joint)
        own.TALENT_SCALING.push(...joint)
      }
      if (globalMod.finality) {
        base.CONTRA_MODE = 'break'
        base.CONTRA_BREAK_OVERRIDE = true
      }

      if (globalMod.finality && globalMod.finality_leader === '1601') {
        base[Stats.BE].push({
          name: 'Finality Skill',
          source: 'Firefly • Afterflare',
          value: calcScaling(0.15, 0.015, finality, 'curved'),
        })
      }

      if (form.dreamward) {
        base.SPD_REDUCTION.push({
          name: 'Finality Skill',
          source: 'Firefly • Afterflare',
          value: 0.2,
        })
      }

      base.BASE_CONTRA_BREAK.push({
        name: 'Finality Skill',
        source: 'Firefly • Afterflare',
        value: 0.15,
      })

      if (c >= 1) {
        base.NATURAL_C_BREAK_MULT.push({
          name: 'Eidolon 1',
          source: 'Firefly • Afterflare',
          value: 0.5,
        })
      }

      if (c >= 4) {
        base.DMG_REDUCTION.push({
          name: 'Eidolon 4',
          source: 'Firefly • Afterflare',
          value: 0.1,
        })
        base.ALL_TYPE_RES_PEN.push({
          name: 'Eidolon 4',
          source: 'Firefly • Afterflare',
          value: 0.1,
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
      globalCallback: CallbackType[],
    ) => {
      if (c >= 6) {
        _.forEach(
          [
            base.BASIC_SCALING,
            base.SKILL_SCALING,
            base.ULT_SCALING,
            base.TALENT_SCALING,
            base.TECHNIQUE_SCALING,
            base.MEMO_SKILL_SCALING,
            base.MEMO_TALENT_SCALING,
          ],
          (s) => {
            _.forEach(s, (ss) => {
              if (
                ss.contra &&
                ss.property === TalentProperty.BREAK &&
                (ss.overrideIndex === index || !ss.overrideIndex)
              ) {
                s.push({
                  ...ss,
                  name: `${ss.name} - Firefly E6`,
                  multiplier: (ss.multiplier || 1) * 0.2,
                  property: TalentProperty.TRUE,
                  break: ss.break,
                  wasBreak: true,
                })
              }
            })
          },
        )
        _.forEach(base.ULT_SUPER_BREAK_SCALING, (ss) => {
          if (ss.property !== TalentProperty.TRUE) {
            base.ULT_SUPER_BREAK_SCALING.push({
              ...ss,
              name: `${ss.name} - Firefly E6`,
              multiplier: (ss.multiplier ?? 1) * 0.2,
              property: TalentProperty.TRUE,
            })
          }
        })
      }

      return base
    },
  }
}

export default FireflySP
