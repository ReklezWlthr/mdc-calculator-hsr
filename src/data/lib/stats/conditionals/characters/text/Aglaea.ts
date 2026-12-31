import { effect } from '@src/domain/stats'
import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const aglaeaText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent, memo_skill, memo_talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: 'Thorned Nectar',
      content: `Deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Aglaea's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    normal_alt: {
      energy: 20,
      trace: 'Enhanced Basic ATK',
      title: 'Slash by a Thousandfold Kiss',
      content: `Aglaea and <b>Garmentmaker</b> launch a <u>Joint ATK</u> on the target, respectively dealing <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of Aglaea's ATK and {{0}}% of <b>Garmentmaker</b>'s ATK to the target. Also, respectively deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{1}}% of Aglaea's ATK and {{1}}% of <b>Garmentmaker</b>'s ATK to adjacent targets.
      <br /><b>Slash by a Thousandfold Kiss</b> cannot recover Skill Points.`,
      value: [
        { base: 100, growth: 20, style: 'linear' },
        { base: 45, growth: 9, style: 'linear' },
      ],
      level: basic,
      tag: AbilityTag.BLAST,
      image: 'SkillIcon_1402_Normal02.png',
    },
    skill: {
      energy: 20,
      trace: 'Skill',
      title: 'Rise, Exalted Renown',
      content: `Restores HP to <b>Garmentmaker</b> by {{0}}% of its Max HP. If <b>Garmentmaker</b> is absent, then summons the memosprite <b>Garmentmaker</b> and makes this unit immediately take action.`,
      value: [{ base: 25, growth: 2.5, style: 'curved' }],
      level: skill,
      tag: AbilityTag.SUMMON,
      sp: -1,
    },
    summon_skill: {
      energy: 10,
      trace: 'Memosprite Skill',
      title: 'Thorned Snare',
      content: `Deals <b class="text-hsr-lightning">Lightning DMG</b> equal to {{0}}% of ATK to one enemy and <b class="text-hsr-lightning">Lightning DMG</b> equal to {{1}}% of ATK to adjacent targets.`,
      value: [
        { base: 55, growth: 11, style: 'linear' },
        { base: 33, growth: 6.6, style: 'linear' },
      ],
      level: memo_skill,
      tag: AbilityTag.BLAST,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: `Dance, Destined Weaveress`,
      content: `Summons the memosprite <b>Garmentmaker</b>. If <b>Garmentmaker</b> is already on the field, then restores its HP to max. Aglaea enters the <b class="text-desc">Supreme Stance</b> state and immediately takes action.
      <br />While in <b class="text-desc">Supreme Stance</b>, Aglaea gains the SPD Boost stacks from <b>Garmentmaker</b>'s Memosprite Talent, with each stack increasing this unit's SPD by {{0}}%. Enhances Basic ATK to <b>Slash by a Thousandfold Kiss</b>, and cannot use Skill. <b>Garmentmaker</b> is immune to Crowd Control debuffs.
      <br />A countdown appears in the Action Order, with its own SPD set at <span class="text-desc">100</span>. While the countdown exists, using Ultimate again will reset the countdown. When the countdown's turn starts, <b>Garmentmaker</b> self-destructs. When <b>Garmentmaker</b> disappears, Aglaea dispels the <b class="text-desc">Supreme Stance</b> state.`,
      value: [{ base: 10, growth: 0.5, style: 'curved' }],
      level: ult,
      tag: AbilityTag.ENHANCE,
    },
    talent: {
      energy: 10,
      trace: 'Talent',
      title: `Rosy-Fingered`,
      content: `The memosprite <b>Garmentmaker</b> has an initial SPD equal to <span class="text-desc">35%</span> of Aglaea's SPD and a Max HP equal to {{0}}% of Aglaea's Max HP plus {{1}}. While <b>Garmentmaker</b> is on the field, Aglaea's attacks inflict the target with the <b class="text-violet-300">Seam Stitch</b> state. After attacking enemies in the <b class="text-violet-300">Seam Stitch</b> state, further deals <b class="text-hsr-lightning">Lightning Additional DMG</b> equal to {{2}}% of Aglaea's ATK. <b class="text-violet-300">Seam Stitch</b> only takes effect on the most recently inflicted target.`,
      value: [
        { base: 44, growth: 2.75, style: 'heal' },
        { base: 180, growth: 67.5, style: 'heal' },
        { base: 12, growth: 1.8, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    summon_talent: {
      trace: 'Memosprite Talent',
      title: `A Body Brewed by Tears`,
      content: `After attacking an enemy afflicted with <b class="text-violet-300">Seam Stitch</b>, increases this unit's SPD by {{0}}, stacking up to <span class="text-desc">6</span> time(s). When Garmentmaker takes action, automatically uses <b>Thorned Snare</b>, prioritizing enemies under the <b class="text-violet-300">Seam Stitch</b> state.`,
      value: [{ base: 44, growth: 2.2, style: 'linear' }],
      level: memo_talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: 'Meteoric Sunder',
      content: `Summons the memosprite <b>Garmentmaker</b> and launches a forward joint attack. After entering battle, regenerates <span class="text-desc">30</span> Energy and deals <b class="text-hsr-lightning">Lightning DMG</b> equal to <span class="text-desc">100%</span> of Aglaea's ATK to all enemy targets. Then, randomly inflicts the <b class="text-violet-300">Seam Stitch</b> state on a random enemy target.`,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `The Myopic's Doom`,
      content: `While in <b class="text-desc">Supreme Stance</b>, increases Aglaea's and <b>Garmentmaker</b>'s ATK by an amount equal to <span class="text-desc">720%</span> of Aglaea's SPD plus <span class="text-desc">360%</span> of <b>Garmentmaker</b>'s SPD.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Last Thread of Fate`,
      content: `When <b>Garmentmaker</b> disappears, up to <span class="text-desc">1</span> stack(s) of the SPD Boost from the Memosprite Talent can be retained. When <b>Garmentmaker</b> is summoned again, gains the corresponding number of SPD Boost stacks.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `The Speeding Sol`,
      content: `At the start of battle, if this unit's Energy is lower than <span class="text-desc">50%</span>, regenerates this unit's Energy to <span class="text-desc">50%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Drift at the Whim of Venus`,
      content: `The enemy afflicted with <b class="text-violet-300">Seam Stitch</b> takes <span class="text-desc">15%</span> increased DMG. After Aglaea or <b>Garmentmaker</b> attacks this target, additionally regenerates <span class="text-desc">20</span> Energy.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Sail on the Raft of Eyelids`,
      content: `When Aglaea or <b>Garmentmaker</b> takes action, enables the DMG dealt by Aglaea and <b>Garmentmaker</b> to ignore <span class="text-desc">14%</span> of the target's DEF. This effect stacks up to <span class="text-desc">3</span> time(s) and lasts until any unit, other than Aglaea or <b>Garmentmaker</b>, actively uses an ability.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Bequeath in the Coalescence of Dew`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.
      <br />Memosprite Talent Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: 'Flicker Below the Surface of Marble',
      content: `The SPD Boost effect from the Memosprite Talent has its max stack limit increased by <span class="text-desc">1</span>. After Aglaea uses an attack, can also make Garmentmaker gain the SPD Boost effect from the Memosprite Talent.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Weave Under the Shroud of Woe`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Memosprite Skill Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: 'Fluctuate in the Tapestry of Fates',
      content: `While Aglaea is in <b class="text-desc">Supreme Stance</b>, increases her and <b>Garmentmaker</b>'s <b class="text-hsr-lightning">Lightning RES PEN</b> by <span class="text-desc">20%</span>. When Aglaea or Garmentmaker's SPD is greater than <span class="text-desc">160</span>/<span class="text-desc">240</span>/<span class="text-desc">320</span>, the <u>Joint ATK</u> DMG dealt by them increases by <span class="text-desc">10%</span>/<span class="text-desc">30%</span>/<span class="text-desc">60%</span>.`,
    },
  }
}
