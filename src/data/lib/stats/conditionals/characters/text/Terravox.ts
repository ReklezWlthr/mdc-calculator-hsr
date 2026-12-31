import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const terravoxText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Aegis Vitae`,
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Dan Heng • Permansor Terrae's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Terra Omnibus`,
      content: `Designates one ally character as the <b class="text-desc">Bondmate</b> and provides all allies with a <b class="text-indigo-300">Shield</b> that can offset DMG equal to {{0}}% of Dan Heng • Permansor Terrae's ATK plus {{1}} for <span class="text-desc">3</span> turn(s). When repeatedly receiving Dan Heng • Permansor Terrae's <b class="text-indigo-300">Shield</b>, can stack the <b class="text-indigo-300">Shield</b> Effect, but it will not exceed <span class="text-desc">300%</span> of the current <b class="text-indigo-300">Shield</b> provided by Skill.
      <br /><b class="text-desc">Bondmate</b> only applies to the most recent target of Dan Heng • Permansor Terrae's Skill.`,
      value: [
        { base: 14, growth: 0.75, style: 'heal' },
        { base: 100, growth: 60, style: 'flat' },
      ],
      level: skill,
      tag: AbilityTag.DEFENSE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `A Dragon's Zenith Knows No Rue`,
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Dan Heng • Permansor Terrae's ATK to all enemies, and provides a <b class="text-indigo-300">Shield</b> to all allies that can offset DMG equal to {{1}}% of Dan Heng • Permansor Terrae's ATK plus {{2}}, lasting for <span class="text-desc">3</span> turn(s). When repeatedly receiving Dan Heng • Permansor Terrae's <b class="text-indigo-300">Shield</b>, can stack the <b class="text-indigo-300">Shield</b> Effect, but it will not exceed <span class="text-desc">300%</span> of the current <b class="text-indigo-300">Shield</b> provided by Skill.
      <br /><b class="text-hsr-physical">Souldragon</b> becomes enhanced. When <b class="text-hsr-physical">Souldragon</b> takes action, launches <u>Follow-Up ATK</u>, dealing <b class="text-hsr-physical">Physical DMG</b> to all enemies equal to {{3}}% of Dan Heng • Permansor Terrae's ATK and <b>Additional DMG</b> of the <b class="text-desc">Bondmate</b>'s Type to all enemies equal to {{3}}% of the <b class="text-desc">Bondmate</b>'s ATK. The enhancement lasts for <span class="text-desc">2</span> <b class="text-hsr-physical">Souldragon</b> action(s).`,
      value: [
        { base: 150, growth: 15, style: 'curved' },
        { base: 14, growth: 0.75, style: 'heal' },
        { base: 100, growth: 60, style: 'flat' },
        { base: 40, growth: 4, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: 'Talent',
      title: `Of Virtue, Forms Unfold`,
      content: `When an ally character becomes the <b class="text-desc">Bondmate</b>, Dan Heng • Permansor Terrae summons <b class="text-hsr-physical">Souldragon</b> for them, which has an initial SPD of <span class="text-desc">165</span>.
      <br />When <b class="text-hsr-physical">Souldragon</b> takes action, dispels <span class="text-desc">1</span> debuff(s) from all allies and provides a <b class="text-indigo-300">Shield</b> that can offset DMG equal to {{0}}% of Dan Heng • Permansor Terrae's ATK plus {{1}} for <span class="text-desc">3</span> turn(s). The <b class="text-indigo-300">Shield</b> Effect provided by Dan Heng • Permansor Terrae and <b class="text-hsr-physical">Souldragon</b> can be stacked, but it will not exceed <span class="text-desc">300%</span> of the <b class="text-indigo-300">Shield</b> provided by Dan Heng • Permansor Terrae's Skill.
      <br />When Dan Heng • Permansor Terrae or the <b class="text-desc">Bondmate</b> is knocked down, <b class="text-hsr-physical">Souldragon</b> disappears.`,
      value: [
        { base: 7, growth: 0.375, style: 'heal' },
        { base: 50, growth: 30, style: 'flat' },
      ],
      level: talent,
      tag: AbilityTag.DEFENSE,
    },
    technique: {
      trace: 'Technique',
      title: `Earthrend`,
      content: `After using Technique, gains <b class="text-desc">Bondmate</b> and inflict Daze on enemies within a certain area for <span class="text-desc">10</span> second(s). Dazed enemies will not actively attack ally targets.
      <br />When switching the active character, <b class="text-desc">Bondmate</b> transfers to the current active character. At the start of the next battle, automatically uses Skill <span class="text-desc">1</span> time on the character with <b class="text-desc">Bondmate</b> without consuming any Skill Points.`,
      tag: AbilityTag.IMPAIR,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Empyreanity`,
      content: `When using Skill, increases ATK for the target who has become <b class="text-desc">Bondmate</b> by an amount equal to <span class="text-desc">15%</span> of Dan Heng • Permansor Terrae's ATK.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Sylvanity`,
      content: `When combat starts, Dan Heng • Permansor Terrae advances action by <span class="text-desc">40%</span>. When the <b class="text-desc">Bondmate</b> uses an attack, Dan Heng • Permansor Terrae regenerates <span class="text-desc">6</span> Energy and <b class="text-hsr-physical">Souldragon</b> advances action by <span class="text-desc">15%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Sublimity`,
      content: `When <b class="text-hsr-physical">Souldragon</b> takes action, additionally provides a <b class="text-indigo-300">Shield</b> that can offset DMG equal to <span class="text-desc">5%</span> of Dan Heng • Permansor Terrae's ATK plus <span class="text-desc">100</span> to the ally target whose current <b class="text-indigo-300">Shield</b> Effect is the lowest. When repeatedly receiving Dan Heng • Permansor Terrae's <b class="text-indigo-300">Shield</b>, can stack the <b class="text-indigo-300">Shield</b> Effect, but it will not exceed <span class="text-desc">300%</span> of the current <b class="text-indigo-300">Shield</b> provided by Skill. When the enhanced <b class="text-hsr-physical">Souldragon</b> takes action, additionally deals <span class="text-desc">1</span> instance of <b>Additional DMG</b> of the <b class="text-desc">Bondmate</b>'s Type to the one enemy target whose current HP is the highest, equal to <span class="text-desc">40%</span> of the <b class="text-desc">Bondmate</b>'s ATK.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Shed Scales of Old`,
      content: `When Dan Heng • Permansor Terrae uses Ultimate, recovers <span class="text-desc">1</span> Skill Point(s) and increases the <b class="text-desc">Bondmate</b>'s <b>All-Type RES PEN</b> by <span class="text-desc">18%</span>, lasting for <span class="text-desc">3</span> turn(s).`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Watch Trails to Blaze`,
      content: `Additionally increases the number of actions for the enhanced Souldragon from Ultimate by <span class="text-desc">2</span>. After Dan Heng • Permansor Terrae uses Ultimate, <b class="text-hsr-physical">Souldragon</b> advances action by <span class="text-desc">100%</span>. When the enhanced <b class="text-hsr-physical">Souldragon</b> takes action, the <b>Additional DMG</b> dealt by the <b class="text-desc">Bondmate</b> becomes <span class="text-desc">200%</span> of its original DMG, and the <b class="text-indigo-300">Shield</b> Effect provided in this instance becomes <span class="text-desc">200%</span> of its original <b class="text-indigo-300">Shield</b> Effect.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Bear Weight of Worlds`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `By Oath, This Vessel Is I`,
      content: `Reduces the DMG taken by the <b class="text-desc">Bondmate</b> by <span class="text-desc">20%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `The Path of Permanence Sweeps Far`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `One Dream to Enfold All Wilds`,
      content: `When the <b class="text-desc">Bondmate</b> is on the field, increases the DMG taken by all enemies by <span class="text-desc">20%</span>. When the <b class="text-desc">Bondmate</b> deals DMG, ignores <span class="text-desc">12%</span> of the enemy targets' DEF. When Dan Heng • Permansor Terrae uses Ultimate, the <b class="text-desc">Bondmate</b> will deal <b>Additional DMG</b> of the Bondmate's Type to all enemies, equal to <span class="text-desc">330%</span> of the <b class="text-desc">Bondmate</b>'s ATK.`,
    },
  }
}
