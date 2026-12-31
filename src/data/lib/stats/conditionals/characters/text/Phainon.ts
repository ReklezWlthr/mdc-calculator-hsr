import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const phainonText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      trace: 'Basic ATK',
      title: 'Stride to Deliverance',
      content: `Deals <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Phainon's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    normal_alt: {
      trace: 'Enhanced Basic ATK',
      title: 'Creation: Bloodthorn Ferry',
      content: `Gains <span class="text-desc">2</span> point(s) of <b class="text-red">Scourge</b>, dealing <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Khaslana's ATK to one designated enemy and <b class="text-hsr-physical">Physical DMG</b> equal to {{1}}% of Khaslana's ATK to adjacent targets.`,
      value: [
        { base: 125, growth: 25, style: 'linear' },
        { base: 37.5, growth: 7.5, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.BLAST,
    },
    skill: {
      trace: 'Skill',
      title: 'Let There Be Light',
      content: `Gains <span class="text-desc">2</span> point(s) of <b class="text-desc">Coreflame</b>, dealing <b class="text-hsr-physical">Physical DMG</b> equal to {{0}}% of Phainon's ATK to one designated enemy and <b class="text-hsr-physical">Physical DMG</b> equal to {{1}}% of Phainon's ATK to adjacent targets.`,
      value: [
        { base: 150, growth: 15, style: 'curved' },
        { base: 60, growth: 6, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.BLAST,
      sp: -1,
    },
    skill_alt: {
      trace: 'Enhanced Skill [1]',
      title: 'Calamity: Soulscorch Edict',
      content: `Gains <b class="text-red">Scourge</b> by an amount equal to the number of enemies and <span class="text-desc">1</span> stack of <b class="text-amber-500">Soulscorch</b>, then causes all enemies to immediately take action.
      <br />While in the <b class="text-amber-500">Soulscorch</b> state, Khaslana takes <span class="text-desc">75%</span> reduced DMG. After an enemy target attacks or takes action, gains <span class="text-desc">1</span> more stack of <b class="text-amber-500">Soulscorch</b>. After said enemy targets finish their actions, immediately launches <u>Counter</u>, deals <b class="text-hsr-physical">Physical DMG</b> to all enemies equal to {{0}}% of Khaslana's ATK, and additionally deals <span class="text-desc">4</span> instance(s) of DMG, with each instance being <b class="text-hsr-physical">Physical DMG</b> equal to {{1}}% of Khaslana's ATK dealt to one random enemy. Afterward, <b class="text-amber-500">Soulscorch</b> is dispelled. Each <b class="text-amber-500">Soulscorch</b> stack increases the DMG multiplier of said <u>Counter</u> by <span class="text-desc">20%</span> of its original multiplier value.
      <br />DMG dealt through this ability is considered as Skill DMG. If <b class="text-amber-500">Soulscorch</b> is still active at the start of Khaslana's extra turn, immediately launches <u>Counter</u>.`,
      value: [
        { base: 20, growth: 2, style: 'curved' },
        { base: 15, growth: 1.5, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.ENHANCE,
    },
    summon_skill: {
      trace: 'Enhanced Skill [2]',
      title: 'Foundation: Stardeath Verdict',
      content: `Dispels all debuffs on this unit, then deals <b class="text-hsr-physical">Physical DMG</b> equal to a max of {{0}}% of Khaslana's ATK.
      <br />For every <span class="text-desc">1</span> point of <b class="text-red">Scourge</b> consumed, deals <span class="text-desc">4</span> instance(s) of DMG, with each instance being <b class="text-hsr-physical">Physical DMG</b> equal to {{1}}% of Khaslana's ATK dealt to one random enemy. When consuming <span class="text-desc">4</span> point(s) of <b class="text-red">Scourge</b>, additionally deals <b class="text-hsr-physical">Physical DMG</b> equal to {{2}}% of Khaslana's ATK, which is evenly distributed across all enemies.`,
      value: [
        { base: 585, growth: 58.5, style: 'curved' },
        { base: 22.5, growth: 2.25, style: 'curved' },
        { base: 225, growth: 22.5, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.BOUNCE,
      image: 'SkillIcon_1408_BP03.png',
    },
    ult: {
      trace: 'Ultimate',
      title: 'He Who Bears the World Must Burn',
      content: `Transforms into Khaslana. During the transformation, deploys the Territory <b>Ruinous Irontomb</b>. Within the Territory, other teammates depart and cannot take action, and all enemies have <b class="text-hsr-physical">Physical</b> Weaknesses.
      <br />Khaslana does not enter his own turn, but has <span class="text-desc">8</span> Khaslana's extra turn(s), with a SPD set at <span class="text-desc">60%</span> of Khaslana's base SPD. When the last of Khaslana's extra turns starts, immediately launches a final hit and deals <b class="text-hsr-physical">Physical Ultimate DMG</b> equal to {{0}}% of Khaslana's ATK that is distributed evenly across all enemies.`,
      value: [{ base: 480, growth: 48, style: 'curved' }],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      trace: `Talent`,
      title: `Pyric Corpus`,
      content: `Phainon's Talent. When <b class="text-desc">Coreflame</b> reaches <span class="text-desc">12</span> point(s), can activate Ultimate. Even after reaching the limit, can still hold up to <span class="text-desc">3</span> overflow point(s). When the transformation ends, gains <b class="text-desc">Coreflame</b> based on the number of overflow points.
      <br />When Phainon is targeted by an ability from any other target, gains <span class="text-desc">1</span> <b class="text-desc">Coreflame</b> point. And if the ability is cast by one of Phainon's teammates, can also increase Phainon's CRIT DMG by {{0}}% for <span class="text-desc">3</span> turn(s).`,
      value: [{ base: 15, growth: 1.5, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    summon_talent: {
      trace: `Enhanced Talent`,
      title: `Fate: Divine Vessel`,
      content: `Khaslana's Talent. Upon transformation, gains <span class="text-desc">4</span> point(s) of <b class="text-red">Scourge</b>. If this happens during an ally target's turn, then the duration of all buffs on that target is extended by <span class="text-desc">1</span> turn and the current turn ends.
      <br />Khaslana is immune to Crowd Control debuffs, has <span class="text-desc">1</span> Enhanced Basic ATK and <span class="text-desc">2</span> Enhanced Skills, but cannot use Ultimate. During the transformation, increases ATK by {{0}}% and Max HP by {{1}}%. After using an attack, restores HP equal to <span class="text-desc">20%</span> of his Max HP. When Khaslana takes a killing blow, he will not get knocked down. Instead, he will restore HP equal to <span class="text-desc">25%</span> of Max HP and immediately launch a final hit. For every <span class="text-desc">1</span> remaining Khaslana's extra turn, the final hit's DMG multiplier decreases by <span class="text-desc">12.5%</span> of its original multiplier value.
      <br />When the transformation ends, increases all allies' SPD by <span class="text-desc">15%</span> for <span class="text-desc">1</span> turn.`,
      value: [
        { base: 40, growth: 4, style: 'curved' },
        { base: 135, growth: 13.5, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ENHANCE,
      image: 'SkillIcon_1408_Passive.png',
    },
    technique: {
      trace: 'Technique',
      title: 'Beginning of the End',
      content: `While Phainon is in the team, increases Max Technique Points by <span class="text-desc">3</span>.
      <br />When actively using this Technique, consumes <span class="text-desc">2</span> Technique Points and immediately attacks all enemies within a certain range. After entering combat, regenerates <span class="text-desc">25</span> Energy for allies and gains <span class="text-desc">2</span> <b class="text-red">Scourge</b> and <span class="text-desc">1</span> Skill Point(s). Deals <b class="text-hsr-physical">Physical DMG</b> equal to <span class="text-desc">200%</span> of Phainon's ATK to all enemies at the start of each wave.
      <br />If attacking a normal enemy, immediately defeats them without entering combat. No Technique Points are consumed if no enemies are hit.`,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: 'March to Oblivion',
      content: `When the battle starts, gains <span class="text-desc">1</span> point(s) of <b class="text-desc">Coreflame</b>. When the transformation ends, gains <span class="text-desc">3</span> point(s) of <b class="text-desc">Coreflame</b>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: 'Bide in Flames',
      content: `When receiving healing or a Shield from a teammate, deals <span class="text-desc">45%</span> increased DMG for <span class="text-desc">4</span> turn(s). This effect cannot trigger repeatedly within one turn.
      <br />When receiving an Energy Regeneration effect from a teammate's ability, gains <span class="text-desc">1</span> point(s) of <b class="text-desc">Coreflame</b>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: 'Shine with Valor',
      content: `When entering combat or ending transformation, increases ATK by <span class="text-desc">50%</span>. This effect can stack up to <span class="text-desc">2</span> time(s).`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: 'Fire and Light Bind Virtue and Vice',
      content: `The base SPD inheritance ratio for Khaslana's extra turn increases to <span class="text-desc">66%</span>. For every enemy target defeated in one battle, additionally increases this ratio by <span class="text-desc">1.5%</span>, up to a max of <span class="text-desc">84%</span>.
      <br />When using Ultimate, increases CRIT DMG by <span class="text-desc">50%</span>, lasting for <span class="text-desc">3</span> turn(s).`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: 'Sky and Earth Churn Mortal Froth',
      content: `Khaslana's <b class="text-hsr-physical">Physical RES PEN</b> increases by <span class="text-desc">20%</span>. When one use of <b>Foundation: Stardeath Verdict</b> consumes <span class="text-desc">4</span> <b class="text-red">Scourge</b> point(s), gains <span class="text-desc">1</span> extra turn.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: 'Depths of Quiet, Entombed in Ruin',
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Faces of Titans, Blurred by Time',
      content: `When using <b>Calamity: Soulscorch Edict</b>, additionally gains <span class="text-desc">4</span> stack(s) of <b class="text-amber-500">Soulscorch</b>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: 'The Wheel Spins Forevermore',
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Embers of Old Rise Still',
      content: `The number of overflow points allowed for <b class="text-desc">Coreflame</b> no longer has an upper limit. When the battle starts, gains <span class="text-desc">6</span> point(s) of <b class="text-desc">Coreflame</b>.
      <br />After using the attack from <b>Foundation: Stardeath Verdict</b>, additionally deals <b class="true">True DMG</b> equal to <span class="text-desc">36%</span> of the total DMG dealt in this attack to the enemy target with the highest HP.
      <br />
      <br /><i>**The max number of overflow <b class="text-desc">Coreflame</b> is actually <span class="text-desc">402,604,020</span>, which is equal to <span class="text-desc">33,550,336</span> Ultimates.**</i>`,
    },
  }
}
