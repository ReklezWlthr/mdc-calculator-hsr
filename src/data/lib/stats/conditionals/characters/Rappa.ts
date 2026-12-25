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

const Rappa = (c: number, a: { a2: boolean; a4: boolean; a6: boolean }, t: ITalentLevel, team: ITeamChar[]) => {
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

  const index = _.findIndex(team, (item) => item?.cId === '1317')

  const talents: ITalent = {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Ninjutsu: Rise Above Tumbles`,
      content: `Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Rappa's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    normal_alt: {
      energy: 20,
      trace: 'Enhanced Basic ATK',
      title: `Ningu: Demonbane Petalblade`,
      content: `Launches <b>Ningu: Demonbane Petalblade</b>. The first <span class="text-desc">2</span> hits deal <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Rappa's ATK to one designated enemy and <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{1}}% of Rappa's ATK to adjacent targets, and the <span class="text-desc">3rd</span> hit deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{2}}% of Rappa's ATK to all enemies.
      <br />Enhanced Basic ATK will not recover Skill Points. Attacking enemies that don't have <b class="text-hsr-imaginary">Imaginary</b> Weakness can still reduce Toughness, whose effect is equal to <span class="text-desc">50%</span> of the original Toughness Reduction. When Breaking Weakness, triggers the <b class="text-hsr-imaginary">Imaginary</b> Weakness Break effect.
      <br /><b class="text-violet-400">Finality: Contra-Break</b>: This ability's CRIT DMG increases by {{3}}%. The first <span class="text-desc">2</span> hits deal Rappa's {{4}}% <b class="text-hsr-imaginary">Imaginary</b> <b class="text-violet-400">Contra-Break DMG</b> to one designated enemy instead, and deal Rappa's {{5}}% <b class="text-hsr-imaginary">Imaginary</b> <b class="text-violet-400">Contra-Break DMG</b> to adjacent targets. The <span class="text-desc">3rd</span> hit deals Rappa's {{4}}% <b class="text-hsr-imaginary">Imaginary</b> <b class="text-violet-400">Contra-Break DMG</b> to all enemies instead.`,
      value: [
        { base: 60, growth: 8, style: 'linear' },
        { base: 30, growth: 4, style: 'linear' },
        { base: 60, growth: 8, style: 'linear' },
        { base: 30, growth: 6, style: 'linear' },
        { base: 150, growth: 10, style: 'linear' },
        { base: 120, growth: 8, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.BLAST,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Ninja Strike: Rooted Resolute`,
      content: `Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Rappa's ATK to all enemies.`,
      value: [{ base: 60, growth: 6, style: 'curved' }],
      level: skill,
      tag: AbilityTag.AOE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Nindō Supreme: Lovedeep`,
      content: `Enters the <b>Sealform</b> state. Immediately gains <span class="text-desc">1</span> extra turn, obtains <span class="text-desc">3</span> points of <b class="text-hsr-imaginary">Chroma Ink</b>, and increases Weakness Break Efficiency by <span class="text-desc">50%</span> and Break Effect by {{0}}%.
      <br />While in the <b>Sealform</b> state, Basic ATK is enhanced, and Skill and Ultimate cannot be used. After using Enhanced Basic ATK, consumes <span class="text-desc">1</span> point of <b class="text-hsr-imaginary">Chroma Ink</b>. When <b class="text-hsr-imaginary">Chroma Ink</b> is depleted, exits the <b>Sealform</b> state.`,
      value: [{ base: 10, growth: 2, style: 'curved' }],
      level: ult,
      tag: AbilityTag.ENHANCE,
    },
    talent: {
      trace: 'Talent',
      title: `Ninja Tech: Endurance Gauge`,
      content: `Each time an enemy target is Weakness Broken, Rappa gains <span class="text-desc">1</span> <b>Charge</b>, up to a max of <span class="text-desc">20</span> <b>Charge</b>. When Rappa next uses the third hit of <b>Ningu: Demonbane Petalblade</b>, additionally deals Break DMG equal to {{0}}% of her <b class="text-hsr-imaginary">Imaginary Break DMG</b> to all enemies. This DMG can ignore Weakness Type to reduce Toughness by <span class="text-desc">2</span>, and consumes all <b>Charge</b>. Each <b>Charge</b> increases this instance of Break DMG multiplier by {{0}}% and increases the Toughness Reduction that ignores Weakness Type by <span class="text-desc">1</span>. When Breaking Weakness, triggers the <b class="text-hsr-imaginary">Imaginary</b> Weakness Break effect.
      <br />For every <span class="text-desc">1</span> <b>Charge</b> Rappa gains, her Break Effect increases by {{1}}% and she gains a {{2}}% <b class="text-violet-400">Contra-Break DMG</b> Boost, stacking up to <span class="text-desc">15</span> times. <b>Charge</b> gained when it is maxed can still be stacked.
      <br /><b class="text-violet-400">Finality: Contra-Break</b>: When using the first hit of the Enhanced Basic ATK <b>Ningu: Demonbane Petalblade</b>, immediately gains <span class="text-desc">3</span> <b>Charge</b>`,
      value: [
        { base: 50, growth: 5, style: 'curved' },
        { base: 2, growth: 0.2, style: 'curved' },
        { base: 1, growth: 0.1, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.BLAST,
    },
    talent_alt: {
      trace: 'Talent - Finality',
      title: `Coda Amplification: Ninjutsu Seal`,
      content: `During <b class="text-finality">Finality Chorus</b>, Rappa enters the <b class="text-violet-400">Finality: Contra-Break</b> state, and Break DMG dealt by this unit is upgraded to <b class="text-violet-400">Contra-Break DMG</b>.`,
      value: [],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: `Ninja Dash: By Leaps and Bounds`,
      content: `After using Technique, enters the Graffiti state for <span class="text-desc">20</span> seconds. While in the Graffiti state, move forward rapidly for a set distance and attack any enemies touched. During the rapid movement, can block all enemies' attacks. Using an attack in the "Graffiti" state can end the state's duration early. After entering combat via attacking enemies, deals <span class="text-desc">30</span> Toughness Reduction regardless of Weakness Type and Break DMG equal to <span class="text-desc">200%</span> of Rappa's <b class="text-hsr-imaginary">Imaginary Break DMG</b> to each enemy target, and deals Break DMG equal to <span class="text-desc">180%</span> of Rappa's <b class="text-hsr-imaginary">Imaginary Break DMG</b> to adjacent targets. At the same time, this unit regenerates <span class="text-desc">10</span> Energy.`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Ninjutsu Inscription: Sky High`,
      content: `When the Weakness of an Elite enemy target or higher is broken, Rappa additionally gains <span class="text-desc">1</span> <b>Charge</b> and regenerates <span class="text-desc">10</span> Energy.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Ninjutsu Inscription: Sea Echo`,
      content: `While in the <b>Sealform</b> state, Rappa's CRIT Rate increases by <span class="text-desc">50%</span> and CRIT DMG increases by <span class="text-desc">60%</span>. After using Enhanced Basic ATK to deal DMG to a Weakness Broken enemy target, converts the Toughness Reduction from this instance of DMG to <span class="text-desc">1</span> instance of <span class="text-desc">60%</span> Super Break DMG.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Ninjutsu Inscription: Withered Leaf`,
      content: `When an enemy target's Weakness is broken or Contra-Toughness triggers <b class="text-violet-400">Contra-Break</b>, the Break DMG they receive increases by <span class="text-desc">10%</span>, lasting for <span class="text-desc">2</span> turn(s).`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Returned Is the Revenant With No Ferry Toll`,
      content: `During the <b>Sealform</b> state entered by using Ultimate, DMG dealt by Rappa ignores <span class="text-desc">20%</span> of the targets' DEF. After exiting the <b>Sealform</b> state, regenerates <span class="text-desc">20</span> Energy.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Free Is the Mind Enlightened by Haikus`,
      content: `The Enhanced Basic ATK's first <span class="text-desc">2</span> hits have their Toughness Reduction against the one designated enemy increased by <span class="text-desc">50%</span>. When Rappa enters <b class="text-violet-400">Finality: Contra-Break</b> state, immediately gains <span class="text-desc">5</span> <b>Charge</b>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Many Are the Shrines That Repel No Hell`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Lost Is the Nindō Devoured by Time`,
      content: `While in the <b>Sealform</b> state, all allies' SPD increases by <span class="text-desc">12%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Steady Is the Ranger With Unerring Arrows`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Righteous Is the Wrath That Spares No Evil`,
      content: `When battle starts, Rappa gains <span class="text-desc">5</span> point(s) of her Talent's <b>Charge</b>, whose upper limit is <span class="text-desc">5</span> point(s). After launching the third hit of <b>Ningu: Demonbane Petalblade</b>, gains <span class="text-desc">5</span> <b>Charge</b>.`,
    },
  }

  const content: IContent[] = [
    {
      type: 'toggle',
      id: 'sealform',
      text: `Sealform`,
      ...talents.ult,
      show: true,
      default: true,
      sync: true,
    },
    {
      type: 'number',
      id: 'rappa_charge',
      text: `Charge`,
      ...talents.talent,
      show: true,
      default: 15,
      max: c >= 6 ? 25 : 20,
      min: 0,
    },
    {
      type: 'number',
      id: 'rappa_talent',
      text: `Talent Charge Gained`,
      ...talents.talent,
      show: true,
      default: 15,
      max: 15,
      min: 0,
    },
    {
      type: 'toggle',
      id: 'rappa_a6',
      text: `A6 Break Vulnerability`,
      ...talents.a6,
      show: a.a6,
      default: true,
      debuff: true,
    },
  ]

  const teammateContent: IContent[] = []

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

      if (form.sealform) base.BA_ALT = true

      base.BASIC_SCALING = form.sealform
        ? globalMod.finality
          ? [
              {
                name: 'Max Single Target DMG',
                value: [],
                multiplier: calcScaling(1.5, 0.1, basic, 'linear') * 3,
                element: Element.IMAGINARY,
                property: TalentProperty.BREAK,
                type: TalentType.BA,
                break: 25 + (c >= 2 ? 10 : 0),
                sum: true,
                weaknessBypass: 0.5,
                cd: 0.36,
                contra: true,
              },
              {
                name: 'Blast Main Target',
                value: [],
                multiplier: calcScaling(1.5, 0.1, basic, 'linear'),
                element: Element.IMAGINARY,
                property: TalentProperty.BREAK,
                type: TalentType.BA,
                break: 10 + (c >= 2 ? 5 : 0),
                weaknessBypass: 0.5,
                cd: 0.36,
                contra: true,
              },
              {
                name: 'Blast Adjacent',
                value: [],
                multiplier: calcScaling(1.2, 0.08, basic, 'linear'),
                element: Element.IMAGINARY,
                property: TalentProperty.BREAK,
                type: TalentType.BA,
                break: 5,
                weaknessBypass: 0.5,
                cd: 0.36,
                contra: true,
              },
              {
                name: 'Final AoE',
                value: [],
                multiplier: calcScaling(1.5, 0.1, basic, 'linear'),
                element: Element.IMAGINARY,
                property: TalentProperty.BREAK,
                type: TalentType.BA,
                break: 5,
                weaknessBypass: 0.5,
                cd: 0.36,
                contra: true,
              },
            ]
          : [
              {
                name: 'Max Single Target DMG',
                value: [{ scaling: calcScaling(0.6, 0.08, basic, 'linear'), hits: 3, multiplier: Stats.ATK }],
                element: Element.IMAGINARY,
                property: TalentProperty.NORMAL,
                type: TalentType.BA,
                break: 25 + (c >= 2 ? 10 : 0),
                sum: true,
                weaknessBypass: 0.5,
              },
              {
                name: 'Blast Main Target',
                value: [{ scaling: calcScaling(0.6, 0.08, basic, 'linear'), multiplier: Stats.ATK }],
                element: Element.IMAGINARY,
                property: TalentProperty.NORMAL,
                type: TalentType.BA,
                break: 10 + (c >= 2 ? 5 : 0),
                weaknessBypass: 0.5,
              },
              {
                name: 'Blast Adjacent',
                value: [{ scaling: calcScaling(0.3, 0.04, basic, 'linear'), multiplier: Stats.ATK }],
                element: Element.IMAGINARY,
                property: TalentProperty.NORMAL,
                type: TalentType.BA,
                break: 5,
                weaknessBypass: 0.5,
              },
              {
                name: 'Final AoE',
                value: [{ scaling: calcScaling(0.6, 0.08, basic, 'linear'), multiplier: Stats.ATK }],
                element: Element.IMAGINARY,
                property: TalentProperty.NORMAL,
                type: TalentType.BA,
                break: 5,
                weaknessBypass: 0.5,
              },
            ]
        : [
            {
              name: 'Single Target',
              value: [{ scaling: calcScaling(0.5, 0.1, basic, 'linear'), multiplier: Stats.ATK }],
              element: Element.IMAGINARY,
              property: TalentProperty.NORMAL,
              type: TalentType.BA,
              break: 10,
              hitSplit: [0.5, 0.5],
              sum: true,
            },
          ]

      if (form.sealform) {
        base.BASIC_SCALING.push({
          name: 'Talent Break DMG',
          value: [],
          multiplier:
            calcScaling(0.5, 0.05, talent, 'curved') + form.rappa_charge * calcScaling(0.5, 0.05, talent, 'curved'),
          element: Element.IMAGINARY,
          property: TalentProperty.BREAK,
          type: TalentType.TALENT,
          break: 2 + form.rappa_charge,
          sum: true,
          weaknessBypass: 1,
        })
      }

      base.SKILL_SCALING = [
        {
          name: 'AoE',
          value: [{ scaling: calcScaling(0.6, 0.06, skill, 'curved'), multiplier: Stats.ATK }],
          element: Element.IMAGINARY,
          property: TalentProperty.NORMAL,
          type: TalentType.SKILL,
          break: 10,
          hitSplit: [0.5, 0.5],
          sum: true,
        },
      ]
      base.TECHNIQUE_SCALING = [
        {
          name: 'Max Single Target DMG',
          value: [],
          multiplier: 5.6,
          element: Element.IMAGINARY,
          property: TalentProperty.BREAK,
          type: TalentType.TECH,
          sum: true,
        },
        {
          name: 'Main Target',
          value: [],
          multiplier: 2,
          element: Element.IMAGINARY,
          property: TalentProperty.BREAK,
          type: TalentType.TECH,
        },
        {
          name: 'Adjacent',
          value: [],
          multiplier: 1.8,
          element: Element.IMAGINARY,
          property: TalentProperty.BREAK,
          type: TalentType.TECH,
        },
      ]

      if (globalMod.finality) {
        base.CONTRA_MODE = 'break'
        base.CONTRA_BREAK_OVERRIDE = true
      }

      if (form.rappa_talent) {
        base[Stats.BE].push({
          name: 'Talent',
          source: 'Self',
          value: calcScaling(0.02, 0.002, talent, 'curved') * form.rappa_talent,
        })
        base.CONTRA_BREAK_BOOST.push({
          name: 'Talent',
          source: 'Self',
          value: calcScaling(0.01, 0.001, talent, 'curved') * form.rappa_talent,
        })
      }

      if (form.sealform) {
        base[Stats.BE].push({
          name: 'Ultimate',
          source: 'Self',
          value: calcScaling(0.1, 0.02, ult, 'curved'),
        })
        base.BREAK_EFF.push({
          name: 'Ultimate',
          source: 'Self',
          value: 0.5,
        })
        if (a.a4) {
          base[Stats.CRIT_RATE].push({
            name: 'Ascension 4 Passive',
            source: 'Self',
            value: 0.5,
          })
          base[Stats.CRIT_DMG].push({
            name: 'Ascension 4 Passive',
            source: 'Self',
            value: 0.6,
          })
        }
        if (c >= 4) {
          base[Stats.P_SPD].push({
            name: 'Eidolon 4',
            source: 'Self',
            value: 0.12,
          })
        }
      }
      if (a.a4 && form.sealform) {
        base.SUPER_BREAK = true
        base.BASIC_SUPER_BREAK.push({
          name: 'Ascension 6 Passive',
          source: 'Self',
          value: 0.6,
        })
      }
      if (c >= 1) {
        base.DEF_PEN.push({
          name: 'Eidolon 1',
          source: 'Self',
          value: 0.2,
        })
      }

      if (form.rappa_a6) {
        base.BREAK_VUL.push({
          name: 'Ascension 6 Passive',
          source: 'Self',
          value: 0.1,
        })
        addDebuff(debuffs, DebuffTypes.OTHER)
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
      if (form.sealform && c >= 4) {
        base[Stats.P_SPD].push({
          name: 'Eidolon 4',
          source: 'Rappa',
          value: 0.12,
        })
      }

      if (form.rappa_a6) {
        base.BREAK_VUL.push({
          name: 'Ascension 6 Passive',
          source: 'Rappa',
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
    ) => {
      return base
    },
  }
}

export default Rappa
