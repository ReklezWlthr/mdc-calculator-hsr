import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const anaxaText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Pain, Brews Truth',
      content: `Deals <b class="text-hsr-wind">Wind DMG</b> equal to {{0}}% of Anaxa's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Fractal, Exiles Fallacy',
      content: `Deals <b class="text-hsr-wind">Wind DMG</b> equal to {{0}}% of Anaxa's ATK to one designated enemy and additionally deals <span class="text-desc">4</span> instance(s) of DMG. Each instance of DMG deals <b class="text-hsr-wind">Wind DMG</b> equal to {{0}}% of Anaxa's ATK to one random enemy, prioritizing Bouncing to enemy targets that have not been hit by this instance of Skill.
      <br />When used, for each attackable enemy on the field, this Skill has its DMG dealt increased by <span class="text-desc">20%</span>.`,
      value: [{ base: 35, growth: 3.5, style: 'curved' }],
      level: skill,
      tag: AbilityTag.BOUNCE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Sprouting Life Sculpts Earth',
      content: `Inflicts the <b class="text-lime-400">Sublimation</b> state on all enemies, then deals <b class="text-hsr-wind">Wind DMG</b> equal to {{0}}% of Anaxa's ATK to all enemies.
      <br />In the <b class="text-lime-400">Sublimation</b> state, the targets will be simultaneously inflicted with <b class="text-hsr-physical">Physical</b>, <b class="text-hsr-fire">Fire</b>, <b class="text-hsr-ice">Ice</b>, <b class="text-hsr-lightning">Lightning</b>, <b class="text-hsr-wind">Wind</b>, <b class="text-hsr-quantum">Quantum</b>, and <b class="text-hsr-imaginary">Imaginary</b> Weaknesses, lasting until the start of the targets' turn. If the targets do not have Control RES, they are unable to take action in the <b class="text-lime-400">Sublimation</b> state.`,
      value: [{ base: 80, growth: 8, style: 'curved' }],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: 'Tetrad Wisdom Reigns Thrice',
      content: `Each time Anaxa lands <span class="text-desc">1</span> hit on enemy targets, inflicts <span class="text-desc">1</span> Weakness of a random Type to the targets, lasting for <span class="text-desc">3</span> turn(s), with priority to the Weakness Type that the target doesn't already possess.
      <br />While Anaxa is on the field, inflicts the <b class="text-red">Qualitative Disclosure</b> state on enemy targets that have at least <span class="text-desc">5</span> different Types of Weaknesses. Anaxa deals {{0}}% increased DMG to targets afflicted with the <b class="text-red">Qualitative Disclosure</b> state. In addition, after using Basic ATK or Skill on them, unleashes <span class="text-desc">1</span> additional instance of Skill on the targets. This additional Skill does not consume any Skill Points and cannot trigger this effect again. If the target has been defeated before the additional Skill is used, it will be cast on one random enemy instead.`,
      value: [{ base: 18, growth: 1.2, style: 'curved' }],
      level: talent,
      tag: AbilityTag.IMPAIR,
    },
    technique: {
      trace: 'Technique',
      title: 'Pupil of Prism',
      content: `After using Technique, inflicts the Terrified state on enemies in a set area. Terrified enemies will flee in a direction away from Anaxa for <span class="text-desc">10</span> second(s). When allies enter combat via actively attacking a Terrified enemy, it will always be considered as entering battle via attacking a Weakness. After entering battle, Anaxa applies <span class="text-desc">1</span> Weakness of the attacker's Type to every enemy target, lasting for <span class="text-desc">3</span> turn(s).`,
      tag: AbilityTag.IMPAIR,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Roaming Signifier',
      content: `When using Basic ATK, additionally regenerates <span class="text-desc">10</span> Energy.
      <br />At the start of the turn, if there are no enemy targets in the <b class="text-red">Qualitative Disclosure</b> state, immediately regenerates <span class="text-desc">30</span> Energy.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Imperative Hiatus',
      content: `Based on the number of Erudition characters in the team, one of the following effects will be triggered in the current battle:
      <br /><span class="text-desc">1</span> character: Increases Anaxa's CRIT DMG by <span class="text-desc">140%</span>.
      <br />At least <span class="text-desc">2</span> characters: Increases DMG dealt by all allies by <span class="text-desc">50%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Qualitative Shift',
      content: `For every <span class="text-desc">1</span> different Weakness Type an enemy target has, the DMG that Anaxa deals to that target ignores <span class="text-desc">4%</span> of their DEF. Up to a max of <span class="text-desc">7</span> Weakness Types can be taken into account for this effect.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Stars, Hidden by Magician`,
      content: `After using Skill for the first time, recovers <span class="text-desc">1</span> Skill Point(s). When using Skill to hit enemy targets, decreases the targets' DEF by <span class="text-desc">16%</span>, lasting for <span class="text-desc">2</span> turn(s).`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Soul, True to History`,
      content: `When enemy targets enter the battlefield, triggers <span class="text-desc">1</span> instance of the Talent's Weakness Implant effect, and reduces their All-Type RES by <span class="text-desc">20%</span>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Pupil, Etched into Cosmos',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Blaze, Plunged to Canyon',
      content: `When using Skill, increases ATK by <span class="text-desc">30%</span>, lasting for <span class="text-desc">2</span> turn(s). This effect can stack up to <span class="text-desc">2</span> time(s).`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: 'Embryo, Set Beyond Vortex',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Everything Is in Everything',
      content: `The DMG dealt by Anaxa is <span class="text-desc">130%</span> of the original DMG. The <span class="text-desc">2</span> effects in the Trace <b>Imperative Hiatus</b> will be triggered directly and will no longer depend on the number of Erudition characters in the team.`,
    },
  }
}
