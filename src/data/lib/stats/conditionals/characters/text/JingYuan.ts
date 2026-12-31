import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const jingYuanText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Glistening Light`,
      content: `Jing Yuan deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of his ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Rifting Zenith`,
      content: `Deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Jing Yuan's ATK to all enemies and increases <b class="text-amber-400">Lightning-Lord</b>'s Hits Per Action by <span class="text-desc">2</span> for the next turn.`,
      value: [{ base: 50, growth: 5, style: 'curved' }],
      level: skill,
      tag: AbilityTag.AOE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Lightbringer',
      content: `Deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Jing Yuan's ATK to all enemies and increases <b class="text-amber-400">Lightning-Lord</b>'s Hits Per Action by <span class="text-desc">3</span> for the next turn.`,
      value: [{ base: 120, growth: 8, style: 'curved' }],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: `Prana Extirpated`,
      content: `Summons <b class="text-amber-400">Lightning-Lord</b> at the start of the battle. <b class="text-amber-400">Lightning-Lord</b> has <span class="text-desc">60</span> base SPD and <span class="text-desc">3</span> base Hits Per Action. When the <b class="text-amber-400">Lightning-Lord</b> takes action, its hits are considered as <u>Follow-Up ATKs</u>, with each hit dealing <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Jing Yuan's ATK to a random single enemy, and enemies adjacent to it also receive <b class="text-hsr-lightning">Lightning DMG</b> equal to <span class="text-desc">25%</span> of the DMG dealt to the primary target enemy.
      <br />The <b class="text-amber-400">Lightning-Lord</b>'s Hits Per Action can reach a max of <span class="text-desc">10</span>. Every time <b class="text-amber-400">Lightning-Lord</b>'s Hits Per Action increases by <span class="text-desc">1</span>, its SPD increases by <span class="text-desc">10</span>. After the <b class="text-amber-400">Lightning-Lord</b>'s action ends, its SPD and Hits Per Action return to their base values.
      <br />When Jing Yuan is knocked down, the <b class="text-amber-400">Lightning-Lord</b> will disappear.
      <br />When Jing Yuan is affected by Crowd Control debuff, the <b class="text-amber-400">Lightning-Lord</b> is unable to take action.`,
      value: [{ base: 33, growth: 3.3, style: 'curved' }],
      level: talent,
      tag: AbilityTag.BOUNCE,
    },
    technique: {
      trace: 'Technique',
      title: 'Spirit Invocation',
      content: `After the Technique is used, the <b class="text-amber-400">Lightning-Lord</b>'s Hits Per Action in the first turn increases by <span class="text-desc">3</span> at the start of the next battle.`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Battalia Crush`,
      content: `If the <b class="text-amber-400">Lightning-Lord</b>'s Hits Per Action is greater or equal to <span class="text-desc">6</span> in the next turn, its CRIT DMG increases by <span class="text-desc">25%</span> for the next turn.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Savant Providence`,
      content: `At the start of the battle, immediately regenerates <span class="text-desc">15</span> Energy.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `War Marshal`,
      content: `After the Skill is used, the CRIT Rate increases by <span class="text-desc">10%</span> for <span class="text-desc">2</span> turn(s).`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Slash, Seas Split`,
      content: `When <b class="text-amber-400">Lightning-Lord</b> attacks, the DMG multiplier on enemies adjacent to the target enemy increases by an extra amount equal to <span class="text-desc">25%</span> of the DMG multiplier against the primary target enemy.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Swing, Skies Squashed`,
      content: `After <b class="text-amber-400">Lightning-Lord</b> takes action, DMG dealt by Jing Yuan's Basic ATK, Skill, and Ultimate increases by <span class="text-desc">20%</span>, lasting for <span class="text-desc">2</span> turn(s).`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Strike, Suns Subdued`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Spin, Stars Sieged`,
      content: `For each hit performed by the <b class="text-amber-400">Lightning-Lord</b> when it takes action, Jing Yuan regenerates <span class="text-desc">2</span> Energy.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Stride, Spoils Seized`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Sweep, Souls Slain`,
      content: `Each hit performed by the <b class="text-amber-400">Lightning-Lord</b> when it takes action will make the target enemy <b class="text-red">Vulnerable</b>.
      <br />While <b class="text-red">Vulnerable</b>, enemies receive <span class="text-desc">12%</span> more DMG until the end of the <b class="text-amber-400">Lightning-Lord</b>'s current turn, stacking up to <span class="text-desc">3</span> time(s).`,
    },
    ex: {
      trace: 'Affinitive Eidolon',
      title: `One Quiet Cup of Thunder`,
      content: `The Max Hits Per Action for <b class="text-amber-400">Lightning-Lord</b> increases by <span class="text-desc">20</span>. When <b class="text-amber-400">Lightning-Lord</b>'s Hits Per Action reaches its upper limit, it immediately takes action. At the start of combat and after every <span class="text-desc">1</span> time(s) <b class="text-amber-400">Lightning-Lord</b> takes action, <b class="text-amber-400">Lightning-Lord</b> gets enhanced, and Jing Yuan's DMG dealt increases by <span class="text-desc">240%</span>. When using Skill/Ultimate, additionally increases <b class="text-amber-400">Lightning-Lord</b>'s Hits Per Action by <span class="text-desc">6</span>/<span class="text-desc">12</span> respectively, lasting for <span class="text-desc">4</span> turn(s).`,
      image: `SkillIcon_1204_ExRank01.png`,
    },
  }
}
