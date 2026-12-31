import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const huohuoText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Banner: Stormcaller`,
      content: `Deals <b class="text-hsr-wind">Wind DMG</b> equal to {{0}}% of Huohuo's Max HP to one designated enemy.`,
      value: [{ base: 25, growth: 5, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 30,
      trace: 'Skill',
      title: `Talisman: Protection`,
      content: `Dispels <span class="text-desc">1</span> debuff(s) from one designated ally and immediately restores this ally's HP by an amount equal to {{0}}% of Huohuo's Max HP plus {{1}}. At the same time, restores HP for allies that are adjacent to this target ally by an amount equal to {{2}}% of Huohuo's Max HP plus {{3}}.`,
      value: [
        { base: 16, growth: 1, style: 'heal' },
        { base: 160, growth: 96, style: 'flat' },
        { base: 12.8, growth: 0.8, style: 'heal' },
        { base: 128, growth: 76.8, style: 'flat' },
      ],
      level: skill,
      tag: AbilityTag.RESTORE,
      sp: -1,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Tail: Spiritual Domination`,
      content: `Regenerates Energy for all teammates (i.e., excluding this unit) by an amount equal to {{0}}% of their respective Max Energy. At the same time, increases their ATK by {{1}}% for <span class="text-desc">2</span> turn(s).`,
      value: [
        { base: 15, growth: 0.5, style: 'curved' },
        { base: 24, growth: 1.6, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.SUPPORT,
    },
    talent: {
      trace: 'Talent',
      title: `Possession: Ethereal Metaflow`,
      content: `After using her Skill or Ultimate, Huohuo gains <b class="text-hsr-wind">Divine Provision</b>, lasting for <span class="text-desc">3</span> turn(s). This duration decreases by <span class="text-desc">1</span> turn at the start of Huohuo's every turn. When Huohuo has <b class="text-hsr-wind">Divine Provision</b> at the start of an ally target's turn or when they use their Ultimate, restores HP for that ally target and the ally target with the lowest HP percentage by an amount equal to {{0}}% of Huohuo's Max HP plus {{1}}. Then, restores HP for every ally with a current HP percentage at or below <span class="text-desc">50%</span> by an amount equal to {{0}}% of Huohuo's Max HP plus {{1}}.
      <br />When <b class="text-hsr-wind">Divine Provision</b> is triggered to heal an ally target, dispels <span class="text-desc">1</span> debuff(s) from that target. This effect can be triggered <span class="text-desc">6</span> time(s). Gaining <b class="text-hsr-wind">Divine Provision</b> again resets the effect's trigger count.`,
      value: [
        { base: 3, growth: 0.1875, style: 'heal' },
        { base: 30, growth: 18, style: 'flat' },
      ],
      level: talent,
      tag: AbilityTag.RESTORE,
    },
    technique: {
      trace: 'Technique',
      title: `Fiend: Impeachment of Evil`,
      content: `Huohuo terrorizes surrounding enemies, inflicting <b class="text-emerald-300">Horror-Struck</b> on them. Enemies in <b class="text-emerald-300">Horror-Struck</b> will flee away from Huohuo for <span class="text-desc">10</span> second(s). When entering combat with enemies in <b class="text-emerald-300">Horror-Struck</b>, there is a <span class="text-desc">100%</span> <u>base chance</u> of reducing every single enemy's ATK by <span class="text-desc">25%</span> for <span class="text-desc">2</span> turn(s).`,
      tag: AbilityTag.IMPAIR,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Fearful to Act`,
      content: `When battle starts, Huohuo gains <span class="text-desc">30</span> Energy and <b class="text-hsr-wind">Divine Provision</b>, lasting for <span class="text-desc">2</span> turn(s).`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `The Cursed One`,
      content: `Increases the chance to resist Crowd Control debuffs by <span class="text-desc">35%</span>. When using Ultimate, if an ally target's Max Energy is <span class="text-desc">160</span> or higher, additionally increases their ATK by <span class="text-desc">24%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Stress Reaction to Horror`,
      content: `When her Talent is triggered to heal ally targets, Huohuo regenerates <span class="text-desc">1</span> Energy.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Anchored to Vessel, Specters Nestled`,
      content: `The duration of <b class="text-hsr-wind">Divine Provision</b> produced by the Talent is extended by <span class="text-desc">1</span> turn(s). When Huohuo possesses <b class="text-hsr-wind">Divine Provision</b>, her Outgoing Healing increases by <span class="text-desc">20%</span>, all allies' SPD increases by <span class="text-desc">12%</span>.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Sealed in Tail, Wraith Subdued`,
      content: `If Huohuo possesses <b class="text-hsr-wind">Divine Provision</b> when an ally target is struck by a killing blow, the ally will not be knocked down and their HP will immediately be restored by an amount equal to <span class="text-desc">50%</span> of their Max HP. This reduces the duration of <b class="text-hsr-wind">Divine Provision</b> by <span class="text-desc">1</span> turn. This effect can only be triggered <span class="text-desc">2</span> time(s) per battle.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Cursed by Fate, Moths to Flame`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Tied in Life, Bound to Strife`,
      content: `When healing an ally target via Skill or Talent, the less HP the target ally currently has, the higher the amount of healing they will receive. The maximum increase in healing provided by Huohuo is <span class="text-desc">80%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Mandated by Edict, Evils Evicted`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Woven Together, Cohere Forever`,
      content: `When healing an ally target, increases the ally target's DMG dealt by <span class="text-desc">50%</span> for <span class="text-desc">2</span> turn(s).`,
    },
  }
}
