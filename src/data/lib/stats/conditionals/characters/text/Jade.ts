import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const jadeText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Lash of Riches`,
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Jade's ATK to one designated enemy target, and <b class="text-hsr-quantum">Quantum DMG</b> equal to {{1}}% of Jade's ATK to adjacent enemies.`,
      value: [
        { base: 45, growth: 9, style: 'linear' },
        { base: 15, growth: 3, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.BLAST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Acquisition Surety`,
      content: `Makes a single target ally become the <b class="text-indigo-400">Debt Collector</b> and increases their SPD by <span class="text-desc">30</span>, lasting for <span class="text-desc">3</span> turn(s).
      <br />After the <b class="text-indigo-400">Debt Collector</b> attacks, deals <span class="text-desc">1</span> instance of <b class="text-hsr-quantum">Quantum Additional DMG</b> equal to {{0}}% of Jade's ATK to each enemy target hit, and consumes the <b class="text-indigo-400">Debt Collector</b>'s HP by an amount equal to <span class="text-desc">2%</span> of their Max HP. If the current HP is insufficient, reduces HP to <span class="text-desc">1</span>.
      <br />If Jade becomes the <b class="text-indigo-400">Debt Collector</b>, she cannot gain the SPD boost effect, and her attacks do not consume HP.
      <br />When the <b class="text-indigo-400">Debt Collector</b> exists on the field, Jade cannot use her Skill. At the start of Jade's every turn, the <b class="text-indigo-400">Debt Collector</b>'s duration decreases by <span class="text-desc">1</span> turn.`,
      value: [{ base: 15, growth: 1, style: 'curved' }],
      level: skill,
      tag: AbilityTag.SUPPORT,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Vow of the Deep`,
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Jade's ATK to all enemies. At the same time, Jade enhances her Talent's <u>Follow-Up ATK</u>, increasing its DMG multiplier by {{1}}%. This enhancement can take effect <span class="text-desc">2</span> time(s).`,
      value: [
        { base: 120, growth: 12, style: 'curved' },
        { base: 40, growth: 4, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.AOE,
    },
    talent: {
      energy: 10,
      trace: 'Talent',
      title: `Fang of Flare Flaying`,
      content: `After Jade or the <b class="text-indigo-400">Debt Collector</b> unit attacks, gains <span class="text-desc">1</span> point of <b>Charge</b> for each enemy target hit. Upon reaching <span class="text-desc">8</span> points of <b>Charge</b>, consumes the <span class="text-desc">8</span> points to launch <span class="text-desc">1</span> instance of <u>Follow-Up ATK</u>, dealing <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Jade's ATK to all enemies. This <u>Follow-Up ATK</u> does not generate <b>Charge</b>.
      <br />When launching her Talent's <u>Follow-Up ATK</u>, Jade immediately gains <span class="text-desc">5</span> stack(s) of <b class="text-hsr-quantum">Pawned Asset</b>, with each stack increasing CRIT DMG by {{1}}%, stacking up to <span class="text-desc">50</span> times.`,
      value: [
        { base: 60, growth: 6, style: 'curved' },
        { base: 1.2, growth: 0.12, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.AOE,
    },
    technique: {
      trace: 'Technique',
      title: `Visionary Predation`,
      content: `After using the Technique, inflicts enemies within a set area with Blind Fealty for <span class="text-desc">10</span> second(s). Enemies inflicted with Blind Fealty will not initiate attacks on allies. When entering battle via actively attacking enemies inflicted with Blind Fealty, all enemies with Blind Fealty will enter combat simultaneously. After entering battle, deals <b class="text-hsr-quantum">Quantum DMG</b> equal to <span class="text-desc">50%</span> of Jade's ATK to all enemies, and immediately gains <span class="text-desc">15</span> stack(s) of <b class="text-hsr-quantum">Pawned Asset</b>.`,
      tag: AbilityTag.IMPAIR,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Reverse Repo`,
      content: `When an enemy target enters combat, Jade gains <span class="text-desc">1</span> stack(s) of <b class="text-hsr-quantum">Pawned Asset</b>. When the <b class="text-indigo-400">Debt Collector</b> character's turn starts, additionally gains <span class="text-desc">3</span> stack(s) of <b class="text-hsr-quantum">Pawned Asset</b>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Collateral Ticket`,
      content: `When the battle starts, action advances Jade by <span class="text-desc">50%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Asset Forfeiture`,
      content: `Each <b class="text-hsr-quantum">Pawned Asset</b> stack from the Talent additionally increases Jade's ATK by <span class="text-desc">0.5%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Altruism? Nevertheless Tradable`,
      content: `The <u>Follow-Up ATK</u> DMG from Jade's Talent increases by <span class="text-desc">32%</span>. After the <b class="text-indigo-400">Debt Collector</b> character attacks and the number of the enemy target(s) hit is either <span class="text-desc">2</span> or <span class="text-desc">1</span>, Jade additionally gains <span class="text-desc">1</span> or <span class="text-desc">2</span> point(s) of <b>Charge</b> respectively.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Morality? Herein Authenticated`,
      content: `When there are <span class="text-desc">15</span> stacks of <b class="text-hsr-quantum">Pawned Asset</b>, Jade's CRIT Rate increases by <span class="text-desc">18%</span>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Honesty? Soon Mortgaged`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Sincerity? Put Option Only`,
      content: `When using Ultimate, enables the DMG dealt by Jade to ignore <span class="text-desc">12%</span> of enemy targets' DEF, lasting for <span class="text-desc">3</span> turn(s).`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Hope? Hitherto Forfeited`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Equity? Pending Sponsorship`,
      content: `While the <b class="text-indigo-400">Debt Collector</b> character exists on the field, Jade's <b class="text-hsr-quantum">Quantum RES PEN</b> increases by <span class="text-desc">20%</span>, and Jade gains the <b class="text-indigo-400">Debt Collector</b> state.`,
    },
  }
}
