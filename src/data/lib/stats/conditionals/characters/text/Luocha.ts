import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const luochaText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Thorns of the Abyss',
      content: `Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Luocha's ATK to a single enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Prayer of Abyss Flower',
      content: `After using his Skill, Luocha immediately restores the target ally's HP equal to {{0}}% of Luocha's ATK plus {{1}}. Meanwhile, Luocha gains <span class="text-desc">1</span> stack of <b class="text-amber-200">Abyss Flower</b>.
      <br />When any ally's HP percentage drops to <span class="text-desc">50%</span> or lower, an effect equivalent to Luocha's Skill will immediately be triggered and applied to this ally for one time (without consuming Skill Points). This effect can be triggered again after <span class="text-desc">2</span> turn(s).`,
      value: [
        { base: 40, growth: 2.5, style: 'heal' },
        { base: 200, growth: 120, style: 'flat' },
      ],
      level: skill,
      tag: AbilityTag.RESTORE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Death Wish',
      content: `Removes <span class="text-desc">1</span> buff(s) from all enemies and deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Luocha's ATK to all enemies. Concurrently, Luocha gains <span class="text-desc">1</span> stack of <b class="text-amber-200">Abyss Flower</b>.
      <br />After this attack, if the Zone is active, additionally restores all allies' HP by an amount equal to {{1}}% of Luocha's ATK plus {{2}}.`,
      value: [
        { base: 120, growth: 8, style: 'curved' },
        { base: 14, growth: 1.4, style: 'curved' },
        { base: 120, growth: 15, style: 'heal' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: 'Cycle of Life',
      content: `<b class="text-amber-200">Abyss Flower</b> can stack up to <span class="text-desc">4</span> times. When the Zone is not active and when <b class="text-amber-200">Abyss Flower</b> reaches <span class="text-desc">2</span> stacks, Luocha consumes <span class="text-desc">2</span> stacks of <b class="text-amber-200">Abyss Flower</b> to deploy a Zone. <b class="text-amber-200">Abyss Flower</b> can still be gained while the Zone is active. When the Zone ends, if <b class="text-amber-200">Abyss Flower</b> has <span class="text-desc">2</span> or more stacks, consumes <span class="text-desc">2</span> stacks of <b class="text-amber-200">Abyss Flower</b> to redeploy the Zone.
      <br />When any enemy in the Zone is attacked by an ally, the attacking ally's HP is immediately restored by an amount equal to {{0}}% of Luocha's ATK plus {{1}}.
      <br />The <b>Field</b>'s effect lasts for <span class="text-desc">2</span> turns. When Luocha is knocked down, the <b>Field</b> will be dispelled.
      <br /><b>Contra-Time Overture</b>: Increases the SPD of the first character in the current team by <span class="text-desc">20%</span> and their ATK by <span class="text-desc">30%</span> for <span class="text-desc">1</span> turn. Then, triggers an effect equivalent to his Skill <span class="text-desc">1</span> time on the ally character with the lowest HP percentage. This trigger does not consume Skill Points.`,
      value: [
        { base: 12, growth: 0.75, style: 'heal' },
        { base: 60, growth: 36, style: 'flat' },
      ],
      level: talent,
      tag: AbilityTag.RESTORE,
    },
    talent_alt: {
      trace: 'Talent - Finality',
      title: `Coda Amplification: Censer-Sealed Malady`,
      content: `During <b class="text-finality">Finality Chorus</b>, Luocha enters the <b class="text-indigo-300">Finality: Contra-Time</b> state, and Direct DMG dealt is upgraded to <b class="text-indigo-300">Contra-Time DMG</b>.
      <br />
      <br />When <b class="text-finality">Finality Chorus</b> begins, triggers this unit's <b>Contra-Time Overture</b> effect.`,
      value: [],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: 'Mercy of a Fool',
      content: `After the Technique is used, the Talent will be immediately triggered at the start of the next battle.`,
      tag: AbilityTag.RESTORE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Cleansing Revival',
      content: `When the Skill's effect is triggered, removes all debuffs from a target ally.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Sanctified',
      content: `Any enemy target in the Zone has their ATK reduced by <span class="text-desc">20%</span>. When any enemy in the <b>Field</b> is attacked by an ally, all allies (except the attacker) restore HP equal to <span class="text-desc">7%</span> of Luocha's ATK plus <span class="text-desc">93</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Through the Valley',
      content: `The chance to resist Crowd Control debuffs increases by <span class="text-desc">70%</span>. Increases teammates' chance to resist Crowd Control debuffs by <span class="text-desc">40%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Ablution of the Quick',
      content: `While the Zone is active, ATK of all allies increases by <span class="text-desc">20%</span>.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: 'Bestowal From the Pure',
      content: `When his Skill is triggered, if the target ally's HP is lower than <span class="text-desc">50%</span>, Luocha's Outgoing Healing increases by <span class="text-desc">30%</span>. If the target ally's HP is at <span class="text-desc">50%</span> or higher, the ally receives a <b class="text-indigo-300">Shield</b> that can absorb DMG equal to <span class="text-desc">10%</span> of Luocha's ATK plus <span class="text-desc">240</span>, lasting for <span class="text-desc">2</span> turns.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Surveyal by the Fool',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Heavy Lies the Crown',
      content: `When Luocha's Zone is active, enemies become Weakened and deal <span class="text-desc">12%</span> less DMG.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Cicatrix 'Neath the Pain`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Reunion With the Dust',
      content: `When Ultimate is used, there is a <span class="text-desc">100%</span> <u>fixed chance</u> to reduce all enemies' <b>All-Type RES</b> by <span class="text-desc">20%</span> for <span class="text-desc">2</span> turn(s).`,
    },
  }
}
