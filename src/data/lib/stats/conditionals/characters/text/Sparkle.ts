import { effect } from '@src/domain/stats'
import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const sparkleText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Monodrama',
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Sparkle's ATK to one designated enemy target.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Dreamdiver',
      content: `Increases the CRIT DMG of a designated ally by {{0}}% of Sparkle's CRIT DMG plus {{1}}%, lasting for <span class="text-desc">1</span> turn(s). And at the same time, advances this ally's action by <span class="text-desc">50%</span>.
      <br />When Sparkle uses this ability on herself, the Action Advance effect will not trigger.`,
      value: [
        { base: 12, growth: 1.2, style: 'curved' },
        { base: 27, growth: 1.8, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.SUPPORT,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'The Hero with a Thousand Faces',
      content: `Recovers <span class="text-desc">6</span> Skill Points for the team. If Skill Points overflow during recovery, overflowing Skill Points are recorded up to <span class="text-desc">10</span> point(s). When an ally character's turn ends, if the team has fewer Skill Points than the maximum, Sparkle consumes the recorded value to recover Skill Points for the team, until the limit is reached. Then, grants all allies <b class="text-hsr-quantum">Cipher</b>. For ally targets with <b class="text-hsr-quantum">Cipher</b>, each stack of Boost of DMG taken by enemies effect provided by Sparkle's Talent additionally increases by {{0}}%, lasting for <span class="text-desc">3</span> turns.`,
      value: [{ base: 3.6, growth: 0.24, style: 'curved' }],
      level: ult,
      tag: AbilityTag.SUPPORT,
    },
    talent: {
      trace: 'Talent',
      title: 'Red Herring',
      content: `While Sparkle is on the field, additionally increases the max number of Skill Points by <span class="text-desc">2</span>. Whenever an ally consumes <span class="text-desc">1</span> Skill Point, Sparkle gains <span class="text-desc">1</span> stack of <b class="true">Figment</b>, with each stack increasing all enemies' DMG received by {{0}}%. This effect lasts for <span class="text-desc">2</span> turn(s) and can stack up to <span class="text-desc">3</span> time(s).`,
      value: [{ base: 2, growth: 0.2, style: 'curved' }],
      level: talent,
      tag: AbilityTag.SUPPORT,
    },
    technique: {
      trace: 'Technique',
      title: 'Unreliable Narrator',
      content: `Using the Technique grants all allies Misdirect for <span class="text-desc">20</span> seconds. Characters with Misdirect will not be detected by enemies, and entering battle in the Misdirect state recovers <span class="text-desc">3</span> Skill Point(s) for the team and regenerates <span class="text-desc">20</span> Energy for Sparkle.`,
      tag: AbilityTag.SUPPORT,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Almanac',
      content: `Using Basic ATK additionally regenerates <span class="text-desc">10</span> Energy. When an ally character who possesses the CRIT DMG Boost effect provided by the Skill consumes Skill Points, Sparkle additionally regenerates <span class="text-desc">1</span> Energy.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Artificial Flower',
      content: `If an ally character consumes <span class="text-desc">3</span> or more Skill Points in a single turn, Sparkle's next Skill usage will not consume Skill Points.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Nocturne',
      content: `Increases ATK for all allies by <span class="text-desc">45%</span>. When an ally character possesses the CRIT DMG Boost effect provided by the Skill, their <b>All-Type RES PEN</b> increases by <span class="text-desc">10%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Suspension of Disbelief',
      content: `Increases the ATK of ally targets with <b class="text-hsr-quantum">Cipher</b> by <span class="text-desc">40%</span>. When the battle starts or when using Skill, increases Sparkle's SPD by <span class="text-desc">15%</span>, lasting for <span class="text-desc">2</span> turn(s).`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: 'Purely Fictitious',
      content: `Each stack of the Talent additionally reduces the enemy target's DEF by <span class="text-desc">10%</span>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Pipedream',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Flitting Phantasm',
      content: `The Ultimate recovers <span class="text-desc">1</span> more Skill Point. The Talent additionally increases the Max Skill Points by <span class="text-desc">1</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: 'Parallax Truth',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Narrative Polysemy',
      content: `The CRIT DMG Boost effect provided by the Skill additionally increases by an amount equal to <span class="text-desc">30%</span> of Sparkle's CRIT DMG. When Sparkle uses Skill, her Skill's CRIT DMG Boost effect will apply to all teammates with <b class="text-hsr-quantum">Cipher</b>. When Sparkle uses her Ultimate, any single ally who benefits from her Skill's CRIT DMG Boost will spread that effect to teammates with <b class="text-hsr-quantum">Cipher</b>.`,
    },
  }
}
