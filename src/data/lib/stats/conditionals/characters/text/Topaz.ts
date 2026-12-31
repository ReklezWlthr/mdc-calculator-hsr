import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const topazText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Deficit...	`,
      content: `Deals <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Topaz's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Difficulty Paying?',
      content: `Inflicts one designated enemy target with a <b class="text-red">Proof of Debt</b> state, increasing the <u>Follow-Up ATK</u> DMG it receives by {{0}}%. <b class="text-red">Proof of Debt</b> only takes effect on the most recent target it is applied to. If there are no enemies inflicted with <b class="text-red">Proof of Debt</b> on the field when an ally's turn starts or when an ally takes action, Topaz will inflict a random enemy with <b class="text-red">Proof of Debt</b>.
      <br />Numby deals <b class="text-hsr-fire">Fire DMG</b> equal to {{1}}% of Topaz's ATK to this target. Using this Skill to deal DMG is considered as launching a <u>Follow-Up ATK</u>.`,
      value: [
        { base: 25, growth: 2.5, style: 'curved' },
        { base: 75, growth: 7.5, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.ST,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Turn a Profit!`,
      content: `Numby enters the <b>Windfall Bonanza!</b> state and its DMG multiplier increases by {{0}}% and CRIT DMG increases by {{1}}%. Also, when enemies with <b class="text-red">Proof of Debt</b> are hit by an ally's Basic ATK, Skill, or Ultimate, Numby's action is <u>Advanced Forward</u> by <span class="text-desc">50%</span>. Numby exits the <b>Windfall Bonanza!</b> state after using <span class="text-desc">2</span> attacks.`,
      value: [
        { base: 75, growth: 7.5, style: 'curved' },
        { base: 12.5, growth: 1.25, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.ENHANCE,
    },
    talent: {
      trace: 'Talent',
      title: `Trotter Market!?`,
      content: `Summons Numby at the start of battle. Numby has <span class="text-desc">80</span> SPD by default. When taking action, Numby launches <u>Follow-Up ATKs</u> on one enemy target afflicted with <b class="text-red">Proof of Debt</b>, dealing <b class="text-hsr-fire">Fire DMG</b> equal to {{0}}% of Topaz's ATK.
      <br />When enemies afflicted with <b class="text-red">Proof of Debt</b> receive an ally's <u>Follow-Up ATKs</u>, Numby's action is <u>Advanced Forward</u> by <span class="text-desc">50%</span>. The action <u>Advance Forward</u> effect cannot be triggered during Numby's own turn.
      <br />When Topaz is downed, Numby disappears.`,
      value: [{ base: 75, growth: 7.5, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ST,
    },
    technique: {
      trace: 'Technique',
      title: 'Explicit Subsidy',
      content: `Summons Numby when Topaz enters the overworld. Numby will automatically search for Basic Treasures and Trotters within a set radius.
      <br />Using her Technique will regenerate <span class="text-desc">60</span> Energy for Topaz after Numby's first attack in the next battle.
      <br />If Topaz is still in the team after using her Technique and defeating overworld enemies, a small bonus amount of credits will be added to the earned credits. A maximum of <span class="text-desc">10,000</span> bonus credits can be received per calendar day.
      <br />After using her Technique and defeating enemies in Simulated Universe or Divergent Universe, additionally receive a small amount of Cosmic Fragments with a small chance to obtain <span class="text-desc">1</span> random Curio.`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Overdraft`,
      content: `When Topaz uses Basic ATK to deal DMG, it is considered as a <u>Follow-Up ATK</u>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Financial Turmoil`,
      content: `Increases Topaz & Numby's DMG dealt to enemy targets with <b class="text-hsr-fire">Fire</b> Weakness by <span class="text-desc">15%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Stonks Market`,
      content: `After Numby uses an attack while in the <b>Windfall Bonanza!</b> state, Topaz additionally regenerates <span class="text-desc">10</span> Energy.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Future Market`,
      content: `When enemies afflicted with <b class="text-red">Proof of Debt</b> receive <u>Follow-Up ATKs</u>, they will enter the <b class="text-red">Debtor</b> state. This can take effect only once within a single attack.
      <br />The <b class="text-red">Debtor</b> state increases the CRIT DMG of <u>Follow-Up ATKs</u> inflicted on the enemy target by <span class="text-desc">25%</span>, stacking up to <span class="text-desc">2</span> time(s). When <b class="text-red">Proof of Debt</b> is removed, the <b class="text-red">Debtor</b> state is also removed.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Bona Fide Acquisition`,
      content: `After Numby takes action and launches an attack, Topaz regenerates <span class="text-desc">5</span> Energy.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Seize the Big and Free the Small`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Agile Operation`,
      content: `After Numby's turn begins, Topaz's <u>action advances</u> by <span class="text-desc">20%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Inflationary Demand`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Incentive Mechanism`,
      content: `Numby's attack count during the <b>Windfall Bonanza!</b> state increases by <span class="text-desc">1</span>, and its <b class="text-hsr-fire">Fire RES PEN</b> increases by <span class="text-desc">10%</span> when it attacks.`,
    },
  }
}
