import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const qingqueText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Flower Pick`,
      content: `Tosses <span class="text-desc">1</span> jade tile from the suit with the fewest tiles in hand to deal <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Qingque's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    normal_alt: {
      energy: 20,
      trace: 'Enhanced Basic ATK',
      title: `Cherry on Top!`,
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Qingque's ATK to one designated enemy, and deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{1}}% of Qingque's ATK to enemies adjacent to it.
      <br /><b>Cherry on Top!</b> cannot recover Skill Points.`,
      value: [
        { base: 120, growth: 24, style: 'linear' },
        { base: 50, growth: 10, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.BLAST,
    },
    skill: {
      trace: 'Skill',
      title: 'A Scoop of Moon',
      content: `Immediately draws <span class="text-desc">2</span> jade tile(s) and increases DMG by {{0}}% until the end of the current turn. This effect can stack up to <span class="text-desc">4</span> time(s). The turn will not end after this Skill is used.`,
      value: [{ base: 14, growth: 1.4, style: 'curved' }],
      level: skill,
      tag: AbilityTag.ENHANCE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `A Quartet? Woo-hoo!`,
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Qingque's ATK to all enemies, and obtains <span class="text-desc">4</span> jade tiles of the same suit.`,
      value: [{ base: 120, growth: 8, style: 'curved' }],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: `Celestial Jade`,
      content: `When an ally's turn starts, Qingque randomly draws <span class="text-desc">1</span> tile from <span class="text-desc">3</span> different suits and can hold up to <span class="text-desc">4</span> tiles at one time.
      <br />If Qingque starts her turn with <span class="text-desc">4</span> tiles of the same suit, she consumes all tiles to enter the <b class="text-indigo-400">Hidden Hand</b> state.
      <br />While in this state, Qingque cannot use her Skill again. At the same time, Qingque's ATK increases by {{0}}%, and her Basic ATK <b>Flower Pick</b> is enhanced, becoming <b>Cherry on Top!</b> The <b class="text-indigo-400">Hidden Hand</b> state ends after using <b>Cherry on Top!</b>.`,
      value: [{ base: 36, growth: 3.6, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: 'Game Solitaire',
      content: `After using Technique, Qingque draws <span class="text-desc">2</span> jade tile(s) when the battle starts.`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Tile Battle`,
      content: `Restores <span class="text-desc">1</span> Skill Point when using the Skill. This effect can only be triggered <span class="text-desc">1</span> time per battle.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Bide Time`,
      content: `Using the Skill increases DMG Boost effect of attacks by an extra <span class="text-desc">10%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Winning Hand`,
      content: `Qingque's SPD increases by <span class="text-desc">10%</span> for <span class="text-desc">1</span> turn after using the Enhanced Basic ATK.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Rise Through the Tiles`,
      content: `Ultimate deals <span class="text-desc">10%</span> more DMG.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Sleep on the Tiles`,
      content: `Every time <b>Draw Tile</b> is triggered, Qingque immediately regenerates <span class="text-desc">1</span> Energy.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Read Between the Tiles`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Right on the Tiles`,
      content: `After using Skill, there is a 24% <u>fixed chance</u> to gain <b class="text-violet-300">Autarky</b>, lasting until the end of the current turn.
      <br />With <b class="text-violet-300">Autarky</b>, using Basic ATK or Enhanced Basic ATK immediately launches <span class="text-desc">1</span> <u>Follow-Up ATK</u> on the same target, dealing <b class="text-hsr-quantum">Quantum DMG</b> equal to <span class="text-desc">100%</span> of Basic ATK DMG or Enhanced Basic ATK DMG.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Gambit for the Tiles`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Prevail Beyond the Tiles`,
      content: `Recovers <span class="text-desc">1</span> Skill Point after using Enhanced Basic ATK.`,
    },
  }
}
