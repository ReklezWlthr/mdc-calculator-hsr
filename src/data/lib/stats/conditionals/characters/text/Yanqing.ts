import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const yanqingText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Frost Thorn`,
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Yanqing's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Darting Ironthorn`,
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Yanqing's ATK to one designated enemy and activates <b class="text-sky-300">Soulsteel Sync</b> for <span class="text-desc">1</span> turn.`,
      value: [{ base: 110, growth: 11, style: 'curved' }],
      level: skill,
      tag: AbilityTag.ST,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Amidst the Raining Bliss',
      content: `Increases Yanqing's CRIT Rate by <span class="text-desc">60%</span>. When <b class="text-sky-300">Soulsteel Sync</b> is active, increases Yanqing's CRIT DMG by an extra {{0}}%. This buff lasts for one turn. Afterwards, deals <b class="text-hsr-ice">Ice DMG</b> equal to {{1}}% of Yanqing's ATK to one designated enemy.`,
      value: [
        { base: 30, growth: 2, style: 'curved' },
        { base: 210, growth: 14, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.ST,
    },
    talent: {
      energy: 10,
      trace: 'Talent',
      title: `One With the Sword`,
      content: `When <b class="text-sky-300">Soulsteel Sync</b> is active, Yanqing is less likely to be attacked by enemies. Yanqing's CRIT Rate increases by {{0}}% and his CRIT DMG increases by {{1}}%. After Yanqing attacks an enemy, there is a {{2}}% <u>fixed chance</u> to launch <u>Follow-Up ATK</u>, dealing <b class="text-hsr-ice">Ice DMG</b> equal to {{3}}% of Yanqing's ATK to the enemy, which has a <span class="text-desc">65%</span> <u>base chance</u> to <b class="text-hsr-ice">Freeze</b> the enemy for <span class="text-desc">1</span> turn.
      <br />The <b class="text-hsr-ice">Frozen</b> target cannot take action and receives <b class="text-hsr-ice">Ice Additional DMG</b> equal to {{3}}% of Yanqing's ATK at the beginning of each turn.
      <br />When Yanqing receives DMG, the <b class="text-sky-300">Soulsteel Sync</b> effect will disappear.`,
      value: [
        { base: 15, growth: 0.5, style: 'curved' },
        { base: 15, growth: 1.5, style: 'curved' },
        { base: 50, growth: 1, style: 'curved' },
        { base: 25, growth: 2.5, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ST,
    },
    technique: {
      trace: 'Technique',
      title: `The One True Sword`,
      content: `After using his Technique, at the start of the next battle, Yanqing deals <span class="text-desc">30%</span> more DMG for <span class="text-desc">2</span> turn(s) to enemies whose current HP percentage is <span class="text-desc">50%</span> or higher.`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Icing on the Kick`,
      content: `After Yanqing attacks, deals <b class="text-hsr-ice">Ice Additional DMG</b> equal to <span class="text-desc">30%</span> of Yanqing's ATK to enemies with <b class="text-hsr-ice">Ice</b> Weakness.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Frost Favors the Brave`,
      content: `When <b class="text-sky-300">Soulsteel Sync</b> is active, Effect RES increases by <span class="text-desc">20%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Gentle Blade`,
      content: `When a CRIT Hit is triggered, increases SPD by <span class="text-desc">10%</span> for <span class="text-desc">2</span> turn(s).`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Svelte Saber`,
      content: `When Yanqing attacks a <b class="text-hsr-ice">Frozen</b> enemy, he deals <b class="text-hsr-ice">Ice Additional DMG</b> equal to <span class="text-desc">60%</span> of his ATK.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Supine Serenade`,
      content: `When <b class="text-sky-300">Soulsteel Sync</b> is active, Energy Regeneration Rate increases by an extra <span class="text-desc">10%</span>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Sword Savant`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Searing Sting`,
      content: `When the current HP percentage is <span class="text-desc">80%</span> or higher, this unit's <b class="text-hsr-ice">Ice RES PEN</b> increases by <span class="text-desc">12%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Surging Strife`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Swift Swoop`,
      content: `If the buffs from <b class="text-sky-300">Soulsteel Sync</b> or the Ultimate are in effect when an enemy is defeated, the duration of these buffs is extended by <span class="text-desc">1</span> turn.`,
    },
  }
}
