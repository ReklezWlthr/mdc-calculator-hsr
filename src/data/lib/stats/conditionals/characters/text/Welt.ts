import { effect } from '@src/domain/stats'
import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const weltText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Gravity Suppression',
      content: `Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Welt's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Edge of the Void',
      content: `Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Welt's ATK to one designated enemy and additionally deals DMG <span class="text-desc">4</span> times, with each time dealing <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Welt's ATK to one random enemy. On hit, there is a {{1}}% <u>base chance</u> to reduce the enemy's SPD by <span class="text-desc">10%</span> for <span class="text-desc">2</span> turn(s).`,
      value: [
        { base: 36, growth: 3.6, style: 'curved' },
        { base: 65, growth: 1, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.BOUNCE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Synthetic Black Hole',
      content: `Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Welt's ATK to all enemies. Has a <span class="text-desc">100%</span> <u>base chance</u> to <b class="text-hsr-imaginary">Imprison</b> hit enemy targets for <span class="text-desc">1</span> turn.
      <br />While <b class="text-hsr-imaginary">Imprisoned</b>, enemy targets have their actions delayed by {{1}}% and their SPD reduced by <span class="text-desc">10%</span>. After using his Ultimate, inflicts the <b class="text-amber-500">Weightless</b> state on all enemies. When targets in <b class="text-amber-500">Weightless</b> state get attacked, their actions are delayed by <span class="text-desc">4%</span>. This effect can trigger up to <span class="text-desc">8</span> time(s) per target per turn. <b class="text-amber-500">Weightless</b> lasts for <span class="text-desc">2</span> turn(s).`,
      value: [
        { base: 90, growth: 6, style: 'curved' },
        { base: 6, growth: 0.6, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: 'Time Distortion',
      content: `Enemy targets in the <b class="text-amber-500">Weightless</b> state have their DEF reduced by <span class="text-desc">40%</span> and their SPD reduced by <span class="text-desc">5%</span>. When Welt attacks an enemy that is already <b class="text-red">Slowed</b>, he additionally deals <b class="text-hsr-imaginary">Imaginary Additional DMG</b> equal to {{0}}% of his ATK to the enemy.`,
      value: [{ base: 50, growth: 5, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: 'Gravitational Imprisonment',
      content: `After using Welt's Technique, create a Special Dimension that lasts for <span class="text-desc">15</span> second(s). Enemies in this Special Dimension have their movement speed reduced by <span class="text-desc">50%</span>. After entering combat with enemies in the Special Dimension, there is a <span class="text-desc">100%</span> <u>base chance</u> to <b class="text-hsr-imaginary">Imprison</b> the enemies for <span class="text-desc">1</span> turn.
      <br /><b class="text-hsr-imaginary">Imprisoned</b> enemies have their actions delayed by <span class="text-desc">20%</span> and SPD reduced by <span class="text-desc">10%</span>. Only <span class="text-desc">1</span> Dimension Effect created by allies can exist at the same time.`,
      tag: AbilityTag.IMPAIR,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Retribution',
      content: `When ally targets attack targets under the <b class="text-amber-500">Weightless</b> state, their DMG dealt increases by <span class="text-desc">10%</span>. This effect stacks up to <span class="text-desc">10</span> times and lasts for <span class="text-desc">2</span> turn(s). At the start of the battle, Welt regenerates <span class="text-desc">30</span> Energy.`,
      image: `SkillIcon_1004_SkillTree1.png`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Judgment',
      content: `When Welt uses Basic ATK or Skill, additionally deals <span class="text-desc">1</span> extra instance of Additional DMG to the enemy target. The Additional DMG dealt when using Basic ATK is equal to <span class="text-desc">80%</span> of Basic ATK DMG multiplier. The Additional DMG dealt when using Skill is equal to <span class="text-desc">120%</span> of Skill DMG multiplier.`,
      image: `SkillIcon_1004_SkillTree2.png`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Punishment',
      content: `When Welt's Effect Hit Rate is greater than <span class="text-desc">40%</span>, for every <span class="text-desc">10%</span> that exceeds this value, increases ATK by <span class="text-desc">20%</span>, up to a maximum increase of <span class="text-desc">80%</span>. When using Ultimate, additionally restores <span class="text-desc">5</span> Energy.`,
      image: `SkillIcon_1004_SkillTree3.png`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Legacy of Honor',
      content: `After using a Skill or Ultimate to hit a target in the <b class="text-amber-500">Weightless</b> state, additionally deals <span class="text-desc">1</span> instance of <b class="text-hsr-imaginary">Imaginary Additional DMG</b> equal to <span class="text-desc">40%</span> of the Ultimate's DMG multiplier. This effect can only be triggered once per target per attack.`,
      image: `SkillIcon_1004_Rank1.png`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Conflux of Stars`,
      content: `When his Talent is triggered, Welt regenerates <span class="text-desc">3</span> Energy.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Prayer of Peace',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Appellation of Justice',
      content: `Enemy targets in the <b class="text-amber-500">Weightless</b> state have their <b>All-Type RES</b> reduced by <span class="text-desc">30%</span>.`,
      image: `SkillIcon_1004_Rank4.png`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Power of Kindness`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Prospect of Glory',
      content: `When using Skill or Ultimate to hit an enemy target in the Slow state, increases CRIT Rate by <span class="text-desc">30%</span> and CRIT DMG by <span class="text-desc">60%</span> for the DMG dealt.`,
      image: `SkillIcon_1004_Rank6.png`,
    },
  }
}
