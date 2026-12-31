import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const hertaText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'What Are You Looking At?',
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Herta's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'One-Time Offer',
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Herta's ATK to all enemies. If the enemy's HP percentage is <span class="text-desc">50%</span> or higher, DMG dealt to this target increases by <span class="text-desc">20%</span>.`,
      value: [{ base: 50, growth: 5, style: 'curved' }],
      level: skill,
      tag: AbilityTag.AOE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `It's Magic, I Added Some Magic`,
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Herta's ATK to all enemies.`,
      value: [{ base: 120, growth: 8, style: 'curved' }],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      energy: 5,
      trace: 'Talent',
      title: `Fine, I'll Do It Myself`,
      content: `When an ally target's attack causes an enemy target's HP percentage to fall to <span class="text-desc">50%</span> or lower, Herta will launch a <u>Follow-Up ATK</u>, dealing <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Herta's ATK to all enemies.`,
      value: [{ base: 25, growth: 1.5, style: 'curved' }],
      level: talent,
      tag: AbilityTag.AOE,
    },
    technique: {
      trace: 'Technique',
      title: 'It Can Still Be Optimized',
      content: `After using her Technique, Herta's ATK increases by <span class="text-desc">40%</span> for <span class="text-desc">3</span> turn(s) at the beginning of the next battle.`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Efficiency`,
      content: `When Skill is used, the DMG Boost effect on target enemies increases by an extra <span class="text-desc">25%</span>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Puppet`,
      content: `Increases the chance to resist Crowd Control debuffs by <span class="text-desc">35%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Icing`,
      content: `When Ultimate is used, deals <span class="text-desc">20%</span> more DMG to <b class="text-hsr-ice">Frozen</b> enemies.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Kick You When You're Down`,
      content: `When using Basic ATK, if the designated enemy's HP percentage is at <span class="text-desc">50%</span> or less, additionally deals <b class="text-hsr-ice">Ice Additional DMG</b> equal to <span class="text-desc">40%</span> of Herta's ATK.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Keep the Ball Rolling`,
      content: `Every time Talent is triggered, this character's CRIT Rate increases by <span class="text-desc">3%</span>. This effect can stack up to <span class="text-desc">5</span> time(s).`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `That's the Kind of Girl I Am`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Hit Where It Hurts',
      content: `When Talent is triggered, DMG increases by <span class="text-desc">10%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Cuss Big or Cuss Nothing`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'No One Can Betray Me',
      content: `After using Ultimate, this character's ATK increases by <span class="text-desc">25%</span> for <span class="text-desc">1</span> turn(s).`,
    },
  }
}
