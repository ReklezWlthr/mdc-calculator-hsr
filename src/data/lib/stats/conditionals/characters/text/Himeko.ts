import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const himekoText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Sawblade Tuning',
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Himeko's ATK to one enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Molten Detonation',
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Himeko's ATK to one designated enemy and <b class="text-hsr-fire">Fire DMG</b> equal to {{1}}% of Himeko's ATK to enemies adjacent to it.`,
      value: [
        { base: 100, growth: 10, style: 'curved' },
        { base: 40, growth: 4, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.BLAST,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Heavenly Flare',
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Himeko's ATK to all enemies. Himeko regenerates <span class="text-desc">5</span> extra Energy for each enemy defeated.`,
      value: [{ base: 138, growth: 9.2, style: 'curved' }],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      energy: 10,
      trace: 'Talent',
      title: 'Victory Rush',
      content: `When an enemy target is inflicted with Weakness Break, Himeko gains <span class="text-desc">1</span> point of <b>Charge</b> (max <span class="text-desc">3</span> points).
      <br />If Himeko is fully <b>Charged</b> when an ally target performs an attack, Himeko immediately performs <span class="text-desc">1</span> <u>Follow-Up ATK</u> and deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of her ATK to all enemies, consuming all <b>Charge</b> points.
      <br />At the start of the battle, Himeko gains <span class="text-desc">1</span> point of <b>Charge</b>.`,
      value: [{ base: 70, growth: 7, style: 'curved' }],
      level: talent,
      tag: AbilityTag.AOE,
    },
    technique: {
      trace: 'Technique',
      title: 'Incomplete Combustion',
      content: `After using Technique, creates a Special Dimension that lasts for <span class="text-desc">15</span> second(s). After entering battle with enemies in the Special Dimension, there is a <span class="text-desc">100%</span> <u>base chance</u> to increase <b class="text-hsr-fire">Fire DMG</b> taken by enemies by <span class="text-desc">10%</span> for <span class="text-desc">2</span> turn(s). Only <span class="text-desc">1</span> Dimension Effect created by allies can exist at the same time.`,
      tag: AbilityTag.IMPAIR,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Starfire',
      content: `After using an attack, there is a <span class="text-desc">50%</span> <u>base chance</u> to inflict <b class="text-hsr-fire">Burn</b> on enemies, lasting for <span class="text-desc">2</span> turn(s).
      <br />When afflicted with <b class="text-hsr-fire">Burn</b>, enemies take <b class="text-hsr-fire">Fire DoT</b> equal to <span class="text-desc">30%</span> of Himeko's ATK at the start of each turn.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Magma',
      content: `Skill deals <span class="text-desc">20%</span> more DMG to enemies currently afflicted with <b class="text-hsr-fire">Burn</b>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Benchmark',
      content: `When current HP percentage is <span class="text-desc">80%</span> or higher, CRIT Rate increases by <span class="text-desc">15%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Childhood',
      content: `After <b>Victory Rush</b> is triggered, Himeko's SPD increases by <span class="text-desc">20%</span> for <span class="text-desc">2</span> turn(s).`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Convergence`,
      content: `Deals <span class="text-desc">15%</span> more DMG to enemies whose HP percentage is <span class="text-desc">50%</span> or less.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Poised',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Dedication',
      content: `When Himeko's Skill inflicts Weakness Break on an enemy, she gains <span class="text-desc">1</span> extra point(s) of <b>Charge</b>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Aspiration`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Trailblaze!',
      content: `Ultimate deals <span class="text-desc">2</span> extra instances of <b class="text-hsr-fire">Fire DMG</b> equal to <span class="text-desc">40%</span> of the original DMG to one random enemy.`,
    },
  }
}
