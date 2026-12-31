import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { Banger, ITalent } from '@src/domain/conditional'
import { effect } from '@src/domain/stats'

export const emcText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent, elation } = level
  return {
    normal: {
      trace: 'Basic ATK',
      title: 'Make Some Noise',
      content: `Deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Trailblazer's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
      energy: 20,
      image: 'SkillIcon_8009_Normal.png',
    },
    skill: {
      trace: 'Skill',
      title: `Let the Storm Rage On`,
      content: `Deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of the Trailblazer's ATK to all enemies and gains <span class="text-desc">20</span> point(s) of <b class="text-blue">Certified Banger</b>.`,
      value: [{ base: 30, growth: 3, style: 'curved' }],
      level: skill,
      tag: AbilityTag.AOE,
      sp: -1,
      energy: 30,
      image: 'SkillIcon_8009_BP.png',
    },
    summon_skill: {
      participantId: 120,
      trace: 'Elation Skill',
      title: 'I Said "Elation," Did I Stutter?',
      content: `Deals <span class="text-desc">8</span> instances of DMG, with each instance dealing {{0}}% <b class="text-hsr-lightning">Lightning</b> <b class="elation">Elation DMG</b> to one random enemy. At last, deals {{1}}% <b class="text-hsr-lightning">Lightning</b> <b class="elation">Elation DMG</b>, which is split evenly among all enemies.`,
      value: [
        { base: 10, growth: 1, style: 'curved' },
        { base: 30, growth: 3, style: 'curved' },
      ],
      level: elation,
      tag: AbilityTag.BOUNCE,
      energy: 5,
      image: 'SkillIcon_8009_Elation.png',
    },
    ult: {
      trace: 'Ultimate',
      title: `May the Trailblaze Fly You Starward`,
      content: `Gains <span class="text-desc">5</span> <b class="text-orange-400">Punchline</b> point(s). Increases the CRIT DMG of one designated ally by {{0}}% for <span class="text-desc">3</span> turn(s), and dispels Crowd Control debuffs on them.
      <br />If the target has Elation Skill, they additionally gain <span class="text-desc">10</span> point(s) of <b class="text-blue">Certified Banger</b> and immediately use their Elation Skill <span class="text-desc">1</span> time, taking into account a fixed amount of <span class="text-desc">20</span> <b class="text-orange-400">Punchline</b> point(s). If the enemy target is defeated before the Elation Skill is unleashed, then the Elation Skill is instead launched on a newly entering enemy target.
      <br />If the target does not have Elation Skill, their action advances by <span class="text-desc">50%</span>.`,
      value: [{ base: 30, growth: 2, style: 'curved' }],
      level: ult,
      tag: AbilityTag.SUPPORT,
      energy: 5,
      image: 'SkillIcon_8009_Ultra.png',
    },
    talent: {
      trace: `Talent`,
      title: `That Smile Hits Different`,
      content: `After using an attack, regenerates a fixed amount of <span class="text-desc">10</span> Energy and gains <span class="text-desc">3</span> <b class="text-orange-400">Punchline</b> point(s).
      <br />When the Trailblazer holds <b class="text-blue">Certified Banger</b>, their Skill additionally deals {{0}}% <b class="text-hsr-lightning">Lightning</b> <b class="elation">Elation DMG</b> to all enemies. This DMG is calculated using the highest <b class="text-blue">Certified Banger</b> value among all allies.`,
      value: [{ base: 15, growth: 1.5, style: 'curved' }],
      level: talent,
      tag: AbilityTag.SUPPORT,
      image: 'SkillIcon_8009_Passive.png',
    },
    technique: {
      trace: 'Technique',
      title: `We Are So Back!`,
      content: `After using Technique, randomly gains <span class="text-desc">1</span> of the following effects:
      <br />A low chance to gain <b class="text-desc">Hearty Laughter</b>: Increases Elation by <span class="text-desc">30%</span>.
      <br />A high chance to gain <b class="text-red">Irrepressible Laughter</b>: Increases Elation by <span class="text-desc">20%</span>.
      <br />When the next battle begins, increases all allies' Elation stat by the corresponding amount for <span class="text-desc">3</span> turn(s).`,
      tag: AbilityTag.ENHANCE,
      image: 'SkillIcon_8009_Maze.png',
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Faster! Faster!',
      content: `For every <span class="text-desc">200</span> point(s) of Trailblazer's ATK that exceeds <span class="text-desc">1,000</span>, increases this unit's Elation stat by <span class="text-desc">10%</span>, up to a maximum increase of <span class="text-desc">60%</span>.`,
      image: 'SkillIcon_8009_SkillTree1.png',
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Game Over With You',
      content: `Increases this unit's CRIT Rate by <span class="text-desc">15%</span>. After using Ultimate, recovers <span class="text-desc">1</span> Skill Point(s) for the team.`,
      image: 'SkillIcon_8009_SkillTree2.png',
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Bite Them, Aha!',
      content: `After an ally target uses Elation Skill, Trailblazer additionally gains <span class="text-desc">2</span> point(s) of <b class="text-blue">Certified Banger</b> the next time they use their Skill.`,
      image: 'SkillIcon_8009_SkillTree3.png',
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Believe In the Light',
      content: `After using Skill, the next Ultimate increases the amount of <b class="text-blue">Certified Banger</b> gained by ally targets by <span class="text-desc">2</span>. This effect can stack up to <span class="text-desc">3</span> time(s).`,
      image: 'SkillIcon_8009_Rank1.png',
    },
    c2: {
      trace: 'Eidolon 2',
      title: 'History in the Making...',
      content: `Ultimate additionally increases the Elation of one designated ally by <span class="text-desc">12%</span>, lasting for <span class="text-desc">2</span> turn(s).`,
      image: 'SkillIcon_8009_Rank2.png',
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Into the Spotlight',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Elation Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_8009_BP.png',
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Save the World. Just Because.',
      content: `When using Elation Skill, increases the DMG taken by enemy targets by <span class="text-desc">10%</span>, lasting for <span class="text-desc">2</span> turn(s).`,
      image: 'SkillIcon_8009_Rank4.png',
    },
    c5: {
      trace: 'Eidolon 5',
      title: 'Love & Courage: Always in Style',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.
      <br />Elation Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
      image: 'SkillIcon_8009_Ultra.png',
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'The Cosmic Legend Cometh!',
      content: `When using Elation Skill, increases this unit's CRIT DMG by <span class="text-desc">100%</span> for <span class="text-desc">3</span> turns.`,
      image: 'SkillIcon_8009_Rank6.png',
    },
  }
}
