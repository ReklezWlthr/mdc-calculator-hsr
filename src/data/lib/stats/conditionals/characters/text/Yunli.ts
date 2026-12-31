import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const yunliText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Galespin Summersault`,
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Yunli's ATK to one designated enemy target.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Bladeborne Quake`,
      content: `Restores HP equal to {{2}}% of Yunli's ATK plus {{3}}. Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Yunli's ATK to one designated enemy target and <b class="text-hsr-physical">Physical DMG</b> equal to {{1}}% of Yunli's ATK to adjacent targets.`,
      value: [
        { base: 60, growth: 6, style: 'curved' },
        { base: 30, growth: 3, style: 'curved' },
        { base: 20, growth: 1.25, style: 'heal' },
        { base: 50, growth: 30, style: 'flat' },
      ],
      level: skill,
      tag: AbilityTag.BLAST,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Earthbind, Etherbreak`,
      content: `Consumes <span class="text-desc">120</span> Energy. Yunli gains <b class="text-slate-400">Parry</b> and Taunts all enemies, lasting until the end of the next ally's or enemy's turn. Increases the CRIT DMG dealt by Yunli's next <u>Counter</u> by {{3}}%. When triggering the <u>Counter</u> effect from Talent, launches the <u>Counter</u> <b>Intuit: Cull</b> instead and removes the <b class="text-slate-400">Parry</b> effect. If no <u>Counter</u> is triggered while <b class="text-slate-400">Parry</b> is active, Yunli will immediately launch the <u>Counter</u> <b>Intuit: Slash</b> on a random enemy target.
      <br />
      <br /><b>Intuit: Slash</b>: Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Yunli's ATK to the target, and deals <b class="text-hsr-physical">Physical DMG</b> equal to {{1}}% of Yunli's ATK to adjacent targets.
      <br /><b>Intuit: Cull</b>: Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Yunli's ATK to the target, and deals <b class="text-hsr-physical">Physical DMG</b> equal to {{1}}% of Yunli's ATK to adjacent targets. Then, additionally deals <span class="text-desc">6</span> instances of DMG, each dealing <b class="text-hsr-physical">Physical DMG</b> equal to {{2}}% of Yunli's ATK to a random single enemy.
      <br />
      <br />When Yunli deals DMG via this ability, it's considered as dealing Ultimate DMG.
      <br />Each instance of <b>Intuit: Cull</b>'s bounce DMG deals <span class="text-desc">25%</span> of the Toughness reduction DMG of this skill's central target DMG.`,
      value: [
        { base: 132, growth: 8.8, style: 'curved' },
        { base: 66, growth: 4.4, style: 'curved' },
        { base: 43.2, growth: 2.88, style: 'curved' },
        { base: 60, growth: 4, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.ENHANCE,
    },
    talent: {
      energy: 10,
      trace: 'Talent',
      title: `Flashforge`,
      content: `When Yunli gets attacked by an enemy target, additionally regenerates <span class="text-desc">15</span> Energy and immediately launches a <u>Counter</u> on the attacker, dealing <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Yunli's ATK to the attacker and <b class="text-hsr-physical">Physical DMG</b> equal to {{1}}% of Yunli's ATK to adjacent targets.
      <br />If there is no immediate target to <u>Counter</u>, then <u>Counters</u> a random enemy target instead.`,
      value: [
        { base: 60, growth: 6, style: 'curved' },
        { base: 30, growth: 3, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.BLAST,
    },
    technique: {
      trace: 'Technique',
      title: `Posterior Precedence`,
      content: `This unit gains the Ward effect, lasting for <span class="text-desc">20</span> seconds. During this time, upon entering combat by either attacking enemies or receiving an attack, immediately casts <b>Intuit: Cull</b> on a random enemy, and increases the DMG dealt by this attack by <span class="text-desc">80%</span>.`,
      tag: AbilityTag.ENHANCE,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `True Sunder`,
      content: `When using a <u>Counter</u>, increases Yunli's ATK by <span class="text-desc">30%</span>, lasting for <span class="text-desc">1</span> turn.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Demon Quell`,
      content: `While in the <b class="text-slate-400">Parry</b> state, resists Crowd Control debuffs received and reduces DMG received by <span class="text-desc">20%</span>.`,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Fiery Wheel`,
      content: `After each use of <b>Intuit: Slash</b>, the next <b>Intuit: Slash</b> will be replaced by <b>Intuit: Cull</b>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Weathered Blade Does Not Sully`,
      content: `Increases DMG dealt by <b>Intuit: Slash</b> and <b>Intuit: Cull</b> by <span class="text-desc">20%</span>. Increases the number of additional DMG instances for <b>Intuit: Cull</b> by <span class="text-desc">3</span>.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `First Luster Breaks Dawn`,
      content: `When dealing DMG via <u>Counter</u>, ignores <span class="text-desc">20%</span> of the target's DEF.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Mastlength Twirls Mountweight`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Artisan's Ironsong`,
      content: `After launching <b>Intuit: Slash</b> or <b>Intuit: Cull</b>, increases this unit's Effect RES by <span class="text-desc">50%</span>, lasting for <span class="text-desc">1</span> turn(s).`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Blade of Old Outlasts All`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Walk in Blade, Talk in Zither`,
      content: `While <b class="text-slate-400">Parry</b> is active, if an enemy actively uses their abilities, regardless of whether it attacks Yunli or not, it will trigger <b>Intuit: Cull</b> and remove the <b class="text-slate-400">Parry</b> effect. When dealing DMG via <b>Intuit: Slash</b> or <b>Intuit: Cull</b>, increases CRIT Rate by <span class="text-desc">15%</span> and <b class="text-hsr-physical">Physical RES PEN</b> by <span class="text-desc">20%</span>.`,
    },
  }
}
