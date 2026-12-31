import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'
import { effect } from '@src/domain/stats'

export const evernightText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent, memo_skill, memo_talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Time Thence Blurs',
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Evernight's Max HP to one designated enemy.`,
      value: [{ base: 25, growth: 5, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Day Gently Slips',
      content: `Consumes <span class="text-desc">10%</span> of Evernight's current HP to summon memosprite <b>Evey</b> and increases CRIT DMG of all ally memosprites by an amount equal to {{0}}% of Evernight's CRIT DMG for <span class="text-desc">2</span> turn(s). This duration decreases by <span class="text-desc">1</span> at the start of Evernight's every turn. If <b>Evey</b> is already on the field, restores its HP by <span class="text-desc">50%</span> of its Max HP. When using this, gains <span class="text-desc">2</span> point(s) of <b class="text-indigo-300">Memoria</b>. If in the <b class="text-violet-500">Darkest Riddle</b> state, gains <span class="text-desc">12</span> additional point(s) of <b class="text-indigo-300">Memoria</b>.`,
      value: [{ base: 12, growth: 1.2, style: 'curved' }],
      level: skill,
      tag: AbilityTag.SUMMON,
    },
    summon_skill: {
      energy: 10,
      trace: 'Memosprite Skill',
      title: 'Remembrance, Whirling, Like Rain',
      content: `This ability automatically selects a target, prioritizing the enemy target that Evernight last attacked. Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of <b>Evey</b>'s Max HP to one enemy. For every <span class="text-desc">4</span> point(s) of <b class="text-indigo-300">Memoria</b> Evernight currently has, additionally deals <b class="text-hsr-ice">Ice DMG</b> equal to {{1}}% of <b>Evey</b>'s Max HP. Gains <span class="text-desc">1</span> point(s) of <b class="text-indigo-300">Memoria</b> after use.`,
      value: [
        { base: 25, growth: 5, style: 'linear' },
        { base: 5, growth: 1, style: 'linear' },
      ],
      level: memo_skill,
      tag: AbilityTag.ST,
      image: 'SkillIcon_11413_Servant',
    },
    summon_skill_alt: {
      energy: 10,
      trace: 'Enhanced Memo. Skill',
      title: 'Dream, Dissolving, as Dew',
      content: `This ability is used when Evernight's <b class="text-indigo-300">Memoria</b> is greater than or equal to <span class="text-desc">16</span> and she is not affected by Crowd Control. For every <span class="text-desc">1</span> <b class="text-indigo-300">Memoria</b> point currently held, deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of <b>Evey</b>'s Max HP to the primary target, and <b class="text-hsr-ice">Ice DMG</b> equal to {{1}}% of <b>Evey</b>'s Max HP to the other enemy targets. After use, consumes all <b class="text-indigo-300">Memoria</b> and HP, and makes <b>Evey</b> disappear.`,
      value: [
        { base: 6, growth: 1.2, style: 'linear' },
        { base: 3, growth: 0.6, style: 'linear' },
      ],
      level: memo_skill,
      tag: AbilityTag.AOE,
      image: 'SkillIcon_11413_Servant02',
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `O Wakeful World, Goodnight`,
      content: `Summons memosprite <b>Evey</b>, then memosprite <b>Evey</b> deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of <b>Evey</b>'s Max HP to all enemies, and Evernight enters the <b class="text-violet-500">Darkest Riddle</b> state. During this state, all enemies take {{1}}% increased DMG while both Evernight and memosprite <b>Evey</b> deal {{2}}% increased DMG, and both Evernight and memosprite <b>Evey</b> are immune to Crowd Control debuffs. Gains <span class="text-desc">2</span> <b class="text-violet-500">Darkest Riddle</b> Charge(s). Memosprite <b>Evey</b> consumes <span class="text-desc">1</span> Charge after using <b>Dream, Dissolving, as Dew</b>. At the start of Evernight's turn, if no Charge remains, exits the <b class="text-violet-500">Darkest Riddle</b> state.`,
      value: [
        { base: 100, growth: 10, style: 'curved' },
        { base: 15, growth: 1.5, style: 'curved' },
        { base: 30, growth: 3, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: `With Me, This Night`,
      content: `When entering combat, summons memosprite <b>Evey</b>. <b>Evey</b> has an initial SPD of <span class="text-desc">160</span> and its Max HP equals to <span class="text-desc">50%</span> of that of Evernight's. Each time Evernight or <b>Evey</b> loses HP, increases CRIT DMG for Evernight and <b>Evey</b> by {{0}}% for <span class="text-desc">2</span> turn(s), and gains <span class="text-desc">2</span> <b class="text-indigo-300">Memoria</b>. This effect can trigger only once per target for each received attack.
      <br />When Evernight has <span class="text-desc">16</span> or more points of <b class="text-indigo-300">Memoria</b>, dispels Crowd Control debuffs and becomes immune to them. If <b>Evey</b> is on the field, it immediately takes action. The immediate action effect can only trigger again after Evey uses <b>Dream, Dissolving, as Dew</b>.`,
      value: [{ base: 30, growth: 3, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    summon_talent: {
      trace: 'Memosprite Talent [1]',
      title: `Solitude, Drifting, In Murk`,
      content: `<b>Evey</b> is immune to Crowd Control debuffs and has an increased chance of getting attacked. While Evey is on the field, Evernight and <b>Evey</b> deal {{0}}% increased DMG.`,
      value: [{ base: 25, growth: 5, style: 'linear' }],
      level: memo_talent,
      tag: AbilityTag.SUPPORT,
    },
    summon_talent_2: {
      trace: 'Memosprite Talent [2]',
      title: `Night, Trailing, In Step`,
      content: `When summoned, this unit immediately takes action.`,
      value: [],
      level: memo_talent,
      tag: AbilityTag.ENHANCE,
    },
    summon_talent_3: {
      trace: 'Memosprite Talent [3]',
      title: `You, Parting, Beyond Reach`,
      content: `Upon disappearing, increases Evernight's SPD by <span class="text-desc">10%</span>. If the disappearance is due to using <b>Dream, Dissolving, as Dew</b>, then, for every <span class="text-desc">1</span> <b class="text-indigo-300">Memoria</b> point consumed by the attack, additionally increases Evernight's SPD by <span class="text-desc">1%</span>. Up to <span class="text-desc">40</span> <b class="text-indigo-300">Memoria</b> points can be taken into account for this. The SPD Boost effect cannot stack and is removed at the start of Evernight's next turn.`,
      value: [],
      level: memo_talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: 'Let it Rain Cold On Thee',
      content: `After using Technique, at the start of the next battle, obtains the same effect as the one from Skill that increases CRIT DMG for all ally memosprites, and gains <span class="text-desc">1</span> <b class="text-indigo-300">Memoria</b>.`,
      tag: AbilityTag.SUPPORT,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Dark the Night, Still the Moon`,
      content: `Increases Evernight's and the memosprite <b>Evey</b>'s CRIT Rate by <span class="text-desc">35%</span>. When using an ability, consumes <span class="text-desc">5%</span> of this unit's current HP to increase CRIT DMG for both of them by <span class="text-desc">15%</span>, lasting for <span class="text-desc">2</span> turn(s). After <b>Evey</b> uses <b>Dream, Dissolving, as Dew</b>, recovers <span class="text-desc">1</span> Skill Point for allies.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Rouse the Flame, Lull the Light`,
      content: `When combat starts, Evernight regenerates <span class="text-desc">70</span> Energy and gains <span class="text-desc">1</span> <b class="text-indigo-300">Memoria</b>. When Evernight or an ally memosprite uses an ability, Evernight regenerates <span class="text-desc">5</span> Energy and gains <span class="text-desc">1</span> <b class="text-indigo-300">Memoria</b>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Kindle the Morn, Drop the Rain`,
      content: `When there are <span class="text-desc">1/2/3/≥4</span> Remembrance characters in the team, increases CRIT DMG for all ally memosprites by <span class="text-desc">5%/15%/50%/65%</span> respectively while Evernight's Skill lasts.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Sleep Tight, the Night Dreams Long`,
      content: `When Evernight is on the field, if there are <span class="text-desc">(≥4)/3/2/1</span> enemy targets on the field, ally memosprites deal DMG equal to <span class="text-desc">120%/125%/130%/150%</span> of their original DMG respectively.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Listen Up, the Slumber Speaks Soft`,
      content: `Increases Evernight's and the memosprite Evey's CRIT DMG by <span class="text-desc">40%</span>. Each time Evernight gains <b class="text-indigo-300">Memoria</b>, increases the amount of <b class="text-indigo-300">Memoria</b> gain by <span class="text-desc">2</span> point(s). When using Ultimate, additionally gains <span class="text-desc">2</span> Charge for <b class="text-violet-500">Darkest Riddle</b>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Fear Not, the Nightmare Lies Past`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.
      <br />Memosprite Talent Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Wake Up, the Tomorrow is Yours',
      content: `While Evernight is on the field, ally memosprites' Weakness Break Efficiency increases by <span class="text-desc">25%</span>, and the memosprite <b>Evey</b>'s Weakness Break Efficiency additionally increases by <span class="text-desc">25%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Let Go, the "Me" in Memories`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Memosprite Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Like This, Always',
      content: `While Evernight is on the field, all ally targets' <b>All-Type RES PEN</b> increases by <span class="text-desc">20%</span>. After the memosprite Evey uses <b>Dream, Dissolving, as Dew</b>, Evernight gains <span class="text-desc">30%</span> of the amount of <b class="text-indigo-300">Memoria</b> consumed in this attack.`,
    },
  }
}
