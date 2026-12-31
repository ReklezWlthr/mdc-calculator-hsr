import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const rappaText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Ninjutsu: Rise Above Tumbles`,
      content: `Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Rappa's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    normal_alt: {
      energy: 20,
      trace: 'Enhanced Basic ATK',
      title: `Ningu: Demonbane Petalblade`,
      content: `Launches <b>Ningu: Demonbane Petalblade</b>. The first <span class="text-desc">2</span> hits deal <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Rappa's ATK to one designated enemy and <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{1}}% of Rappa's ATK to adjacent targets, and the <span class="text-desc">3rd</span> hit deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{2}}% of Rappa's ATK to all enemies.
      <br />Enhanced Basic ATK will not recover Skill Points. Attacking enemies that don't have <b class="text-hsr-imaginary">Imaginary</b> Weakness can also reduce Toughness, whose effect is equal to <span class="text-desc">50%</span> of the original Toughness Reduction. When Breaking Weakness, triggers the <b class="text-hsr-imaginary">Imaginary</b> Weakness Break effect.
      <br /><b class="text-violet-400">Finality: Contra-Break</b>: This ability's CRIT DMG increases by {{3}}%. The first <span class="text-desc">2</span> hits deal Rappa's {{4}}% <b class="text-hsr-imaginary">Imaginary</b> <b class="text-violet-400">Contra-Break DMG</b> to one designated enemy instead, and deal Rappa's {{5}}% <b class="text-hsr-imaginary">Imaginary</b> <b class="text-violet-400">Contra-Break DMG</b> to adjacent targets. The <span class="text-desc">3rd</span> hit deals Rappa's {{4}}% <b class="text-hsr-imaginary">Imaginary</b> <b class="text-violet-400">Contra-Break DMG</b> to all enemies instead.`,
      value: [
        { base: 60, growth: 8, style: 'linear' },
        { base: 30, growth: 4, style: 'linear' },
        { base: 60, growth: 8, style: 'linear' },
        { base: 30, growth: 6, style: 'linear' },
        { base: 150, growth: 10, style: 'linear' },
        { base: 120, growth: 8, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.BLAST,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Ninja Strike: Rooted Resolute`,
      content: `Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Rappa's ATK to all enemies.`,
      value: [{ base: 60, growth: 6, style: 'curved' }],
      level: skill,
      tag: AbilityTag.AOE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Nindō Supreme: Lovedeep`,
      content: `Enters the <b class="text-amber-500">Sealform</b> state, immediately gains <span class="text-desc">1</span> extra turn, obtains <span class="text-desc">3</span> points of <b class="text-hsr-imaginary">Chroma Ink</b>, and increases Weakness Break Efficiency by <span class="text-desc">50%</span> and Break Effect by {{0}}%.
      <br />While in the <b class="text-amber-500">Sealform</b> state, Basic ATK is enhanced, and Skill and Ultimate cannot be used. After using Enhanced Basic ATK, consumes <span class="text-desc">1</span> point of <b class="text-hsr-imaginary">Chroma Ink</b>. When <b class="text-hsr-imaginary">Chroma Ink</b> is depleted, exits the <b class="text-amber-500">Sealform</b> state.`,
      value: [{ base: 10, growth: 2, style: 'curved' }],
      level: ult,
      tag: AbilityTag.ENHANCE,
    },
    talent: {
      trace: 'Talent',
      title: `Ninja Tech: Endurance Gauge`,
      content: `Each time an enemy target is Weakness Broken, Rappa gains <span class="text-desc">1</span> <b>Charge</b>, up to a max of <span class="text-desc">20</span> <b>Charge</b>. When Rappa next uses the third hit of <b>Ningu: Demonbane Petalblade</b>, additionally deals Break DMG equal to {{0}}% of her <b class="text-hsr-imaginary">Imaginary Break DMG</b> to all enemies. This DMG can ignore Weakness Type to reduce Toughness by <span class="text-desc">2</span>, and consumes all <b>Charge</b>. Each <b>Charge</b> increases this instance of Break DMG multiplier by {{0}}% and increases the Toughness Reduction that ignores Weakness Type by <span class="text-desc">1</span>. When Breaking Weakness, triggers the <b class="text-hsr-imaginary">Imaginary</b> Weakness Break effect.
      <br />For every <span class="text-desc">1</span> <b>Charge</b> Rappa gains, her Break Effect increases by {{1}}% and she gains a {{2}}% <b class="text-violet-400">Contra-Break DMG</b> Boost, stacking up to <span class="text-desc">15</span> times. <b>Charge</b> gained when it is maxed can still be stacked.
      <br /><b class="text-violet-400">Finality: Contra-Break</b>: When using the first hit of the Enhanced Basic ATK <b>Ningu: Demonbane Petalblade</b>, immediately gains <span class="text-desc">3</span> <b>Charge</b>.`,
      value: [
        { base: 50, growth: 5, style: 'curved' },
        { base: 2, growth: 0.2, style: 'curved' },
        { base: 1, growth: 0.1, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.BLAST,
    },
    talent_alt: {
      trace: 'Talent - Finality',
      title: `Coda Amplification: Ninjutsu Seal`,
      content: `During <b class="text-finality">Finality Chorus</b>, Rappa enters the <b class="text-violet-400">Finality: Contra-Break</b> state, and Break DMG dealt by this unit is upgraded to <b class="text-violet-400">Contra-Break DMG</b>.`,
      value: [],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: `Ninja Dash: By Leaps and Bounds`,
      content: `After using Technique, enters the <b class="text-orange-300">Graffiti</b> state for <span class="text-desc">20</span> seconds. While in the <b class="text-orange-300">Graffiti</b> state, moves forward rapidly for a set distance and attacks any enemies touched. During the rapid movement, can block all enemies' attacks. Using an attack in the <b class="text-orange-300">Graffiti</b> state can end the state's duration early. After entering combat via attacking enemies, deals <span class="text-desc">30</span> Toughness Reduction regardless of Weakness Type and Break DMG equal to <span class="text-desc">200%</span> of Rappa's <b class="text-hsr-imaginary">Imaginary Break DMG</b> to each enemy target, and deals Break DMG equal to <span class="text-desc">180%</span> of Rappa's <b class="text-hsr-imaginary">Imaginary Break DMG</b> to adjacent targets. At the same time, this unit regenerates <span class="text-desc">10</span> Energy.`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Ninjutsu Inscription: Sky High`,
      content: `When the Weakness of an Elite enemy target or higher is broken, Rappa additionally gains <span class="text-desc">2</span> point(s) of <b>Charge</b> and regenerates <span class="text-desc">10</span> Energy.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Ninjutsu Inscription: Sea Echo`,
      content: `While in the <b class="text-amber-500">Sealform</b> state, Rappa's CRIT Rate increases by <span class="text-desc">50%</span> and CRIT DMG increases by <span class="text-desc">60%</span>. After using Enhanced Basic ATK to deal DMG to a Weakness Broken enemy target, converts the Toughness Reduction from this instance of DMG to <span class="text-desc">1</span> instance of <span class="text-desc">60%</span> Super Break DMG.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Ninjutsu Inscription: Withered Leaf`,
      content: `When an enemy target is Weakness Broken or Contra-Toughness triggers <b class="text-violet-400">Contra-Break</b>, the Break DMG they receive increases by <span class="text-desc">10%</span>, lasting for <span class="text-desc">2</span> turn(s).`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Returned Is the Revenant With No Ferry Toll`,
      content: `During the <b class="text-amber-500">Sealform</b> state entered by using Ultimate, DMG dealt by Rappa ignores <span class="text-desc">20%</span> of the targets' DEF. After exiting the <b class="text-amber-500">Sealform</b> state, regenerates <span class="text-desc">20</span> Energy.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Free Is the Mind Enlightened by Haikus`,
      content: `The Enhanced Basic ATK's first <span class="text-desc">2</span> hits have their Toughness Reduction against the one designated enemy increased by <span class="text-desc">50%</span>. When Rappa enters <b class="text-violet-400">Finality: Contra-Break</b> state, immediately gains <span class="text-desc">5</span> <b>Charge</b>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Many Are the Shrines That Repel No Hell`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Lost Is the Nindō Devoured by Time`,
      content: `While in the <b class="text-amber-500">Sealform</b> state, increases all allies' SPD by <span class="text-desc">12%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Steady Is the Ranger With Unerring Arrows`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Righteous Is the Wrath That Spares No Evil`,
      content: `When battle starts, Rappa gains <span class="text-desc">5</span> point(s) of her Talent's <b>Charge</b>, and its upper limit increases by <span class="text-desc">5</span> point(s). After launching the third hit of <b>Ningu: Demonbane Petalblade</b>, gains <span class="text-desc">5</span> point(s) of <b>Charge</b>.`,
    },
  }
}
