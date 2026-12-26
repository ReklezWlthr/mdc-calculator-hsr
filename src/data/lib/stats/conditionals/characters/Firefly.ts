import { effect } from '@src/domain/stats'
import { addDebuff, countDebuff, countDot, findCharacter, findContentById } from '@src/core/utils/finder'
import _, { add, chain } from 'lodash'
import { baseStatsObject, StatsObject } from '../../baseConstant'
import {
  AbilityTag,
  Element,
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

const Firefly = (c: number, a: { a2: boolean; a4: boolean; a6: boolean }, t: ITalentLevel, team: ITeamChar[]) => {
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

  const index = _.findIndex(team, (item) => item?.cId === '1310')

  const talents: ITalent = {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Order: Flare Propulsion`,
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of SAM's ATK to one designated enemy target.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    normal_alt: {
      trace: 'Enhanced Basic ATK',
      title: `Fyrefly Type-IV: Pyrogenic Decimation`,
      content: `Restores HP by an amount equal to <span class="text-desc">20%</span> of this unit's Max HP. Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of SAM's ATK to one designated enemy target.`,
      value: [{ base: 100, growth: 20, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      trace: 'Skill',
      title: `Order: Aerial Bombardment`,
      content: `Consumes SAM's HP equal to <span class="text-desc">40%</span> of SAM's Max HP and regenerates a fixed amount of Energy equal to {{1}}% of SAM's Max Energy. Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of SAM's ATK to one designated enemy target. If the current HP is not sufficient, then SAM's HP is reduced to <span class="text-desc">1</span> when using this Skill. <u>Advances</u> this unit's next Action by <span class="text-desc">25%</span>.`,
      value: [
        { base: 100, growth: 10, style: 'curved' },
        { base: 50, growth: 1, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.ST,
      sp: -1,
    },
    skill_alt: {
      trace: 'Enhanced Skill',
      title: `Fyrefly Type-IV: Deathstar Overload`,
      content: `Restores HP by an amount equal to <span class="text-desc">25%</span> of this unit's Max HP. Adds <b class="text-hsr-fire">Fire</b> Weakness to one designated enemy target and its adjacent targets, lasting for <span class="text-desc">2</span> turns. Deals <b class="text-hsr-fire">Fire DMG</b> equal to (<span class="text-desc">0.2</span> x Break Effect + {{0}}%) of SAM's ATK to this target. At the same time, deals <b class="text-hsr-fire">Fire DMG</b> equal to (<span class="text-desc">0.1</span> x Break Effect + {{1}}%) of SAM's ATK to adjacent targets. The Break Effect taken into the calculation is capped at <span class="text-desc">360%</span>.`,
      value: [
        { base: 100, growth: 10, style: 'curved' },
        { base: 50, growth: 5, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.BLAST,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Fyrefly Type-IV: Complete Combustion`,
      content: `Upon entering the <b class="text-hsr-fire">Complete Combustion</b> state, <u>Advances</u> SAM's Action by <span class="text-desc">100%</span> and gains Enhanced Basic ATK and Enhanced Skill. While in <b class="text-hsr-fire">Complete Combustion</b>, increases SPD by {{0}}, and when using the Enhanced Basic ATK or Enhanced Skill, increases this unit's Weakness Break efficiency by <span class="text-desc">50%</span> and the Break DMG received by the enemy targets by {{1}}%, lasting until the current attack ends.
      <br />A countdown timer for the <b class="text-hsr-fire">Complete Combustion</b> state appears on the Action Order. When the countdown turn starts, SAM exits the <b class="text-hsr-fire">Complete Combustion</b> state. The countdown has a fixed SPD of <span class="text-desc">70</span>.
      <br />SAM cannot use Ultimate while in <b class="text-hsr-fire">Complete Combustion</b>.`,
      value: [
        { base: 30, growth: 3, style: 'curved' },
        { base: 10, growth: 1, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.ENHANCE,
    },
    talent: {
      trace: 'Talent',
      title: `Chrysalid Pyronexus`,
      content: `The lower the HP, the less DMG received. When HP is <span class="text-desc">20%</span> or lower, the DMG Reduction reaches its maximum effect, reducing up to {{0}}%. During the <b class="text-hsr-fire">Complete Combustion</b>, the DMG Reduction remains at its maximum effect, and the Effect RES increases by {{1}}%.
      <br />If Energy is lower than <span class="text-desc">50%</span> when the battle starts, regenerates Energy to <span class="text-desc">50%</span>. Once Energy is regenerated to its maximum, dispels all debuffs on this unit.`,
      value: [
        { base: 20, growth: 2, style: 'curved' },
        { base: 10, growth: 2, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.DEFENSE,
    },
    technique: {
      trace: 'Technique',
      title: `Δ Order: Meteoric Incineration`,
      content: `Leaps into the air and moves about freely for <span class="text-desc">5</span> seconds, which can be ended early by launching a plunging attack. When the duration ends, plunges and immediately attacks all enemies within a set area. At the start of each wave, applies a <b class="text-hsr-fire">Fire</b> Weakness to all enemies, lasting for <span class="text-desc">2</span> turn(s). Then, deals <b class="text-hsr-fire">Fire DMG</b> equal to <span class="text-desc">200%</span> of SAM's ATK to all enemies.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Module γ: Core Overload`,
      content: `For every <span class="text-desc">10</span> point(s) of SAM's ATK that exceeds <span class="text-desc">1800</span>, increases this unit's Break Effect by <span class="text-desc">0.8%</span>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Module β: Autoreactive Armor`,
      content: `When SAM is in <b class="text-hsr-fire">Complete Combustion</b> with a Break Effect that is equal to or greater than <span class="text-desc">150%</span>/<span class="text-desc">300%</span>, attacking a Weakness-Broken enemy target will convert the Toughness Reduction of this attack into <span class="text-desc">1</span> instance of <span class="text-desc">100%</span>/<span class="text-desc">150%</span> Super Break DMG.`,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Module α: Antilag Outburst`,
      content: `While in the <b class="text-hsr-fire">Complete Combustion</b> state, SAM's Break Effect increases by <span class="text-desc">25%</span>. When using Enhanced Basic ATK or Enhanced Skill to inflict Weakness Break on a target, the <b class="text-hsr-fire">Complete Combustion</b> countdown is delayed by <span class="text-desc">10%</span>. This effect can trigger a maximum of <span class="text-desc">3</span> time(s) during each <b class="text-hsr-fire">Complete Combustion</b> state.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `In Reddened Chrysalis, I Once Rest`,
      content: `When using the Enhanced Skill, ignores <span class="text-desc">15%</span> of the target's DEF. And the Enhanced Skill does not consume Skill Points.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `From Shattered Sky, I Free Fall`,
      content: `While in <b class="text-hsr-fire">Complete Combustion</b>, using the Enhanced Basic ATK or the Enhanced Skill to defeat an enemy target or to Break their Weakness allows SAM to immediately gain <span class="text-desc">1</span> extra turn. This effect can only trigger <span class="text-desc">1</span> time per turn, and the trigger count resets at the start of SAM's turn.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Amidst Silenced Stars, I Deep Sleep`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Upon Lighted Fyrefly, I Soon Gaze`,
      content: `While in <b class="text-hsr-fire">Complete Combustion</b>, increases SAM's Effect RES by <span class="text-desc">50%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `From Undreamt Night, I Thence Shine`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `In Finalized Morrow, I Full Bloom`,
      content: `While in <b class="text-hsr-fire">Complete Combustion</b>, increases SAM's <b class="text-hsr-fire">Fire RES PEN</b> by <span class="text-desc">20%</span>. When using the Enhanced Basic ATK or Enhanced Skill, increases the Weakness Break efficiency by <span class="text-desc">50%</span>.`,
    },
  }

  const content: IContent[] = [
    {
      type: 'toggle',
      id: 'complete_combustion',
      text: `Complete Combustion`,
      ...talents.ult,
      show: true,
      default: true,
      sync: true,
    },
    {
      type: 'toggle',
      id: 'ff_implant',
      text: `Fire Weakness Implant`,
      ...talents.skill_alt,
      show: true,
      default: true,
      debuff: true,
      duration: 2,
    },
    {
      type: 'number',
      id: 'ff_talent',
      text: `Current HP (%)`,
      ...talents.talent,
      show: true,
      default: 100,
      min: 20,
      max: 100,
      unique: true,
    },
  ]

  const teammateContent: IContent[] = [findContentById(content, 'ff_implant')]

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
    ) => {
      const base = _.cloneDeep(x)

      base.COUNTDOWN = 70
      base.EXTRA_C_TURN = 1

      base.BASIC_SCALING = form.complete_combustion
        ? [
            {
              name: 'Single Target',
              value: [{ scaling: calcScaling(1, 0.2, basic, 'linear'), multiplier: Stats.ATK }],
              element: Element.FIRE,
              property: TalentProperty.NORMAL,
              type: TalentType.BA,
              break: 15,
              sum: true,
              hitSplit: [0.15, 0.15, 0.15, 0.15, 0.4],
            },
            {
              name: 'Healing',
              value: [{ scaling: 0.2, multiplier: Stats.HP }],
              element: TalentProperty.HEAL,
              property: TalentProperty.HEAL,
              type: TalentType.NONE,
            },
          ]
        : [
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
        {
          name: 'Single Target',
          value: [{ scaling: calcScaling(1, 0.1, skill, 'curved'), multiplier: Stats.ATK }],
          element: Element.FIRE,
          property: TalentProperty.NORMAL,
          type: TalentType.SKILL,
          break: 20,
          sum: true,
          hitSplit: [0.4, 0.6],
        },
      ]
      base.TECHNIQUE_SCALING = [
        {
          name: 'AoE',
          value: [{ scaling: 2, multiplier: Stats.ATK }],
          element: Element.FIRE,
          property: TalentProperty.NORMAL,
          type: TalentType.TECH,
          break: 20,
          sum: true,
        },
      ]

      base.DMG_REDUCTION.push({
        name: 'Talent',
        source: 'Self',
        value:
          (form.complete_combustion ? 1 : 1 - (form.ff_talent - 20) / 80) * calcScaling(0.2, 0.02, talent, 'curved'),
      })
      if (form.ff_implant && !_.includes(weakness, Element.FIRE)) weakness.push(Element.FIRE)
      if (form.complete_combustion) {
        base.BA_ALT = true
        base.SKILL_ALT = true
        base[Stats.SPD].push({
          name: 'Ultimate',
          source: 'Self',
          value: calcScaling(30, 3, ult, 'curved'),
        })
        base.BREAK_EFF.push({
          name: 'Ultimate',
          source: 'Self',
          value: 0.5,
        })
        base.BREAK_VUL.push({
          name: 'Ultimate',
          source: 'Self',
          value: calcScaling(0.1, 0.01, ult, 'curved'),
        })
        base[Stats.E_RES].push({
          name: 'Talent',
          source: 'Self',
          value: calcScaling(0.1, 0.02, talent, 'curved'),
        })
        if (a.a2) {
          base[Stats.BE].push({
            name: 'Ascension 2 Passive',
            source: 'Self',
            value: 0.25,
          })
        }
        if (c >= 1)
          base.SKILL_DEF_PEN.push({
            name: 'Eidolon 1',
            source: 'Self',
            value: 0.15,
          })
        if (c >= 4)
          base[Stats.E_RES].push({
            name: 'Eidolon 4',
            source: 'Self',
            value: 0.5,
          })
        if (c >= 6) {
          base.FIRE_RES_PEN.push({
            name: 'Eidolon 6',
            source: 'Self',
            value: 0.2,
          })
          base.BREAK_EFF.push({
            name: 'Eidolon 6',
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
    ) => {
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
      _.last(team).CALLBACK.push(effect({ id: '1310:kit:combustion', label: "Firefly: Break from ATK", kind: 'threshold', weight: 99 }, function (b, d, w, all) {
        const x = all[index]
        if (a.a6) {
          const base = _.max([0, x.getAtk() - 1800]) / 10
          const multiplier = 0.008
          x[Stats.BE].push({
            name: 'Ascension 6 Passive',
            source: 'Self',
            value: base * multiplier,
            base: `(${_.floor(base * 10).toLocaleString()} ÷ 10)`,
            multiplier,
          })
        }
        const superBreak = x.getValue(Stats.BE) >= 3 ? 1.5 : x.getValue(Stats.BE) >= 1.5 ? 1 : 0
        if (superBreak && form.complete_combustion) {
          base.SUPER_BREAK = true
          base.SUPER_BREAK_MULT.push({
            name: 'Ascension 4 Passive',
            source: 'Self',
            value: superBreak,
          })
        }
        if (form.complete_combustion)
          x.SKILL_SCALING = [
            {
              name: 'Main Target',
              value: [
                {
                  scaling: calcScaling(1, 0.1, skill, 'curved') + _.min([x.getValue(Stats.BE), 3.6]) * 0.2,
                  multiplier: Stats.ATK,
                },
              ],
              element: Element.FIRE,
              property: TalentProperty.NORMAL,
              type: TalentType.SKILL,
              break: 30,
              sum: true,
              hitSplit: [0.15, 0.15, 0.15, 0.15, 0.4],
            },
            {
              name: 'Adjacent',
              value: [
                {
                  scaling: calcScaling(0.5, 0.05, skill, 'curved') + _.min([x.getValue(Stats.BE), 3.6]) * 0.1,
                  multiplier: Stats.ATK,
                },
              ],
              element: Element.FIRE,
              property: TalentProperty.NORMAL,
              type: TalentType.SKILL,
              break: 15,
              hitSplit: [0.15, 0.15, 0.15, 0.15, 0.4],
            },
            {
              name: 'Healing',
              value: [{ scaling: 0.25, multiplier: Stats.HP }],
              element: TalentProperty.HEAL,
              property: TalentProperty.HEAL,
              type: TalentType.NONE,
            },
          ]

        return b
      }))
      return base
    },
  }
}

export default Firefly
