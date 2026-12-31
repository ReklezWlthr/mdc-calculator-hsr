import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const hanyaText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Oracle Brush`,
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Hanya's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Samsara, Locked`,
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Hanya's ATK to one designated enemy target, then applies <b class="text-red">Burden</b> to them.
      <br />For every <span class="text-desc">2</span> Basic ATKs, Skills, or Ultimates allies use on an enemy with <b class="text-red">Burden</b>, allies will immediately recover <span class="text-desc">1</span> Skill Point. <b class="text-red">Burden</b> is only active on the latest target it is applied to, and will be dispelled automatically after the Skill Point recovery effect has been triggered <span class="text-desc">2</span> times.`,
      value: [{ base: 120, growth: 12, style: 'curved' }],
      level: skill,
      tag: AbilityTag.ST,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Ten-Lords' Decree, All Shall Obey`,
      content: `Increases the SPD of a target ally by {{0}}% of Hanya's SPD and increases the same target ally's ATK by {{1}}%, lasting for <span class="text-desc">2</span> turn(s).`,
      value: [
        { base: 15, growth: 0.5, style: 'curved' },
        { base: 36, growth: 2.4, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.ENHANCE,
    },
    talent: {
      trace: 'Talent',
      title: `Sanction`,
      content: `When an ally uses a Basic ATK, Skill, or Ultimate on an enemy inflicted with <b class="text-red">Burden</b>, the DMG dealt increases by {{0}}%, lasting for <span class="text-desc">2</span> turn(s).`,
      value: [{ base: 15, growth: 1.5, style: 'curved' }],
      level: talent,
      tag: AbilityTag.SUPPORT,
    },
    technique: {
      trace: 'Technique',
      title: `Netherworld Judgment`,
      content: `Immediately attacks the enemy. After entering battle, applies <b class="text-red">Burden</b> equivalent to that applied by the Skill to a random enemy.`,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Scrivener`,
      content: `Allies triggering <b class="text-red">Burden</b>'s Skill Point recovery effect have their ATK increased by <span class="text-desc">10%</span> for <span class="text-desc">1</span> turn(s).`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Netherworld`,
      content: `If the trigger count for the <b class="text-red">Burden</b>'s Skill Point recovery effect is <span class="text-desc">1</span> or lower when an enemy with <b class="text-red">Burden</b> is defeated, then additionally recovers <span class="text-desc">1</span> Skill Point(s).`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Reanimated`,
      content: `When <b class="text-red">Burden</b>'s Skill Point recovery effect is triggered, this character regenerates <span class="text-desc">2</span> Energy.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `One Heart`,
      content: `When an ally target with Hanya's Ultimate effect defeats an enemy, Hanya's <u>action advances</u> by <span class="text-desc">15%</span>. This effect can only be triggered <span class="text-desc">1</span> time(s) per turn.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Two Views`,
      content: `After using the Skill, this character's SPD increases by <span class="text-desc">20%</span> for <span class="text-desc">1</span> turn(s).`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Three Temptations`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Four Truths`,
      content: `The Ultimate's duration is additionally extended for <span class="text-desc">1</span> turn(s).`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Five Skandhas`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Six Reverences`,
      content: `Increase the DMG Boost effect of the Talent by an additional <span class="text-desc">10%</span>.`,
    },
  }
}
