import { effect } from '@src/domain/stats'
import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const sparkleBText = (level: ITalentLevel): ITalent => {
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
      content: `Increases the CRIT DMG of a single target ally by {{0}}% of Sparkle's CRIT DMG plus {{1}}%, lasting for <span class="text-desc">1</span> turn(s). And at the same time, <u>Advances Forward</u> this ally's action by <span class="text-desc">50%</span>.
      <br />When Sparkle uses this ability on herself, the <u>Action Advance</u> effect will not trigger.`,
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
      content: `Recovers <span class="text-desc">4</span> Skill Points for the team and grants all allies <b class="text-hsr-quantum">Cipher</b>. For allies with <b class="text-hsr-quantum">Cipher</b>, each stack of the DMG Boost effect provided by Sparkle's Talent additionally increases by {{0}}%, lasting for <span class="text-desc">2</span> turns.`,
      value: [{ base: 6, growth: 0.4, style: 'curved' }],
      level: ult,
      tag: AbilityTag.SUPPORT,
    },
    talent: {
      trace: 'Talent',
      title: 'Red Herring',
      content: `While Sparkle is on the battlefield, additionally increases the max number of Skill Points by <span class="text-desc">2</span>. Whenever an ally consumes <span class="text-desc">1</span> Skill Point, all allies' DMG dealt increases by {{0}}%. This effect lasts for <span class="text-desc">2</span> turn(s) and can stack up to <span class="text-desc">3</span> time(s).`,
      value: [{ base: 3, growth: 0.3, style: 'curved' }],
      level: talent,
      tag: AbilityTag.SUPPORT,
    },
    technique: {
      trace: 'Technique',
      title: 'Unreliable Narrator',
      content: `After using Technique, grants all allies Misdirect for <span class="text-desc">20</span> seconds. Characters with Misdirect will not be detected by enemies, and entering combat in the Misdirect state recovers <span class="text-desc">3</span> Skill Point(s) for the team.`,
      tag: AbilityTag.SUPPORT,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'Almanac',
      content: `When using Basic ATK, additionally regenerates <span class="text-desc">10</span> Energy.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Artificial Flower',
      content: `The CRIT DMG Boost effect provided by the Skill will be extended until the start of the target's next turn.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Nocturne',
      content: `Increases all allies' ATK by <span class="text-desc">15%</span>. When there are <span class="text-desc">1/2/3</span> <b class="text-hsr-quantum">Quantum</b>-Type allies in the team, additionally increases <b class="text-hsr-quantum">Quantum</b>-Type allies' ATK by <span class="text-desc">5%/15%/30%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Suspension of Disbelief',
      content: `The <b class="text-hsr-quantum">Cipher</b> effect granted by the Ultimate lasts for <span class="text-desc">1</span> extra turn. All allies with <b class="text-hsr-quantum">Cipher</b> have their ATK increased by <span class="text-desc">40%</span>.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: 'Purely Fictitious',
      content: `Every stack of the Talent's effect allows allies to additionally ignore <span class="text-desc">8%</span> of the target's DEF when dealing DMG.`,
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
