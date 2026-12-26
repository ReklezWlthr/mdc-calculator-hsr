import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const cipherText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Oops, a Missed Catch',
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Cipher's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: 'Hey, Jackpot for the Taking',
      content: `Has a <span class="text-desc">120%</span> <u>base chance</u> to inflict Weaken on one designated enemy and its adjacent targets (decreasing their DMG dealt by {{0}}%) as well as increases Cipher's ATK by {{1}}%, lasting for <span class="text-desc">2</span> turn(s). Moreover, deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{2}}% of Cipher's ATK to one designated enemy and <b class="text-hsr-quantum">Quantum DMG</b> equal to {{3}}% of Cipher's ATK to the adjacent targets.`,
      value: [
        { base: 5, growth: 0.5, style: 'curved' },
        { base: 15, growth: 1.5, style: 'curved' },
        { base: 100, growth: 10, style: 'curved' },
        { base: 50, growth: 5, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.BLAST,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Yours Truly, Kitty Phantom Thief!!`,
      content: `Deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Cipher's ATK to one designated enemy. Then, deals <b class="true">True DMG</b> equal to <span class="text-desc">25%</span> of the current tally kept by Talent to the one designated enemy. Moreover, deals <b class="text-hsr-quantum">Quantum DMG</b> equal to {{1}}% of Cipher's ATK alongside <b class="true">True DMG</b> equal to <span class="text-desc">75%</span> of the current tally kept by Talent to the one designated enemy and its adjacent targets. And this <b class="true">True DMG</b> is distributed evenly among all targets of this ability.`,
      value: [
        { base: 60, growth: 6, style: 'curved' },
        { base: 20, growth: 2, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.BLAST,
    },
    talent: {
      energy: 5,
      trace: 'Talent',
      title: `The Hospitable Dolosian`,
      content: `When there are no enemy targets in the <b class="text-hsr-quantum">Patron</b> state on the battlefield, Cipher immediately causes one enemy target with the highest Max HP on the battlefield to become the <b class="text-hsr-quantum">Patron</b>. When using Skill and Ultimate, the primary target becomes the <b class="text-hsr-quantum">Patron</b>. The <b class="text-hsr-quantum">Patron</b> state only takes effect on the most recent target.
      <br />After the <b class="text-hsr-quantum">Patron</b> gets attacked by other ally targets, Cipher immediately launches <u>Follow-up ATK</u> against the <b class="text-hsr-quantum">Patron</b>, dealing <b class="text-hsr-quantum">Quantum DMG</b> equal to {{0}}% of Cipher's ATK. This effect can only be triggered up to <span class="text-desc">1</span> time(s) per turn, and this trigger count resets at the start of Cipher's turn.
      <br />Cipher will tally <span class="text-desc">12%</span> of the non-<b class="true">True DMG</b> dealt by ally targets to the <b class="text-hsr-quantum">Patron</b>. Overflow DMG will not be tallied. After using Ultimate, clears this tally.`,
      value: [{ base: 75, growth: 7.5, style: 'curved' }],
      level: talent,
      tag: AbilityTag.ST,
    },
    technique: {
      trace: 'Technique',
      title: 'Puss in Boots',
      content: `Gains <b>Zagreus's Blessing</b> that lasts for <span class="text-desc">15</span> second(s). During this time, Cipher will be undetectable by enemies and her movement speed increases by <span class="text-desc">50%</span>. When approaching an enemy in the overworld/Simulated Universe/Divergent Universe, can immediately gain a random Consumable. Consumables can be gained this way for up to <span class="text-desc">50</span> time(s) in each Earth day.
      <br />When entering battle with <b>Zagreus's Blessing</b> active, deals <b class="text-hsr-quantum">Quantum DMG</b> equal to <span class="text-desc">100%</span> of Cipher's ATK to all enemies. And the tallied amount Cipher gains from this instance of DMG increases by <span class="text-desc">200%</span>.`,
      tag: AbilityTag.ENHANCE,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Empyrean Strides`,
      content: `When Cipher's SPD is higher than or equal to <span class="text-desc">140</span>/<span class="text-desc">170</span>, CRIT Rate increases by <span class="text-desc">25%</span>/<span class="text-desc">50%</span>, and the gained tally increases by <span class="text-desc">50%</span>/<span class="text-desc">100%</span>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `300 Rogues`,
      content: `Cipher tally <span class="text-desc">8%</span> of the non-<b class="true">True DMG</b> dealt by ally targets to the enemy targets other than the <b class="text-hsr-quantum">Patron</b>. Overflow DMG is not tallied.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Sleight of Sky`,
      content: `Increases the CRIT DMG dealt by the Talent's <u>Follow-up ATK</u> by <span class="text-desc">100%</span>. When Cipher is on the battlefield, DMG received by all enemy targets increases by <span class="text-desc">40%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Read the Room, Seek the Glee`,
      content: `Cipher's tally of DMG is <span class="text-desc">150%</span> of its original value. When using the Talent's <u>Follow-up ATK</u>, increases Cipher's ATK by <span class="text-desc">80%</span>, lasting for <span class="text-desc">2</span> turn(s).`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `In the Fray, Nab On a Spree`,
      content: `When Cipher hits an enemy target, there is a <span class="text-desc">120%</span> <u>base chance</u> to increase the DMG it receives by <span class="text-desc">30%</span>, lasting for <span class="text-desc">2</span> turn(s).`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `From Thin Air, Hard to Foresee`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'The Jig Is Up, Quick to Flee',
      content: `After <b class="text-hsr-quantum">Patron</b> is attacked by an ally target, Cipher deals <b class="text-hsr-quantum">Quantum Additional DMG</b> to it equal to <span class="text-desc">50%</span> of Cipher's ATK.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Safe in Numbers, Light as a Bee`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `The Thief's Game, Unsung and Free`,
      content: `The DMG dealt by <u>Follow-up ATKs</u> from Cipher's Talent increases by <span class="text-desc">350%</span>. During the tally, an additional <span class="text-desc">16%</span> of non-Overflow DMG dealt by this attack is tallied. After the tally is cleared by using Ultimate, <span class="text-desc">20%</span> of the cleared tally is returned.`,
    },
  }
}
