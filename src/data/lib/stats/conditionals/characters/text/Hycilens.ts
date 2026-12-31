import { effect } from '@src/domain/stats'
import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const hycilensText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Aeolian Mode: Echoes in Still Waters',
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Hysilens's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Overtone Hum: Chorus After Dark Tides',
      content: `Has a <span class="text-desc">100%</span> <u>base chance</u> to increase the DMG taken by all enemies by {{0}}%, lasting for <span class="text-desc">3</span> turn(s). At the same time, deals <b class="text-hsr-physical">Physical DMG</b> equal to {{1}}% of Hysilens's ATK to all enemies.`,
      value: [
        { base: 10, growth: 1, style: 'curved' },
        { base: 70, growth: 7, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.BLAST,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Maelstrom Rhapsody',
      content: `Hysilens deploys a Zone that reduces enemy targets' ATK by <span class="text-desc">15%</span> and DEF by {{0}}%, and deals <b class="text-hsr-physical">Physical DMG</b> equal to {{1}}% of Hysilens's ATK to all enemies.
      <br />For every <span class="text-desc">1</span> instance of DoT taken by an enemy target within the Zone, Hysilens deals <b class="text-hsr-physical">Physical DoT</b> equal to {{2}}% of her ATK to them. This damage triggers at the start of each turn or after one attack by an ally target, up to <span class="text-desc">8</span> time(s). And it cannot repeatedly trigger this effect.
      <br />The Zone lasts for <span class="text-desc">3</span> turn(s) and this duration decreases by <span class="text-desc">1</span> at the start of this unit's every turn. When Hysilens gets knocked down, the Zone will also be dispelled.`,
      value: [
        { base: 15, growth: 1, style: 'curved' },
        { base: 120, growth: 8, style: 'curved' },
        { base: 32, growth: 5.28, style: 'hycilens' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: 'Sirenic Serenade',
      content: `When an ally target attacks, there is a <span class="text-desc">100%</span> <u>base chance</u> for Hysilens to inflict the hit enemy target with one of the following states: <b class="text-hsr-wind">Wind Shear</b>, <b class="text-hsr-physical">Bleed</b>, <b class="text-hsr-fire">Burn</b>, or <b class="text-hsr-lightning">Shock</b>. Priority is given to inflicting a different state.
      <br />While in the <b class="text-hsr-wind">Wind Shear</b>/<b class="text-hsr-fire">Burn</b>/<b class="text-hsr-lightning">Shock</b> state, at the start of each turn, the enemy target takes <b class="text-hsr-wind">Wind</b>/<b class="text-hsr-fire">Fire</b>/<b class="text-hsr-lightning">Lightning DoT</b> equal to {{0}}% of Hysilens's ATK for <span class="text-desc">2</span> turn(s).
      <br />While in the <b class="text-hsr-physical">Bleed</b> state, at the start of each turn, the enemy target takes <b class="text-hsr-physical">Physical DoT</b> equal to <span class="text-desc">20%</span> of their Max HP, up to {{0}}% of Hysilens's ATK, lasting for <span class="text-desc">2</span> turn(s).`,
      value: [{ base: 10, growth: 1.65, style: 'hycilens' }],
      level: talent,
      tag: AbilityTag.ST,
    },
    technique: {
      trace: 'Technique',
      title: `At Ocean's Abode`,
      content: `After using Technique, creates a Special Dimension that lasts for <span class="text-desc">20</span> seconds and automatically moves forward. Enemies within the Special Dimension enter the <b>Soulstruck</b> state. <b>Soulstruck</b> enemies will not attack ally targets and will follow the dimension while it persists.
      <br />After entering combat with <b>Soulstruck</b> enemies, there is a <span class="text-desc">100%</span> <u>base chance</u> to inflict each enemy target with <span class="text-desc">2</span> of the following states: <b class="text-hsr-wind">Wind Shear</b>/<b class="text-hsr-physical">Bleed</b>/<b class="text-hsr-fire">Burn</b>/<b class="text-hsr-lightning">Shock</b>, all of which are equivalent to those provided by Hysilens's Talent effect. Only <span class="text-desc">1</span> Dimension Effect created by allies can exist at the same time.`,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'The Gladiorum of Conquest',
      content: `At the start of combat, Hysilens deploys a Zone, equivalent to that provided by her Ultimate, lasting for <span class="text-desc">3</span> turn(s). Whenever Hysilens deploys a Zone, she recovers <span class="text-desc">1</span> Skill Point(s).`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'The Bubble of Banquets',
      content: `When Hysilens uses Ultimate, if the enemy target is currently afflicted with DoT(s), all DoTs currently applied on the target will immediately produce DMG equal to <span class="text-desc">150%</span> of their original DMG.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'The Fiddle of Pearls',
      content: `For every <span class="text-desc">10%</span> of Hysilens's Effect Hit Rate that exceeds <span class="text-desc">60%</span>, increases her DMG dealt by <span class="text-desc">15%</span>, up to a max increase of <span class="text-desc">90%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'You Ask Why Hearts Cry',
      content: `While Hysilens is on the field, the DoT dealt by ally targets is equal to <span class="text-desc">116%</span> of their original value. When Hysilens inflicts <b class="text-hsr-wind">Wind Shear</b>/<b class="text-hsr-physical">Bleed</b>/<b class="text-hsr-fire">Burn</b>/<b class="text-hsr-lightning">Shock</b> on enemies via her Talent, there is a <span class="text-desc">100%</span> <u>base chance</u> to additionally inflict the target with <span class="text-desc">1</span> instance of <b class="text-hsr-wind">Wind Shear</b>/<b class="text-hsr-physical">Bleed</b>/<b class="text-hsr-fire">Burn</b>/<b class="text-hsr-lightning">Shock</b> state that is equivalent to those from the original Talent effect and can coexist with such pre-existing states.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Tell Me Why Waves Roar High`,
      content: `While the Zone is active, the DMG Boost effect from Trace <b>The Fiddle of Pearls</b> applies to all allies.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Why Do Lights Bid Goodbye',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Lo, How Time Flows By',
      content: `While the Zone is active, reduces <b>All-Type RES</b> of all enemies by <span class="text-desc">20%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `In Ablution, I Hum and Sigh`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'When to Return From Where You Lie',
      content: `While the Zone is active, at the start of each turn or after one attack by an ally target, increases the maximum trigger count for Hysilens's <b class="text-hsr-physical">Physical DoT</b> effect to <span class="text-desc">12</span>, and increases the multiplier of the DMG dealt by <span class="text-desc">20%</span>.`,
    },
  }
}
