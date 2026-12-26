import { effect } from '@src/domain/stats'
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
import { IContent, ITalent } from '@src/domain/conditional'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'

const Boothill = (c: number, a: { a2: boolean; a4: boolean; a6: boolean }, t: ITalentLevel, team: ITeamChar[]) => {
  const upgrade = {
    basic: c >= 3 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }
  const basic = t.basic + upgrade.basic
  const skill = t.skill + upgrade.skill
  const ult = t.ult + upgrade.ult
  const talent = t.talent + upgrade.talent

  const talents: ITalent = {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Skullcrush Spurs`,
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Boothill's ATK to a single target enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    normal_alt: {
      energy: 30,
      trace: 'Enhanced Basic ATK',
      title: `Fanning the Hammer`,
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Boothill's ATK to a single target enemy.
      <br />The Enhanced Basic Attack cannot recover Skill Points and can only target the enemy that is in the <b>Standoff</b>.
      <br /><b class="text-violet-400">Finality: Contra-Break</b>: Changes this ability's DMG to Boothill's {{0}}% <b class="text-hsr-physical">Physical</b> <b class="text-violet-400">Contra-Break DMG</b>.`,
      value: [{ base: 110, growth: 22, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
    },
    skill: {
      trace: 'Skill',
      title: `Sizzlin' Tango`,
      content: `Forces Boothill and a single target enemy into the <b>Standoff</b> state. Boothill's Basic ATK gets Enhanced, and he cannot use his Skill, lasting for <span class="text-desc">2</span> turn(s). This duration reduces by <span class="text-desc">1</span> at the start of Boothill's every turn.
      <br />The enemy target in the <b>Standoff</b> becomes Taunted. When this enemy target/Boothill gets attacked by the other party in the <b>Standoff</b>, the DMG they receive increases by {{0}}%/<span class="text-desc">15%</span>.
      <br />After this target is defeated or becomes Weakness Broken, Boothill gains <span class="text-desc">1</span> stack of <b>Pocket Trickshot</b>, then dispels the <b>Standoff</b>.
      <br />This Skill cannot regenerate Energy. After using this Skill, the current turn does not end.`,
      value: [{ base: 15, growth: 1.5, style: 'curved' }],
      level: skill,
      tag: AbilityTag.IMPAIR,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Dust Devil's Sunset Rodeo`,
      content: `Enters the <b class="text-red">Twilight Hunting Grounds</b> state, lasting for <span class="text-desc">2</span> turn(s). In the <b class="text-red">Twilight Hunting Grounds</b> state, Break DMG dealt by this unit increases by {{3}}%, and all enemies always have <b class="text-hsr-physical">Physical</b> Weakness.
      <br />Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Boothill's ATK to one designated enemy and delays the target's action by {{1}}%.
      <br /><b class="text-violet-400">Finality: Contra-Break</b>: Changes this ability's DMG to Boothill's {{2}}% <b class="text-hsr-physical">Physical</b> <b class="text-violet-400">Contra-Break DMG</b>.`,
      value: [
        { base: 240, growth: 16, style: 'curved' },
        { base: 30, growth: 1, style: 'curved' },
        { base: 120, growth: 8, style: 'curved' },
        { base: 12, growth: 0.8, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.ST,
    },
    talent: {
      trace: 'Talent',
      title: `Five Peas in a Pod`,
      content: `Every stack of <b>Pocket Trickshot</b> increases Enhanced Basic ATK's Toughness Reduction by <span class="text-desc">50%</span>, stacking up to <span class="text-desc">3</span> time(s). After winning the battle, Boothill can retain <b>Pocket Trickshot</b> for the next battle.
      <br />After an enemy target is defeated or their Weakness is broken, Boothill gains <span class="text-desc">1</span> stack of <b>Pocket Trickshot</b>. If already at max stacks, gains <span class="text-desc">1</span> stack of <b class="text-indigo-300">Trickshot Nailed</b> instead, and SPD increases by <span class="text-desc">15</span> until the start of the next turn (stackable).
      <br />While using Enhanced Basic ATK, if the target is Weakness Broken, deals Break DMG equal to {{0}}% of Boothill's <b class="text-hsr-physical">Physical Break DMG</b> to the target. Every stack of <b>Pocket Trickshot</b> or <b class="text-indigo-300">Trickshot Nailed</b> increases this DMG multiplier by {{1}}%. The max Toughness taken into account for this DMG cannot exceed <span class="text-desc">160</span>. After dealing DMG, the stacks of <b class="text-indigo-300">Trickshot Nailed</b> taken into account will be removed.
      <br /><b class="text-violet-400">Finality: Contra-Break</b>: The aforementioned extra effect of Enhanced Basic ATK can also be triggered even if the target is not Weakness Broken.`,
      value: [
        { base: 90, growth: 9, style: 'curved' },
        { base: 10, growth: 1, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    talent_alt: {
      trace: 'Talent - Finality',
      title: `Coda Amplification: Desperado's Blank Shot`,
      content: `During <b class="text-finality">Finality Chorus</b>, Boothill enters the <b class="text-violet-400">Finality: Contra-Break</b> state, and Break DMG dealt by this unit is upgraded to <b class="text-violet-400">Contra-Break DMG</b>.`,
      value: [],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: `3-9x Smile`,
      content: `After using the Technique, at the start of the next battle, immediately enters the Ultimate's <b class="text-red">Twilight Hunting Grounds</b> state, lasting for <span class="text-desc">2</span> turn(s).`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Ghost Load`,
      content: `Increase this unit's CRIT Rate/CRIT DMG by an amount equal to <span class="text-desc">10%</span>/<span class="text-desc">50%</span> of his Break Effect, up to a max increase of <span class="text-desc">30%</span>/<span class="text-desc">150%</span>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Above Snakes`,
      content: `Reduces the DMG this character receives from targets that are not in <b>Standoff</b> by <span class="text-desc">30%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Point Blank`,
      content: `When in <b>Standoff</b> and gaining <b>Pocket Trickshot</b>, regenerates <span class="text-desc">10</span> Energy. Can also trigger this effect when gaining <b>Pocket Trickshot</b> stacks that exceed the max limit.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Dusty Trail's Lone Star`,
      content: `When the battle starts, gains <span class="text-desc">3</span> stack of <b>Pocket Trickshot</b>. When Boothill deals DMG, ignores <span class="text-desc">20%</span> of the enemy target's DEF.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Milestonemonger`,
      content: `When in <b>Standoff</b> and gaining <b>Pocket Trickshot</b>, recovers <span class="text-desc">1</span> Skill Point(s) and Break Effect increases by <span class="text-desc">50%</span>, lasting for <span class="text-desc">2</span> turn(s). This effect cannot be triggered multiple times in a single turn, but is triggered when obtaining <b>Pocket Trickshot</b> stacks that exceed the max limit.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Marble Orchard's Guard`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Cold Cuts Chef`,
      content: `When the enemy target in the <b>Standoff</b> is attacked by Boothill, the DMG they receive additionally increases by <span class="text-desc">12%</span>. When Boothill is attacked by the enemy target in the <b>Standoff</b>, the effect of him receiving increased DMG is offset by <span class="text-desc">12%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Stump Speech`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Crowbar Hotel's Raccoon`,
      content: `When triggering the Talent's Break DMG, additionally deals Break DMG to the target equal to <span class="text-desc">40%</span> of the original DMG multiplier and additionally deals Break DMG to adjacent targets equal to <span class="text-desc">70%</span> of the original DMG multiplier.`,
    },
  }

  const content: IContent[] = [
    {
      type: 'number',
      id: 'trickshot',
      text: `Pocket Trickshot + Trickshot Nailed`,
      ...talents.talent,
      show: true,
      default: 3,
      min: 0,
      unique: true,
    },
    {
      type: 'toggle',
      id: 'boothill_implant',
      text: `Twilight Hunting Ground`,
      ...talents.ult,
      show: true,
      default: true,
      debuff: true,
      duration: 2,
    },
    {
      type: 'toggle',
      id: 'standoff',
      text: `Standoff`,
      ...talents.skill,
      show: true,
      default: true,
      unique: true,
      duration: 2,
    },
    {
      type: 'toggle',
      id: 'boothill_c2',
      text: `E2 Break Effect Bonus`,
      ...talents.c2,
      show: c >= 2,
      default: true,
      duration: 2,
    },
  ]

  const teammateContent: IContent[] = [findContentById(content, 'boothill_implant')]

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

      base.BASIC_SCALING = form.standoff
        ? globalMod.finality
          ? [
              {
                name: 'Single Target',
                value: [],
                multiplier: calcScaling(1.1, 0.22, basic, 'linear'),
                element: Element.PHYSICAL,
                property: TalentProperty.BREAK,
                type: TalentType.BA,
                break: (1 + form.trickshot * 0.5) * 20,
                sum: true,
                hitSplit: [1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6],
                contra: true,
              },
            ]
          : [
              {
                name: 'Single Target',
                value: [{ scaling: calcScaling(1.1, 0.22, basic, 'linear'), multiplier: Stats.ATK }],
                element: Element.PHYSICAL,
                property: TalentProperty.NORMAL,
                type: TalentType.BA,
                break: (1 + form.trickshot * 0.5) * 20,
                sum: true,
                hitSplit: [1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6, 1 / 6],
              },
            ]
        : [
            {
              name: 'Single Target',
              value: [{ scaling: calcScaling(0.5, 0.1, basic, 'linear'), multiplier: Stats.ATK }],
              element: Element.PHYSICAL,
              property: TalentProperty.NORMAL,
              type: TalentType.BA,
              break: 10,
              sum: true,
              hitSplit: [0.3, 0.7],
            },
          ]

      if (form.standoff && (globalMod.finality || broken)) {
        const breakScale =
          calcScaling(0.9, 0.09, talent, 'curved') + form.trickshot * calcScaling(0.1, 0.01, talent, 'curved')
        base.BASIC_SCALING.push({
          name: 'Final-Hit Break DMG',
          value: [],
          multiplier: breakScale * (c >= 6 ? 1.4 : 1),
          element: Element.PHYSICAL,
          property: TalentProperty.BREAK,
          type: TalentType.NONE,
          toughCap: 160,
          sum: true,
          hitSplit: [0.2, 0.2, 0.6],
        })
        if (c >= 6) {
          base.BASIC_SCALING.push({
            name: 'Adjacent Break DMG',
            value: [],
            multiplier: breakScale * 0.7,
            element: Element.PHYSICAL,
            property: TalentProperty.BREAK,
            type: TalentType.NONE,
            toughCap: 160,
            hitSplit: [0.2, 0.2, 0.6],
          })
        }
      }

      base.ULT_SCALING = globalMod.finality
        ? [
            {
              name: 'Single Target',
              value: [],
              multiplier: calcScaling(1.2, 0.08, ult, 'curved'),
              element: Element.PHYSICAL,
              property: TalentProperty.BREAK,
              type: TalentType.ULT,
              break: 30,
              sum: true,
              hitSplit: [0.2, 0.8],
              contra: true,
            },
          ]
        : [
            {
              name: 'Single Target',
              value: [{ scaling: calcScaling(2.4, 0.16, ult, 'curved'), multiplier: Stats.ATK }],
              element: Element.PHYSICAL,
              property: TalentProperty.NORMAL,
              type: TalentType.ULT,
              break: 30,
              sum: true,
              hitSplit: [0.2, 0.8],
            },
          ]

      if (globalMod.finality) {
        base.CONTRA_MODE = 'break'
        base.CONTRA_BREAK_OVERRIDE = true
      }

      if (form.trickshot > 3) {
        base[Stats.SPD].push({
          name: 'Trickshot Nailed',
          source: 'Self',
          value: 15 * form.trickshot,
        })
      }

      if (form.boothill_implant) {
        base.BREAK_DMG.push({
          name: 'Twilight Hunting Ground',
          source: 'Self',
          value: calcScaling(0.12, 0.008, ult, 'curved'),
        })
      }
      if (form.boothill_implant && !_.includes(weakness, Element.PHYSICAL)) {
        weakness.push(Element.PHYSICAL)
      }
      if (form.standoff) {
        base.BA_ALT = true
        base.VULNERABILITY.push({
          name: 'Standoff',
          source: 'Self',
          value: calcScaling(0.15, 0.015, skill, 'curved') + (c >= 4 ? 0.12 : 0),
        })
        addDebuff(debuffs, DebuffTypes.CONTROL)
      }
      if (c >= 1)
        base.DEF_PEN.push({
          name: 'Eidolon 1',
          source: 'Self',
          value: 0.2,
        })
      if (form.boothill_c2)
        base[Stats.BE].push({
          name: 'Eidolon 2',
          source: 'Self',
          value: 0.5,
        })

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
      if (form.standoff) {
        base.ADD_DEBUFF.push({
          name: 'Standoff',
          source: 'Boothill',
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
      if (a.a2)
        base.CALLBACK.push(effect({ id: '1315:kit:a2', label: "Boothill: CRIT from Break Effect", kind: 'threshold' }, (x) => {
          x[Stats.CRIT_RATE].push({
            name: 'Ascension 2 Passive',
            source: 'Self',
            value: _.min([0.1 * x.getValue(Stats.BE), 0.3]),
          })
          x[Stats.CRIT_DMG].push({
            name: 'Ascension 2 Passive',
            source: 'Self',
            value: _.min([0.5 * x.getValue(Stats.BE), 1.5]),
          })

          return x
        }))
      return base
    },
  }
}

export default Boothill
