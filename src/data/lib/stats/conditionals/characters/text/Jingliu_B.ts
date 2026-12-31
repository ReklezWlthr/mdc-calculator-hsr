import { AbilityTag, ITalentLevel } from '@src/domain/constant'
import { ITalent } from '@src/domain/conditional'

export const jingliuBText = (level: ITalentLevel): ITalent => {
  const { basic, skill, ult, talent } = level
  return {
    normal: {
      energy: 20,
      trace: 'Basic ATK',
      title: `Lucent Moonglow`,
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Jingliu's ATK to one designated enemy.`,
      value: [{ base: 50, growth: 10, style: 'linear' }],
      level: basic,
      tag: AbilityTag.ST,
      sp: 1,
    },
    skill: {
      energy: 20,
      trace: 'Skill',
      title: `Transcendent Flash`,
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Jingliu's ATK to one designated enemy and obtains <span class="text-desc">1</span> stack(s) of <b class="text-hsr-ice">Syzygy</b>.`,
      value: [{ base: 100, growth: 10, style: 'curved' }],
      level: skill,
      tag: AbilityTag.ST,
      sp: -1,
    },
    skill_alt: {
      energy: 30,
      trace: 'Enhanced Skill',
      title: `Moon On Glacial River`,
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Jingliu's ATK to one designated enemy, and deals <b class="text-hsr-ice">Ice DMG</b> equal to {{1}}% of Jingliu's ATK to adjacent enemies. Consumes <span class="text-desc">1</span> stack(s) of <b class="text-hsr-ice">Syzygy</b>. Using this ability does not consume Skill Points.`,
      value: [
        { base: 125, growth: 12.5, style: 'curved' },
        { base: 62.5, growth: 6.25, style: 'curved' },
      ],
      level: skill,
      tag: AbilityTag.BLAST,
    },
    ult: {
      energy: 5,
      trace: 'Ultimate',
      title: 'Florephemeral Dreamflux',
      content: `Deals <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of Jingliu's ATK to one designated enemy, and deals <b class="text-hsr-ice">Ice DMG</b> equal to {{1}}% of Jingliu's ATK to any adjacent enemies. Gains <span class="text-desc">1</span> stack(s) of <b class="text-hsr-ice">Syzygy</b> after attack ends.`,
      value: [
        { base: 180, growth: 12, style: 'curved' },
        { base: 90, growth: 6, style: 'curved' },
      ],
      level: ult,
      tag: AbilityTag.BLAST,
    },
    talent: {
      trace: 'Talent',
      title: `Crescent Transmigration`,
      content: `When Jingliu has <span class="text-desc">2</span> stack(s) of <b class="text-hsr-ice">Syzygy</b>, she enters the <b class="text-indigo-300">Spectral Transmigration</b> state with her action advanced by 100% and her CRIT Rate increased by {{0}}%. Then, Jingliu's Skill <b>Transcendent Flash</b> is enhanced to <b>Moon On Glacial River</b>, and only this enhanced Skill is available for use in battle. When Jingliu uses an attack in the <b class="text-indigo-300">Spectral Transmigration</b> state, she consumes HP from her teammates equal to <span class="text-desc">4%</span> of their respective Max HP (this cannot reduce teammates' HP to lower than <span class="text-desc">1</span>). Jingliu's ATK increases by <span class="text-desc">540%</span> of the total HP consumed from all allies in this attack, capped at {{1}}% of her base ATK, lasting until the current attack ends. Jingliu cannot enter the <b class="text-indigo-300">Spectral Transmigration</b> state again until the current <b class="text-indigo-300">Spectral Transmigration</b> state ends. <b class="text-hsr-ice">Syzygy</b> can stack up to <span class="text-desc">3</span> times. When <b class="text-hsr-ice">Syzygy</b> stacks become <span class="text-desc">0</span>, Jingliu will exit the <b class="text-indigo-300">Spectral Transmigration</b> state.`,
      value: [
        { base: 40, growth: 1, style: 'curved' },
        { base: 90, growth: 9, style: 'curved' },
      ],
      level: talent,
      tag: AbilityTag.ENHANCE,
    },
    technique: {
      trace: 'Technique',
      title: `Shine of Truth`,
      content: `After using this Technique, creates a Special Dimension around Jingliu that lasts for <span class="text-desc">20</span> seconds, and all enemies in this Special Dimension will become <b class="text-hsr-ice">Frozen</b>. After entering combat with enemies in the Special Dimension, Jingliu immediately regenerates <span class="text-desc">15</span> Energy and obtains <span class="text-desc">1</span> stack(s) of <b class="text-hsr-ice">Syzygy</b>, with a <span class="text-desc">100%</span> <u>base chance</u> of <b class="text-hsr-ice">Freezing</b> enemy targets for <span class="text-desc">1</span> turn(s). While <b class="text-hsr-ice">Frozen</b>, enemy targets cannot take action, and receive <b class="text-hsr-ice">Ice Additional DMG</b> equal to <span class="text-desc">80%</span> of Jingliu's ATK at the start of every turn. Only <span class="text-desc">1</span> Dimension Effect created by allies can exist at the same time.`,
      tag: AbilityTag.IMPAIR,
    },
    a2: {
      trace: 'Ascension 2 Passive',
      title: `Deathrealm`,
      content: `While in the <b class="text-indigo-300">Spectral Transmigration</b> state, increases Effect RES by <span class="text-desc">35%</span>.`,
    },
    a4: {
      trace: 'Ascension 4 Passive',
      title: `Sword Champion`,
      content: `After using Transcendent Flash, the next <u>action advances</u> by <span class="text-desc">10%</span>.`,
    },
    a6: {
      trace: 'Ascension 6 Passive',
      title: `Frost Wraith`,
      content: `While in the <b class="text-indigo-300">Spectral Transmigration</b> state, increases DMG dealt by Ultimate by <span class="text-desc">20%</span>.`,
    },
    c1: {
      trace: 'Eidolon 1',
      title: `Moon Crashes Tianguan Gate`,
      content: `When using her Ultimate or Enhanced Skill, Jingliu's CRIT DMG increases by <span class="text-desc">24%</span> for <span class="text-desc">1</span> turn(s). If only one enemy target is attacked, the target will additionally be dealt <b class="text-hsr-ice">Ice DMG</b> equal to <span class="text-desc">100%</span> of Jingliu's ATK.`,
    },
    c2: {
      trace: 'Eidolon 2',
      title: `Crescent Shadows Qixing Dipper`,
      content: `After using Ultimate, increases the DMG of the next Enhanced Skill by <span class="text-desc">80%</span>.`,
    },
    c3: {
      trace: 'Eidolon 3',
      title: `Halfmoon Gapes Mercurial Haze`,
      content: `Ultimate Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Talent Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.`,
    },
    c4: {
      trace: 'Eidolon 4',
      title: `Lunarlance Shines Skyward Dome`,
      content: `During the <b class="text-indigo-300">Spectral Transmigration</b> state, the ATK gained from consuming teammates' HP is additionally increased by <span class="text-desc">90%</span> of the total HP consumed from the entire team. The cap for ATK gained this way also increases by <span class="text-desc">30%</span>.`,
    },
    c5: {
      trace: 'Eidolon 5',
      title: `Night Shades Astral Radiance`,
      content: `Skill Lv. <span class="text-desc">+2</span>, up to a maximum of Lv. <span class="text-desc">15</span>.
      <br />Basic ATK Lv. <span class="text-desc">+1</span>, up to a maximum of Lv. <span class="text-desc">10</span>.`,
    },
    c6: {
      trace: 'Eidolon 6',
      title: `Eclipse Hollows Corporeal Husk`,
      content: `When Jingliu enters the <b class="text-indigo-300">Spectral Transmigration</b> state, the <b class="text-hsr-ice">Syzygy</b> stack limit increases by <span class="text-desc">1</span>, and Jingliu obtains <span class="text-desc">1</span> stack(s) of <b class="text-hsr-ice">Syzygy</b>. While she is in the <b class="text-indigo-300">Spectral Transmigration</b> state, her CRIT DMG increases by <span class="text-desc">50%</span>.`,
    },
  }
}
