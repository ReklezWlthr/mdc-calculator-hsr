import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const silverWolfBText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'System Warning',
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Silver Wolf's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Allow Changes?',
      content: `There is a {{0}}% <u>base chance</u> to add 1 Weakness of an on-field character's Type to the target enemy. This also reduces the enemy's DMG RES to that Weakness Type by <span class="text-desc">20%</span> for <span class="text-desc">2</span> turn(s). If the enemy already has that Type Weakness, the effect of DMG RES reduction to that Weakness Type will not be triggered.
      <br />Each enemy can only have 1 Weakness implanted by Silver Wolf. When Silver Wolf implants another Weakness to the target, only the most recent implanted Weakness will be kept.
      <br />In addition, there is a <span class="text-desc">100%</span> <u>base chance</u> to further reduce the All-Type RES of the enemy by {{1}}% for <span class="text-desc">2</span> turn(s).
      <br />Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{2}}% of Silver Wolf's ATK to this enemy.`,
      value: [
        { base: 75, growth: 1, style: 'curved' },
        { base: 7.5, growth: 0.25, style: 'curved' },
        { base: 98, growth: 9.8, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.ST,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'User Banned',
      content: `There's a {{0}}% <u>base chance</u> to decrease the target enemy's DEF by {{1}}% for <span class="text-desc">3</span> turn(s). And at the same time, deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{2}}% of Silver Wolf's ATK to the target enemy.`,
      value: [
        { base: 85, growth: 1.5, style: 'curved' },
        { base: 36, growth: 0.9, style: 'curved' },
        { base: 228, growth: 15.2, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.ST,
    },
    talent: {
      trace: 'Talent',
      title: 'Awaiting System Response...',
      content: `Silver Wolf can create three types of Bugs: Reduce ATK by {{0}}%, reduce DEF by {{1}}%, and reduce SPD by {{2}}%.
      <br />Every time Silver Wolf attacks, she has a {{3}}% <u>base chance</u> to implant a random <b class="text-red">Bug</b> that lasts for <span class="text-desc">3</span> turn(s) in an enemy target.`,
      value: [
        { base: 5, growth: 0.5, style: 'curved' },
        { base: 4, growth: 0.4, style: 'curved' },
        { base: 3, growth: 0.3, style: 'curved' },
        { base: 60, growth: 1.2, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.IMPAIR,
    },
    technique: {
      trace: 'Technique',
      title: 'Force Quit Program',
      content: `Immediately attacks the enemy. After entering battle, deals <b class="text-hsr-quantum">Quantum DMG</b> equal to <span class="text-desc">80%</span> of Silver Wolf's ATK to all enemies, and ignores Weakness Types and reduces Toughness from all enemies. Enemies with their Weakness Broken in this way will trigger the <b class="text-hsr-quantum">Quantum</b> Weakness Break effect.`,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Generate',
      content: `The duration of <b class="text-red">Bug</b> is extended by <span class="text-desc">1</span> turn(s). Every time an enemy is inflicted with Weakness Break, Silver Wolf has a <span class="text-desc">65%</span> <u>base chance</u> of implanting a random <b class="text-red">Bug</b> on that target.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Inject',
      content: `The duration of the Weakness implanted by Silver Wolf's Skill increases by <span class="text-desc">1</span> turn(s).`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Side Note',
      content: `If there are <span class="text-desc">3</span> or more debuff(s) affecting the enemy when the Skill is used, then the Skill decreases the enemy's All-Type RES by an additional <span class="text-desc">3%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Social Engineering',
      content: `After using her Ultimate to attack enemies, Silver Wolf regenerates <span class="text-desc">7</span> Energy for every debuff that the target enemy currently has. This effect can be triggered up to <span class="text-desc">5</span> time(s) in each use of her Ultimate.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: 'Zombie Network',
      content: `When an enemy enters combat, reduces their Effect RES by <span class="text-desc">20%</span>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Payload',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Bounce Attack',
      content: `After using her Ultimate to attack enemies, deals <b class="text-hsr-quantum">Quantum Additional DMG</b> equal to <span class="text-desc">20%</span> of Silver Wolf's ATK for every debuff currently on the enemy target. This effect can be triggered for a maximum of <span class="text-desc">5</span> time(s) during each use of her Ultimate.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: 'Brute Force Attack',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Overlay Network',
      content: `For every debuff the enemy target has, the DMG dealt by Silver Wolf to it increases by <span class="text-desc">20%</span>, up to a max increase of <span class="text-desc">100%</span>.`,
    },
  }
}
