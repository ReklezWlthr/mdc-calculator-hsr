import { addDebuff, findCharacter, findContentById } from '@src/core/utils/finder'
import _ from 'lodash'
import { baseStatsObject, StatsObject } from '../../baseConstant'
import {
  AbilityTag,
  Element,
  GlobalModifiers,
  ITalentLevel,
  ITeamChar,
  Stats,
  TalentProperty,
  TalentType,
} from '@src/domain/constant'

import { toPercentage } from '@src/core/utils/data_format'
import { IContent, IScaling, ITalent } from '@src/domain/conditional'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { PathType } from '../../../../../domain/constant'
import { CallbackType } from '@src/domain/stats'

const Ellen = (c: number, a: { a2: boolean; a4: boolean; a6: boolean }, t: ITalentLevel, team: ITeamChar[]) => {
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

  const talents: ITalent = {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Saw Teeth Trimming',
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Ellen's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
      image: 'SkillIcon_1514_Normal.png',
    },
    normal_alt: {
      energy: 20,
      trace: 'Enhanced Basic ATK',
      title: 'Ice Sea Diving',
      content: `Consumes all <b class="text-indigo-300">Shark's Gotta Bite</b>, inflicts the <b class="text-red">Bite Mark</b> state on the primary target, and deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Ellen's ATK to it. And deals <b class="text-hsr-ice">Ice DMG</b> equal to {{1}}% of Ellen's ATK to adjacent targets.
      <br />Activation Condition: <b>Ice Sea Diving</b> activates when <b class="text-indigo-300">Shark's Gotta Bite</b> is <span class="text-desc">3</span> or higher. If the consumed amount of <b class="text-indigo-300">Shark's Gotta Bite</b> exceeds <span class="text-desc">3</span>, for every <span class="text-desc">1</span> extra point consumed beyond <span class="text-desc">3</span>, deals <span class="text-desc">1</span> instance of <b class="text-hsr-ice">Ice DMG</b> equal to {{2}}% of Ellen's ATK to one random enemy, prioritizing the primary target of the current <b>Ice Sea Diving</b> and its adjacent targets.
      <br />This attack does not recover Skill Points.`,
      value: [
        { base: 200, growth: 40, style: 'linear' },
        { base: 120, growth: 24, style: 'linear' },
        { base: 100, growth: 20, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.BLAST,
      image: 'SkillIcon_1514_Normal.png',
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Blizzard du Jour`,
      content: `Gains <span class="text-desc">1</span> <b class="text-indigo-300">Shark's Gotta Bite</b>. Inflicts the <b class="text-red">Bite Mark</b> state on one designated enemy, increasing the Basic ATK DMG taken by {{0}}%. Then, deals <b class="text-hsr-ice">Ice DMG</b> equal to {{1}}% of Ellen's ATK to that target, while simultaneously dealing <b class="text-hsr-ice">Ice DMG</b> equal to {{2}}% of Ellen's ATK to adjacent targets. At the start of an ally target's turn or when they take action, if there are no enemy targets in the <b class="text-red">Bite Mark</b> state, Ellen causes the enemy target with the highest current HP to become afflicted with <b class="text-red">Bite Mark</b>.`,
      value: [
        { base: 10, growth: 1, style: 'curved' },
        { base: 200, growth: 20, style: 'curved' },
        { base: 120, growth: 12, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.BLAST,
      sp: -1,
      image: 'SkillIcon_1514_BP.png',
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Welcome to the Ice Age',
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Ellen's ATK to all enemies, and additionally deals <b class="text-hsr-ice">Ice DMG</b> equal to {{1}}% of Ellen's ATK to enemy targets in the <b class="text-red">Bite Mark</b> state.`,
      value: [
        { base: 200, growth: 20, style: 'curved' },
        { base: 120, growth: 12, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
      image: 'SkillIcon_1514_Ultra.png',
    },
    talent: {
      trace: 'Talent',
      title: `Better Call Bangboo`,
      content: `When combat starts, summons <b>Sharkboo</b> with an initial SPD of <span class="text-desc">200</span>. When <b>Sharkboo</b> takes action, they launch <u>Follow-Up ATK</u>, dealing <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Ellen's ATK to one enemy. <b>Sharkboo</b> will prioritize attacking targets in the <b class="text-red">Bite Mark</b> state.
      <br />Ellen's <b class="text-indigo-300">Shark's Gotta Bite</b> limit is capped at <span class="text-desc">6</span>. When an ally character uses a Basic ATK, Skill, or Ultimate to attack, Ellen gains <span class="text-desc">1</span> <b class="text-indigo-300">Shark's Gotta Bite</b>.
      <br /><b>Ice Sea Diving</b> cannot trigger this effect of <b>Better Call Bangboo</b> to gain <b class="text-indigo-300">Shark's Gotta Bite</b>.
      <br />
      <br /><b>Zoned In on Zero</b>
      <br />When Astra Yao is in the team:
      <br />After Ellen uses Ultimate, dispels Crowd Control debuffs on Astra Yao, then triggers <b>Zoned In on Zero</b> and she automatically uses <span class="text-desc">1</span> instance of <b>Ice Sea Diving</b>. After that, immediately triggers Astra Yao's <b>Minuet Pianissimo</b> and grants Astra Yao <span class="text-desc">1</span> extra turn in which she can insert the use of Ultimate.
      <br />After Astra Yao uses Ultimate, dispels Crowd Control debuffs on Ellen, then triggers <b>Zoned In on Zero</b> and automatically uses <span class="text-desc">1</span> instance of <b>Cadenza Cascade</b>. After that, immediately triggers Ellen's <b>Saw Teeth Trimming</b>. This instance of <b>Saw Teeth Trimming</b> additionally grants Ellen <span class="text-desc">1</span> <b class="text-indigo-300">Shark's Gotta Bite</b>. After this attack ends, triggers Ellen's <b>Ice Sea Diving</b> <span class="text-desc">1</span> more time.
      <br />When attacks triggered by <b>Zoned In on Zero</b> select a primary target, they prioritize enemy targets afflicted with the <b class="text-red">Bite Mark</b> state.
      <br /><b>Ice Sea Diving</b> triggered by <b>Zoned In on Zero</b> does not consume <b class="text-indigo-300">Shark's Gotta Bite</b> and additionally deals <b class="text-hsr-ice">Ice DMG</b> equal to {{1}}% of Ellen's ATK to one random enemy, prioritizing the primary target of the current <b>Ice Sea Diving</b> and its adjacent targets, bouncing <span class="text-desc">3</span> time(s) in total.`,
      value: [
        { base: 300, growth: 30, style: 'curved' },
        { base: 100, growth: 10, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ST,
      image: 'SkillIcon_1514_Passive.png',
    },
    technique: {
      trace: 'Technique',
      title: `Roaming Hunt`,
      content: `After using Technique, enters the <b>Roaming</b> state, lasting for <span class="text-desc">20</span> seconds. While in the <b>Roaming</b> state, this unit moves forward rapidly, and can block all enemy attacks during the fast movement. While in the <b>Roaming</b> state, using an attack or stopping movement can end the <b>Roaming</b> state ends it prematurely. After actively attacking an enemy to enter combat, this unit gains <span class="text-desc">3</span> <b class="text-indigo-300">Shark's Gotta Bite</b>, regenerates <span class="text-desc">10</span> Energy, and deals <b class="text-hsr-ice">Ice DMG</b> equal to <span class="text-desc">50%</span> of Ellen's ATK to all enemies.`,
      tag: AbilityTag.ENHANCE,
      image: 'SkillIcon_1514_Maze.png',
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Dining Etiquette`,
      content: `After <b>Sharkboo</b> attacks a target, Ellen gains <span class="text-desc">1</span> <b class="text-indigo-300">Shark's Gotta Bite</b>. This effect can trigger at most once per <b>Sharkboo</b> action.`,
      image: 'SkillIcon_1514_SkillTree3.png',
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Diving Status`,
      content: `When combat starts, Ellen gains <span class="text-desc">3</span> <b class="text-indigo-300">Shark's Gotta Bite</b>. After <b class="text-indigo-300">Shark's Gotta Bite</b> reaches its upper limit, for every <span class="text-desc">1</span> extra point of <b class="text-indigo-300">Shark's Gotta Bite</b> Ellen gains, her action advances by <span class="text-desc">10%</span>. This effect can trigger <span class="text-desc">2</span> time(s) per Ellen's turn, and this trigger count resets when Ellen's turn ends.`,
      image: 'SkillIcon_1514_SkillTree2.png',
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Roaming Mode`,
      content: `For every ally target (excluding Ellen) that provides Ellen with at least <span class="text-desc">1</span> active buff, Ellen's CRIT DMG increases by <span class="text-desc">64%</span>. Up to a max of <span class="text-desc">2</span> ally targets can be taken into account for this effect. When <span class="text-desc">2</span> ally targets are taken into account, DMG dealt by Ellen additionally increases by <span class="text-desc">48%</span>.`,
      image: 'SkillIcon_1514_SkillTree1.png',
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Moods Packed and Ready`,
      content: `When Ellen's turn starts, gains <span class="text-desc">4</span> <b class="text-indigo-300">Shark's Gotta Bite</b>. When Ellen uses <b>Ice Sea Diving</b>, the <b class="text-hsr-ice">Ice RES PEN</b> of all DMG dealt by this use of <b>Ice Sea Diving</b> increases by <span class="text-desc">20%</span>. If this use of <b>Ice Sea Diving</b> consumes <span class="text-desc">6</span> <b class="text-indigo-300">Shark's Gotta Bite</b>, Ellen's action advances by <span class="text-desc">25%</span> after this attack ends.`,
      image: 'SkillIcon_1514_Rank1.png',
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Pinch a Smile at the Mirror`,
      content: `After Ellen uses <b>Ice Sea Diving</b>, <b>Sharkboo</b> immediately uses <span class="text-desc">1</span> instance of <u>Follow-Up ATK</u>. Every time <b>Sharkboo</b> attacks, Ellen additionally gains <span class="text-desc">1</span> <b class="text-indigo-300">Shark's Gotta Bite</b>, and increases the CRIT DMG of all DMG dealt by her next <b>Ice Sea Diving</b> by <span class="text-desc">40%</span>. This effect does not stack.`,
      image: 'SkillIcon_1514_Rank2.png',
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'The Morning Melts Sweet',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_1514_BP.png',
    },
    c4: {
      trace: 'Eidolon 4',
      title: `A Heart Served All the Same`,
      content: `When Ellen uses <b>Ice Sea Diving</b>, all DMG dealt by this use of <b>Ice Sea Diving</b> ignores <span class="text-desc">24%</span> of the target's DEF.`,
      image: 'SkillIcon_1514_Rank4.png',
    },
    c5: {
      trace: 'Eidolon 5',
      title: `The Ocean Swims Her Home`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
      image: 'SkillIcon_1514_Ultra.png',
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Fed, Rested, and Left Alone',
      content: `When Ellen uses <b>Ice Sea Diving</b>, the <b class="text-hsr-ice">Ice RES PEN</b> of all DMG dealt by this use of <b>Ice Sea Diving</b> increases by <span class="text-desc">20%</span>. After Ellen uses her Ultimate, she gains <span class="text-desc">1</span> stack(s) of <b class="text-desc">Revelry Instant</b>. The number of <b class="text-desc">Revelry Instant</b> stacks is capped at <span class="text-desc">2</span>. While holding <b class="text-desc">Revelry Instant</b>, after Ellen's turn or <b>Zoned In on Zero</b> ends, immediately consumes <span class="text-desc">1</span> stack of <b class="text-desc">Revelry Instant</b>, grants Ellen <span class="text-desc">1</span> extra turn in which she can insert the use of Ultimate, and gains <span class="text-desc">6</span> <b class="text-indigo-300">Shark's Gotta Bite</b>.`,
      image: 'SkillIcon_1514_Rank6.png',
    },
  }

  const content: IContent[] = [
    {
      type: 'number',
      id: 'shark_gotta_bite',
      text: `Shark's Gotta Bite`,
      ...talents.normal_alt,
      show: true,
      default: 3,
      min: 0,
      max: 6,
      sync: true,
    },
    {
      type: 'toggle',
      id: 'bite_mark',
      text: `Bite Mark`,
      ...talents.skill,
      show: true,
      default: true,
    },
    {
      type: 'number',
      id: 'ellen_a2',
      text: `A2 Buffing Ally Count`,
      ...talents.a2,
      show: a.a2,
      default: 2,
      min: 0,
      max: 2,
    },
    {
      type: 'toggle',
      id: 'ellen_e2',
      text: `E2 Enhanced BA CRIT DMG`,
      ...talents.c2,
      show: c >= 2,
      default: true,
    },
  ]

  const teammateContent: IContent[] = [findContentById(content, 'bite_mark')]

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

      base.BA_ALT = form.shark_gotta_bite >= 3
      base.SUMMON = true

      base.BASIC_SCALING = base.BA_ALT
        ? [
            {
              name: 'Main',
              value: [{ scaling: calcScaling(2, 0.4, basic, 'linear'), multiplier: Stats.ATK }],
              element: Element.ICE,
              property: TalentProperty.NORMAL,
              type: TalentType.BA,
              break: 20,
              sum: true,
              res_pen: c >= 6 ? 0.4 : c >= 1 ? 0.2 : 0,
            },
            {
              name: 'Adjacent',
              value: [{ scaling: calcScaling(1.2, 0.24, basic, 'linear'), multiplier: Stats.ATK }],
              element: Element.ICE,
              property: TalentProperty.NORMAL,
              type: TalentType.BA,
              break: 10,
              sum: false,
              res_pen: c >= 6 ? 0.4 : c >= 1 ? 0.2 : 0,
            },
            {
              name: 'Total Bounce DMG (Free)',
              value: [
                {
                  scaling: calcScaling(1, 0.1, talent, 'curved'),
                  multiplier: Stats.ATK,
                  hits: 3,
                },
              ],
              element: Element.ICE,
              property: TalentProperty.NORMAL,
              type: TalentType.BA,
              sum: false,
              res_pen: c >= 6 ? 0.4 : c >= 1 ? 0.2 : 0,
            },
          ]
        : [
            {
              name: 'Single Target',
              value: [{ scaling: calcScaling(0.5, 0.1, basic, 'linear'), multiplier: Stats.ATK }],
              element: Element.ICE,
              property: TalentProperty.NORMAL,
              type: TalentType.BA,
              break: 10,
              sum: true,
            },
          ]
      if (form.shark_gotta_bite > 3) {
        base.BASIC_SCALING.push({
          name: 'Total Bounce DMG (Stack)',
          value: [
            {
              scaling: calcScaling(1, 0.2, basic, 'linear'),
              multiplier: Stats.ATK,
              hits: form.shark_gotta_bite - 3,
            },
          ],
          element: Element.ICE,
          property: TalentProperty.NORMAL,
          type: TalentType.BA,
          sum: true,
          res_pen: c >= 6 ? 0.4 : c >= 1 ? 0.2 : 0,
        })
      }
      base.SKILL_SCALING = [
        {
          name: 'Main',
          value: [{ scaling: calcScaling(2, 0.2, skill, 'curved'), multiplier: Stats.ATK }],
          element: Element.ICE,
          property: TalentProperty.NORMAL,
          type: TalentType.SKILL,
          break: 20,
          sum: true,
        },
        {
          name: 'Adjacent',
          value: [{ scaling: calcScaling(1.2, 0.12, skill, 'curved'), multiplier: Stats.ATK }],
          element: Element.ICE,
          property: TalentProperty.NORMAL,
          type: TalentType.SKILL,
          break: 10,
        },
      ]
      base.ULT_SCALING = [
        {
          name: 'AoE',
          value: [{ scaling: calcScaling(2, 0.2, ult, 'curved'), multiplier: Stats.ATK }],
          element: Element.ICE,
          property: TalentProperty.NORMAL,
          type: TalentType.ULT,
          break: 20,
          sum: true,
        },
      ]
      base.TALENT_SCALING = [
        {
          name: 'Sharkboo FUA DMG',
          value: [{ scaling: calcScaling(3, 0.3, talent, 'curved'), multiplier: Stats.ATK }],
          element: Element.ICE,
          property: TalentProperty.FUA,
          type: TalentType.TALENT,
          sum: true,
        },
      ]
      base.TECHNIQUE_SCALING = [
        {
          name: 'AoE',
          value: [{ scaling: 0.5, multiplier: Stats.ATK }],
          element: Element.ICE,
          property: TalentProperty.NORMAL,
          type: TalentType.TECH,
          sum: true,
        },
      ]

      if (form.bite_mark) {
        base.BASIC_VUL.push({
          name: `Bite Mark`,
          source: 'Self',
          value: calcScaling(0.1, 0.01, skill, 'curved'),
        })
        addDebuff(debuffs, DebuffTypes.OTHER)
        base.ULT_SCALING.push({
          name: 'Bite Mark Added DMG',
          value: [{ scaling: calcScaling(1.2, 0.12, ult, 'curved'), multiplier: Stats.ATK }],
          element: Element.ICE,
          property: TalentProperty.NORMAL,
          type: TalentType.ULT,
          sum: true,
        })
      }
      if (form.ellen_a2) {
        base[Stats.CRIT_DMG].push({
          name: `Ascension 2 Passive`,
          source: 'Self',
          value: 0.64 * form.ellen_a2,
        })
      }
      if (form.ellen_a2 === 2) {
        base[Stats.ALL_DMG].push({
          name: `Ascension 2 Passive`,
          source: 'Self',
          value: 0.48,
        })
      }
      if (form.shark_gotta_bite >= 6 && c >= 4) {
        base.BASIC_DEF_PEN.push({
          name: `Eidolon 4`,
          source: 'Self',
          value: 0.24,
        })
      }
      if (base.BA_ALT && form.ellen_e2) {
        base.BASIC_CD.push({
          name: `Eidolon 2`,
          source: 'Self',
          value: 0.4,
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
      if (form.bite_mark) {
        base.BASIC_VUL.push({
          name: `Bite Mark`,
          source: 'Ellen',
          value: calcScaling(0.1, 0.01, skill, 'curved'),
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
      globalMod: GlobalModifiers,
    ) => {
      return base
    },
  }
}

export default Ellen
