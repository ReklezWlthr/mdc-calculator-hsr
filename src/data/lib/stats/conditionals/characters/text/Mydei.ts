import { effect } from '@src/domain/stats'
import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const mydeiText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Vow of Voyage`,
      content: `Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Mydei's Max HP to one designated enemy.`,
      value: [{ base: 25, growth: 5, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Deaths are Legion, Regrets are None`,
      content: `Consumes HP by an amount equal to <span class="text-desc">50%</span> of Mydei's current HP. Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Mydei's Max HP to one designated enemy and <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{1}}% of Mydei's Max HP to adjacent targets.
      <br />If the current HP is not sufficient, using Skill reduces Mydei's current HP to <span class="text-desc">1</span>.`,
      value: [
        { base: 45, growth: 4.5, style: 'curved' },
        { base: 25, growth: 2.5, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.BLAST,
    },
    skill_alt: {
      energy: 30,
      trace: 'Enhanced Skill [1]',
      title: `Kingslayer Be King`,
      content: `Consumes HP by an amount equal to <span class="text-desc">35%</span> of Mydei's current HP. Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Mydei's Max HP to one enemy and <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{1}}% of Mydei's Max HP to adjacent targets.
      <br />If the current HP is not sufficient, using Skill reduces Mydei's current HP to <span class="text-desc">1</span>.
      <br />This ability will be automatically used.`,
      value: [
        { base: 55, growth: 5.5, style: 'curved' },
        { base: 33, growth: 3.3, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.BLAST,
    },
    summon_skill: {
      energy: 30,
      trace: 'Enhanced Skill [2]',
      title: `Godslayer Be God`,
      content: `Consumes <span class="text-desc">150</span> point(s) of <b>Charge</b>. Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Mydei's Max HP to one enemy and <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{1}}% of Mydei's Max HP to adjacent targets.
      <br />This ability will be automatically used. While this ability is in use, <b>Charge</b> cannot be accumulated.`,
      value: [
        { base: 140, growth: 14, style: 'curved' },
        { base: 84, growth: 8.4, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.BLAST,
      image: 'SkillIcon_1404_BP02.png',
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Throne of Bones`,
      content: `Restores HP by {{2}}% of Mydei's Max HP and accumulates <span class="text-desc">20</span> Talent's <b>Charge</b> point(s). Deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{0}}% of Mydei's Max HP to one designated enemy, and deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to {{1}}% of Mydei's Max HP to adjacent targets. Additionally, Taunts the target and targets adjacent to it, lasting for <span class="text-desc">2</span> turn(s). The next use of <b>Godslayer Be God</b> prioritizes attacking one designated enemy, and this effect only works on the latest target.`,
      value: [
        { base: 96, growth: 8.4, style: 'curved' },
        { base: 60, growth: 4, style: 'curved' },
        { base: 15, growth: 0.5, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.BLAST,
    },
    talent: {
      trace: 'Talent',
      title: `Blood for Blood`,
      content: `For each <span class="text-desc">1%</span> of HP lose, accumulates <span class="text-desc">1</span> point of <b>Charge</b> (up to <span class="text-desc">200</span> points). When losing HP, gains <b>Charge</b> at a <span class="text-desc">100%</span> rate. When <b>Charge</b> reaches <span class="text-desc">100</span>, consume <span class="text-desc">100</span> points of <b>Charge</b> to enter the <b class="text-red">Vendetta</b> state, restores HP by {{0}}% of Mydei's Max HP, and advances action by <span class="text-desc">100%</span>. While in <b class="text-red">Vendetta</b>, Max HP increases by <span class="text-desc">50%</span> of the current Max HP and DEF remains at <span class="text-desc">0</span>. Enhances Skill and cannot use Basic ATK. At the start of this unit's turn, automatically uses <b>Kingslayer Be King</b>.
      <br />When <b>Charge</b> reaches <span class="text-desc">150</span> points while in the <b class="text-red">Vendetta</b> state, Mydei immediately gains <span class="text-desc">1</span> extra turn and automatically uses <b>Godslayer Be God</b>.
      <br />When receiving a killing blow during the <b class="text-red">Vendetta</b> state, Mydei will not be knocked down, but will clear his <b>Charge</b>, exits the the <b class="text-red">Vendetta</b> state, and restores HP by <span class="text-desc">50%</span> of his Max HP.`,
      value: [{ base: 15, growth: 1, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: `Cage of Broken Lance`,
      content: `After using Technique, pulls in enemies within a certain area and inflicts Daze on them for <span class="text-desc">10</span> second(s). Dazed enemies will not actively attack ally targets.
      <br />If actively attacking Dazed enemies, when entering battle, deals <b class="text-hsr-imaginary">Imaginary DMG</b> equal to <span class="text-desc">80%</span> of Mydei's Max HP to all enemies, and Taunts the targets, lasting for <span class="text-desc">1</span> turn(s). This unit accumulates <span class="text-desc">50</span> Talent's <b>Charge</b>.`,
      tag: AbilityTag.IMPAIR,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Earth and Water`,
      content: `During the <b class="text-red">Vendetta</b> state, Mydei will not exit the <b class="text-red">Vendetta</b> state when receiving a killing blow. This effect can trigger <span class="text-desc">3</span> time(s) per battle.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Thirty Tyrants`,
      content: `While in the <b class="text-red">Vendetta</b> state, Mydei is immune to Crowd Control debuffs.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Bloodied Chiton`,
      content: `When battle starts, if Mydei's Max HP exceeds <span class="text-desc">4,000</span>, for every <span class="text-desc">100</span> excess HP, Mydei's CRIT Rate increases by <span class="text-desc">1.2%</span>, his <b>Charge</b> ratio from enemy targets' DMG increases by <span class="text-desc">2.5%</span>, and his Incoming Healing increases by <span class="text-desc">0.75%</span>. Up to <span class="text-desc">4,000</span> excess HP can be taken into account for this effect.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Frost Hones Spine of Steel`,
      content: `The DMG multiplier applied by <b>Godslayer Be God</b> to the primary target increases by <span class="text-desc">15%</span>. And <b>Godslayer Be God</b> becomes <b class="text-hsr-imaginary">Imaginary DMG</b> dealt to all enemies equal to the DMG multiplier applied to the primary target.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Strife Beholds Cry of Dead`,
      content: `During <b class="text-red">Vendetta</b>, the DMG dealt by Mydei ignores <span class="text-desc">15%</span> of enemy targets' DEF. And when receiving healing, converts <span class="text-desc">40%</span> of the healed amount to <b>Charge</b>. The tally of the converted <b>Charge</b> cannot exceed <span class="text-desc">40</span> point(s). Resets this tally of <b>Charge</b> after any unit takes action.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Honor Exalts Feast of Faith`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Siren Jolts the Laconic Lion`,
      content: `While in <b class="text-red">Vendetta</b>, increases CRIT DMG by <span class="text-desc">30%</span> and restores HP by <span class="text-desc">10%</span> of this unit's Max HP after receiving attacks from enemy targets.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `War Chisels Flesh of Flame`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Legacy Scales Mound of Blood`,
      content: `When entering battle, immediately enters the <b class="text-red">Vendetta</b> state, and lowers the <b>Charge</b> required for <b>Godslayer Be God</b> to <span class="text-desc">100</span> point(s).`,
    },
  }
}
