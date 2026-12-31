import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const dahliaText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Fiddle... Fissured Memory`,
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of The Dahlia's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Lick... Enkindled Betrayal`,
      content: `Deploys a Zone that lasts for <span class="text-desc">3</span> turn(s). This duration decreases by <span class="text-desc">1</span> at the start of The Dahlia's turn. Then, deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of The Dahlia's ATK to one designated enemy and their adjacent targets.
      <br />While the Zone lasts, increases all allies' Weakness Break Efficiency by <span class="text-desc">50%</span>. Toughness Reduction taken by enemy targets while not Weakness Broken can also be converted into Super Break DMG.`,
      value: [{ base: 80, growth: 8, style: 'curved' }],
      level: skill,
      tag: AbilityTag.BLAST,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Wallow...Entombed Ash`,
      content: `Inflicts a <b class="text-red">Wilt</b> state on all enemies, lasting for <span class="text-desc">4</span> turn(s). Then, deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of The Dahlia's ATK, which is distributed evenly across all enemies.
      <br />Enemy targets in the <b class="text-red">Wilt</b> state have their DEF reduced by {{1}}% and will be implanted with Weakness of all <b class="text-desc">Dance Partners</b>' Types.`,
      value: [
        { base: 180, growth: 12, style: 'curved' },
        { base: 8, growth: 1, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: `Who's Afraid of Constance?`,
      content: `When entering combat, The Dahlia regenerates <span class="text-desc">35</span> Energy and becomes <b class="text-desc">Dance Partner</b>s along with the teammate that triggered combat. Whenever there is no other <b class="text-desc">Dance Partner</b> on the field, this unit and the teammate with the highest Break Effect become <b class="text-desc">Dance Partner</b>s together. After a <b class="text-desc">Dance Partner</b> attacks a Weakness Broken enemy target, the Toughness Reduction from this attack will be converted into <span class="text-desc">1</span> instance of Super Break DMG at {{0}}%.
      <br />After an enemy target gets attacked by the other <b class="text-desc">Dance Partner</b>, The Dahlia launches <u>Follow-Up ATK</u> and deals <span class="text-desc">5</span> instance(s) of DMG, each dealing <b class="text-hsr-fire">Fire DMG</b> equal to {{1}}% of The Dahlia's ATK to one random enemy. After each instance of DMG dealt to a Weakness Broken enemy target, the Toughness Reduction from this DMG will be converted into <span class="text-desc">1</span> instance of Super Break DMG at {{2}}%.
      <br />This effect can only trigger once per turn. If the target is defeated before the <u>Follow-Up ATK</u> is used, it will be launched at one random enemy instead.`,
      value: [
        { base: 30, growth: 3, style: 'curved' },
        { base: 15, growth: 1.5, style: 'curved' },
        { base: 100, growth: 10, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.BOUNCE,
    },
    technique: {
      trace: 'Technique',
      title: `The Heart Makes the Finest Tomb`,
      content: `After using Technique, creates a Special Dimension that lasts for <span class="text-desc">20</span> second(s). Enemies within this dimension will not actively attack ally targets. After entering combat with enemies in the Special Dimension, The Dahlia immediately deploys her Skill's Zone, and converts the combat-triggering Toughness Reduction into <span class="text-desc">1</span> instance of Super Break DMG at <span class="text-desc">60%</span> against enemy targets that are Weakness Broken.
      <br />Only <span class="text-desc">1</span> Dimension Effect created by allies can exist at the same time.`,
      tag: AbilityTag.IMPAIR,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Yet Another Funeral`,
      content: `When entering combat, increases other characters' Break Effect by an amount equal to <span class="text-desc">24%</span> of The Dahlia's Break Effect plus <span class="text-desc">50%</span>, lasting for <span class="text-desc">1</span> turn(s). When The Dahlia receives healing or a <b class="text-indigo-300">Shield</b> provided by a teammate, this effect triggers again, lasting for <span class="text-desc">3</span> turn(s). Cannot trigger repeatedly within one turn.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Lament, Lost Soul`,
      content: `When using Talent's <u>Follow-Up ATK</u>, recovers <span class="text-desc">1</span> Skill Point for allies. For every <span class="text-desc">2</span> instance(s) of Talent's <u>Follow-Up ATK</u> used, this effect can trigger once.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Outgrow the Old, Espouse the New`,
      content: `When an ally target adds Weakness to an enemy target, increases SPD by <span class="text-desc">30%</span> for <span class="text-desc">2</span> turn(s). If a <b class="text-hsr-fire">Fire</b> ally character has implanted a Weakness when using an attack, then after the attack, additionally deals a fixed amount of <span class="text-desc">20</span> <b class="text-hsr-fire">Fire</b> Toughness Reduction to every target implanted with Weakness. Also, regenerates Energy equal to <span class="text-desc">10%</span> of Max Energy. This effect can regenerate Energy up to <span class="text-desc">50%</span> of Max Energy.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `When a Bud Readies to Bloom`,
      content: `The Super Break DMG multiplier provided by Talent to <b class="text-desc">Dance Partners</b> now applies to all ally characters, with <b class="text-desc">Dance Partners</b> additionally receiving a <span class="text-desc">40%</span> boost. After <b class="text-desc">Dance Partners</b> use an attack, additionally deals the attacked enemy targets a fixed amount of Toughness Reduction equal to <span class="text-desc">25%</span> of their Max Toughness (minimum <span class="text-desc">10</span>, maximum <span class="text-desc">300</span>). This effect can only trigger once per enemy target, and this trigger count resets after the enemy target receives a killing blow.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Fresh, Ethereal, and Beloved`,
      content: `When The Dahlia is on the field, decreases all enemies' <b>All-Type RES</b> by <span class="text-desc">20%</span>. When an enemy target enters the field, immediately inflicts <b class="text-red">Wilt</b> on them, lasting for <span class="text-desc">3</span> turn(s).`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Pity Its Petals Thin as Mist`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Pity Its Heart Gnawed by Worms`,
      content: `Increases the number of DMG instances dealt by Talent's <u>Follow-Up ATK</u> by <span class="text-desc">5</span>. Upon its use, the DMG taken by all enemy targets increases by <span class="text-desc">12%</span>, lasting for <span class="text-desc">2</span> turn(s).`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Fallen, Decayed, and Despised`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `And Yet, Always, Deathly Beautiful`,
      content: `Increases <b class="text-desc">Dance Partners</b>' Break Effect by <span class="text-desc">150%</span>. When using Talent's <u>Follow-Up ATK</u>, advances the next action of all <b class="text-desc">Dance Partners</b> by <span class="text-desc">20%</span>.`,
    },
  }
}
