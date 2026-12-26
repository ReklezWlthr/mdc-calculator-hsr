import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { effect } from '@src/domain/stats'
import { ITalent } from '@src/domain/conditional'

export const hyacineText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent, memo_skill, memo_talent } = level
  return {
    normal: {
      trace: 'Basic ATK',
      title: `When Breeze Kisses Cirrus`,
      content: `Deals <b class="text-hsr-wind">Wind DMG</b> equal to {{0}}% of Hyacine's Max HP to one designated enemy.`,
      value: [{ base: 25, growth: 5, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      trace: 'Skill',
      title: `Love Over the Rainbow`,
      content: `Summons memosprite <b>Little Ica</b>. Restores HP equal to {{0}}% of Hyacine's Max HP plus {{1}} for all allies (except <b>Little Ica</b>), and restores HP equal to {{2}}% of Hyacine's Max HP plus {{3}} for <b>Little Ica</b>.`,
      value: [
        { base: 4, growth: 0.5, style: 'heal' },
        { base: 40, growth: 24, style: 'flat' },
        { base: 5, growth: 0.625, style: 'heal' },
        { base: 50, growth: 30, style: 'flat' },
      ],
      level: skill,
      tag: AbilityTag.RESTORE,
      sp: -1,
    },
    summon_skill: {
      trace: 'Memosprite Skill',
      title: 'Rainclouds, Time to Go!',
      content: `Deals <b class="text-hsr-wind">Wind DMG</b> to all enemies by an amount equal to {{0}}% of the tally of healing done by Hyacine and <b>Little Ica</b> in the current battle, and clears <span class="text-desc">50%</span> of this tally of healing.`,
      value: [{ base: 10, growth: 2, style: 'linear' }],
      level: memo_skill,
      tag: AbilityTag.AOE,
      image: 'SkillIcon_11409_Servant.png',
    },
    ult: {
      trace: 'Ultimate',
      title: `We Who Fly Into Twilight`,
      content: `Summons memosprite <b>Little Ica</b>. Restores HP equal to {{0}}% of Hyacine's Max HP plus {{1}} for all allies (except <b>Little Ica</b>), and restores HP equal to {{2}}% of Hyacine's Max HP plus {{3}} for <b>Little Ica</b>. Hyacine enters the <b class="text-heal">After Rain</b> state, lasting for <span class="text-desc">3</span> turn(s). This duration decreases by <span class="text-desc">1</span> at the start of Hyacine's every turn. While <b class="text-heal">After Rain</b> is active, all ally targets increase their Max HP by {{4}}% plus {{5}}.`,
      value: [
        { base: 5, growth: 0.625, style: 'heal' },
        { base: 50, growth: 30, style: 'flat' },
        { base: 6, growth: 0.75, style: 'heal' },
        { base: 60, growth: 36, style: 'flat' },
        { base: 15, growth: 1.5, style: 'curved' },
        { base: 150, growth: 90, style: 'flat' },
      ],
      level: ult,
      tag: AbilityTag.ENHANCE,
    },
    summon_talent: {
      trace: 'Memosprite Talent',
      title: `Take Sky in Hand`,
      content: `<b>Little Ica</b>'s maintains <span class="text-desc">0</span> SPD, is immune to debuffs, and will not appear in the Action Order.
      <br />If the HP of an ally target (except <b>Little Ica</b>) is reduced, then at the start of any target's turn or after any target takes action, <b>Little Ica</b> will consume <span class="text-desc">4%</span> of their own Max HP and heal the ally target with reduced HP for an amount equal to {{0}}% of Hyacine's Max HP plus {{1}}.
      <br />While Hyacine is in the <b class="text-heal">After Rain</b> state, <b>Little Ica</b> gains <span class="text-desc">1</span> extra turn and automatically casts <b>Rainclouds, Time to Go!</b> immediately after Hyacine uses an ability. Moreover, when <b>Little Ica</b> triggers the Talent's healing effect, additionally restores HP for all ally targets by an amount equal to {{0}}% of Hyacine's Max HP plus {{1}}. After <b>Little Ica</b> uses an ability, the duration of all their Continuous Effects decreases by <span class="text-desc">1</span> turn.`,
      value: [
        { base: 1, growth: 0.2, style: 'linear' },
        { base: 10, growth: 2, style: 'linear' },
      ],
      level: memo_talent,
      tag: AbilityTag.RESTORE,
    },
    talent: {
      trace: 'Talent',
      title: `First Light Heals the World`,
      content: `The memosprite <b>Little Ica</b> initially has Max HP equal to <span class="text-desc">50%</span> of Hyacine's Max HP. When Hyacine or <b>Little Ica</b> provides healing, increases <b>Little Ica</b>'s DMG dealt by {{0}}% for <span class="text-desc">2</span> turn(s). Stacks up to <span class="text-desc">3</span> time(s).`,
      value: [{ base: 40, growth: 4, style: 'curved' }],
      level: talent,
      tag: AbilityTag.SUPPORT,
    },
    technique: {
      trace: 'Technique',
      title: `Day So Right, Life So Fine!`,
      content: `When the next battle starts, restores HP by an amount equal to <span class="text-desc">30%</span> of Hyacine's Max HP plus <span class="text-desc">600</span> for all allies and increases Max HP by <span class="text-desc">20%</span>, lasting for <span class="text-desc">2</span> turn(s).`,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Gloomy Grin`,
      content: `Increases Hyacine's and <b>Little Ica</b>'s CRIT Rate by <span class="text-desc">100%</span>. When providing healing to an ally target whose current HP is equal to or less than <span class="text-desc">50%</span> of their Max HP, increases Hyacine's and <b>Little Ica</b>'s Outgoing Healing by <span class="text-desc">25%</span>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Stormy Caress`,
      content: `Increases Hyacine's Effect RES by <span class="text-desc">50%</span>. When using Skill and Ultimate, dispels <span class="text-desc">1</span> debuff(s) from all ally targets.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Tempestuous Halt`,
      content: `When Hyacine's SPD exceeds <span class="text-desc">200</span>, increases her and <b>Little Ica</b>'s Max HP by <span class="text-desc">20%</span>. Then, for every <span class="text-desc">1</span> excess SPD, increases Hyacine's and <b>Little Ica</b>'s Outgoing Healing by <span class="text-desc">1%</span>. Up to a max of <span class="text-desc">200</span> excess SPD can be taken into account for this effect.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Cradle the Candle of Night`,
      content: `When Hyacine is in the <b class="text-heal">After Rain</b> state, all ally targets additionally increase their Max HP by <span class="text-desc">50%</span>, and after using an attack, immediately restore their HP by an amount equal to <span class="text-desc">8%</span> of Hyacine's Max HP.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Come Sit in My Courtyard`,
      content: `When an ally target's HP decreases, SPD increases by <span class="text-desc">30%</span>, lasting for <span class="text-desc">2</span> turn(s).`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Depart, Unto the Sun!`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.
      <br />Memosprite Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Sunlit Amber, Yours to Keep',
      content: `The <b>Tempestuous Halt</b> Trace gets enhanced. For every <span class="text-desc">1</span> excess SPD, additionally increases Hyacine's and <b>Little Ica</b>'s CRIT DMG by <span class="text-desc">2%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Twilight Drapes the Tide`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Memosprite Talent Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'O Sky, Heed My Plea',
      content: `When <b>Little Ica</b> uses Memosprite Skill, the amount cleared from the tally of healing is changed to <span class="text-desc">12%</span>. When <b>Little Ica</b> is on the field, all ally targets' <b>All-Type RES PEN</b> increases by <span class="text-desc">20%</span>.`,
    },
  }
}
