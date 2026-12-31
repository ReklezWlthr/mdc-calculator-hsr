import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const dmcText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Farewell Hit`,
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of the Trailblazer's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `RIP Home Run`,
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of the Trailblazer's ATK to one designated enemy and enemies adjacent to it.`,
      value: [{ base: 62.5, growth: 6.25, style: 'curved' }],
      level: skill,
      tag: AbilityTag.BLAST,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Stardust Ace`,
      content: `Choose between two attack modes to deliver a full strike.
      <br /><b>Blowout: Farewell Hit</b> deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of the Trailblazer's ATK to one designated enemy.
      <br /><b>Blowout: RIP Home Run</b> deals <b class="text-hsr-physical">Physical DMG</b> equal to {{1}}% of the Trailblazer's ATK to one designated enemy, and <b class="text-hsr-physical">Physical DMG</b> equal to {{2}}% of the Trailblazer's ATK to enemies adjacent to it.`,
      value: [
        { base: 300, growth: 15, style: 'curved' },
        { base: 180, growth: 9, style: 'curved' },
        { base: 108, growth: 5.4, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.ENHANCE,
    },
    talent: {
      trace: 'Talent',
      title: `Perfect Pickoff`,
      content: `Each time after this character inflicts Weakness Break on an enemy, ATK increases by {{0}}%. This effect stacks up to <span class="text-desc">2</span> time(s).`,
      value: [{ base: 10, growth: 1, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: `Immortal Third Strike`,
      content: `Immediately heals all allies for <span class="text-desc">15%</span> of their respective Max HP after using this Technique.`,
      tag: AbilityTag.RESTORE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Ready for Battle`,
      content: `At the start of the battle, immediately regenerates <span class="text-desc">15</span> Energy.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Perseverance`,
      content: `Each Talent stack increases the Trailblazer's DEF by <span class="text-desc">10%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Fighting Will`,
      content: `When using Skill or Ultimate "Blowout: RIP Home Run", DMG dealt to the target enemy is increased by <span class="text-desc">25%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `A Falling Star`,
      content: `When enemies are defeated due to the Trailblazer's Ultimate, the Trailblazer regenerates <span class="text-desc">10</span> extra Energy. This effect can only be triggered once per attack.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `An Unwilling Host`,
      content: `Attacking enemies with <b class="text-hsr-physical">Physical</b> Weakness restores the Trailblazer's HP equal to <span class="text-desc">5%</span> of the Trailblazer's ATK.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `A Leading Whisper`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `A Destructing Glance`,
      content: `When attacking an enemy that is Weakness Broken, increases CRIT Rate by <span class="text-desc">25%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `A Surviving Hope`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `A Trailblazing Will`,
      content: `The Trailblazer's Talent is also triggered when they defeat an enemy.`,
    },
  }
}
