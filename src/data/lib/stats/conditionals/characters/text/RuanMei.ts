import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const ruanMeiText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Threading Fragrance`,
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Ruan Mei's ATK to one designated enemy target.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `String Sings Slow Swirls`,
      content: `After using her Skill, Ruan Mei gains <b class="text-hsr-ice">Overtone</b>, lasting for <span class="text-desc">3</span> turn(s). This duration decreases by <span class="text-desc">1</span> at the start of Ruan Mei's every turn. When Ruan Mei has <b class="text-hsr-ice">Overtone</b>, all allies' DMG increases by {{0}}% and Weakness Break Efficiency increases by <span class="text-desc">50%</span>.`,
      value: [{ base: 16, growth: 1.6, style: 'curved' }],
      level: skill,
      tag: AbilityTag.SUPPORT,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Petals to Stream, Repose in Dream`,
      content: `Ruan Mei deploys a Zone that lasts for <span class="text-desc">2</span> turns. The Zone's duration decreases by <span class="text-desc">1</span> at the start of her turn.
      <br />While inside the Zone, all allies' All-Type RES PEN increases by {{0}}% and their attacks apply <b class="text-red">Thanatoplum Rebloom</b> to the enemies hit.
      <br />When these enemies attempt to recover from Weakness Break, <b class="text-red">Thanatoplum Rebloom</b> is triggered, extending the duration of their Weakness Break, delaying their action by an amount equal to <span class="text-desc">20%</span> of Ruan Mei's Break Effect plus <span class="text-desc">10%</span>, and dealing Break DMG equal to {{1}}% of Ruan Mei's <b class="text-hsr-ice">Ice Break DMG</b>.
      <br />Enemy targets cannot have <b class="text-red">Thanatoplum Rebloom</b> re-applied to them until they recover from Weakness Break.`,
      value: [
        { base: 15, growth: 1, style: 'curved' },
        { base: 30, growth: 2, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.SUPPORT,
    },
    talent: {
      trace: 'Talent',
      title: `Somatotypical Helix`,
      content: `Increases SPD by {{0}}% for all teammates (i.e., excluding this unit). When allies Break an enemy target's Weakness, Ruan Mei deals to this enemy target Break DMG equal to {{1}}% of her <b class="text-hsr-ice">Ice Break DMG</b>.`,
      value: [
        { base: 8, growth: 0.2, style: 'curved' },
        { base: 60, growth: 6, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.SUPPORT,
    },
    technique: {
      trace: 'Technique',
      title: `Silken Serenade`,
      content: `After using the Technique, gains <b class="text-indigo-300">Silken Serenade</b>. At the start of the next battle, automatically triggers the Skill for <span class="text-desc">1</span> time(s) without consuming Skill Points.
      <br />In Simulated Universe or Divergent Universe, when Ruan Mei has <b class="text-indigo-300">Silken Serenade</b>, the team actively attacking enemies will always be regarded as attacking their Weakness to enter combat, and this attack can reduce all enemies' Toughness regardless of Weakness types. When breaking Weakness, triggers Weakness Break Effect corresponding to the attacker's Type. For every Blessing in possession (up to a max of <span class="text-desc">20</span> Blessings will be taken into account), additionally increases the Toughness Reduction of this attack by <span class="text-desc">100%</span>. After breaking an enemy target's Weakness, additionally deals to the enemy target Break DMG equal to <span class="text-desc">100%</span> of Ruan Mei's <b class="text-hsr-ice">Ice Break DMG</b>.`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Inert Respiration`,
      content: `Increases Break Effect by <span class="text-desc">20%</span> for all allies.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Days Wane, Thoughts Wax`,
      content: `Ruan Mei regenerates <span class="text-desc">5</span> Energy at the start of her turn.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Candle Lights on Still Waters`,
      content: `In battle, for every <span class="text-desc">10%</span> of Ruan Mei's Break Effect that exceeds <span class="text-desc">120%</span>, her Skill additionally increases allies' DMG by <span class="text-desc">6%</span>, up to a maximum of <span class="text-desc">36%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Neuronic Embroidery`,
      content: `While the Ultimate's Zone is deployed, the DMG dealt by all allies ignores <span class="text-desc">20%</span> of the target's DEF.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Reedside Promenade`,
      content: `While Ruan Mei is on the field, all allies increase their ATK by <span class="text-desc">40%</span> when dealing DMG to enemies that are Weakness Broken.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Viridescent Pirouette`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Chatoyant Éclat`,
      content: `When an enemy target's Weakness is Broken, Ruan Mei's Break Effect increases by <span class="text-desc">100%</span> for <span class="text-desc">3</span> turn(s).`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Languid Barrette`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Sash Cascade`,
      content: `Extends the duration of the Ultimate's Zone by <span class="text-desc">1</span> turn(s). The Talent's Break DMG multiplier additionally increases by <span class="text-desc">200%</span>.`,
    },
  }
}
