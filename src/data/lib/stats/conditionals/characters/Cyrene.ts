import { addTrueCopies, afterAllRows } from '../../trueDmg'
import { addDebuff, findCharacter } from '@src/core/utils/finder'
import _ from 'lodash'
import { StatsObjectKeys } from '../../baseConstant'
import { Element, PathType, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { toPercentage } from '@src/core/utils/data_format'
import { IContent } from '@src/domain/conditional'
import { DebuffTypes } from '@src/domain/constant'
import { calcScaling } from '@src/core/utils/calculator'
import { effect, deferRows, output, THRESHOLD_WEIGHT } from '@src/domain/stats'
import { ElementColor } from '@src/domain/constant'
import { defineKit, flat, percent, hitsFor } from '../kit'
import { cyreneText } from './text/Cyrene'

const hit = hitsFor(Element.ICE, Stats.HP)

export default defineKit(
  '1415',
  'Cyrene',
  (c) => ({
    basic: c >= 5 ? 1 : 0,
    skill: c >= 5 ? 2 : 0,
    ult: c >= 3 ? 2 : 0,
    talent: c >= 3 ? 2 : 0,
    memo_skill: c >= 3 ? 1 : 0,
    memo_talent: c >= 5 ? 1 : 0,
  }),
  cyreneText,
  ({ c, a, level, talents, team, index }) => {
    const { skill, memo_skill } = level
    const teamId = _.map(team, (item) => item.cId)
    const names = _.map(team, (item) => findCharacter(item?.cId)?.name)
    const chrysosBuffs: IContent[] = [
      {
        type: 'toggle',
        id: 'cyrene_tb',
        trace: `Memosprite Skill`,
        text: `Ode to Genesis`,
        short: 'Ode to Genesis',
        sub: 'ATK+, CR+',
        title: `Ode to Genesis`,
        content: `<i class="text-amber-600">Effective for the entire battle.</i> When used on Trailblazer (Remembrance), increases Trailblazer (Remembrance)'s ATK by a value equal to <span class="text-desc">${calcScaling(
          8,
          1.6,
          memo_skill,
          'linear',
        )}%</span> of <b>Demiurge</b>'s Max HP, and increases Trailblazer (Remembrance)'s CRIT Rate by a value equal to <span class="text-desc">${calcScaling(
          36,
          7.2,
          memo_skill,
          'linear',
        )}%</span> of <b>Demiurge</b>'s CRIT Rate. This effect also applies to <b>Mem</b>. After Trailblazer (Remembrance) uses Enhanced Basic ATK in this battle, <b>Demiurge</b> immediately gains <span class="text-desc">1</span> extra turn and automatically uses <b>Minuet of Blooms and Plumes</b>. If the target was defeated before this ability is used, it will be used on newly appeared enemy targets instead.`,
        show: _.includes(teamId, '8007'),
        default: false,
        debuffElement: Element.ICE,
      },
      {
        type: 'toggle',
        id: 'cyrene_aglaea',
        trace: `Memosprite Skill`,
        text: `Ode to Romance`,
        short: 'Ode to Romance',
        sub: 'DMG+, DEF PEN+',
        title: `Ode to Romance`,
        content: `<i class="text-amber-600">One-time effect.</i> When used on Aglaea, causes Aglaea to gain <b class="text-pink-300">Romantic</b> and immediately stacks <b>Garmentmaker</b>'s Memosprite Talent's SPD Boost effect to its max. After Aglaea or Garmentmaker uses an attack, consumes <b class="text-pink-300">Romantic</b> and regenerates <span class="text-desc">70</span> Energy. Increases DMG dealt by Aglaea and Garmentmaker by <span class="text-desc">${calcScaling(
          36,
          7.2,
          memo_skill,
          'linear',
        )}%</span>, and ignores <span class="text-desc">${calcScaling(
          18,
          3.6,
          memo_skill,
          'linear',
        )}%</span> of the target's DEF, lasting until Aglaea exits the <b class="text-desc">Supreme Stance</b> state.`,
        show: _.includes(teamId, '1402'),
        default: false,
        debuffElement: Element.LIGHTNING,
      },
      {
        type: 'toggle',
        id: 'cyrene_tribbie',
        trace: `Memosprite Skill`,
        text: `Ode to Passage`,
        short: 'Ode to Passage',
        sub: 'DEF PEN+, extra hit',
        title: `Ode to Passage`,
        content: `<i class="text-amber-600">Effective for the entire battle.</i> When used on Tribbie, causes DMG dealt by Tribbie to ignore <span class="text-desc">${calcScaling(
          6,
          1.2,
          memo_skill,
          'linear',
        )}%</span> of the enemy's DEF. When Tribbie launches <u>Follow-up ATK</u> and triggers the <b>Additional DMG</b> from Tribbie's Zone, it further deals <span class="text-desc">1</span> instance(s) of <b>Additional DMG</b>.`,
        show: _.includes(teamId, '1403'),
        default: false,
        debuffElement: Element.QUANTUM,
      },
      {
        type: 'toggle',
        id: 'cyrene_mydei',
        trace: `Memosprite Skill`,
        text: `Ode to Strife`,
        short: 'Ode to Strife',
        sub: 'CDMG+',
        title: `Ode to Strife`,
        content: `<i class="text-amber-600">One-time effect.</i> When used on Mydei, removes all Crowd Control debuffs inflicted on him. And if Mydei is in the <b class="text-red">Vendetta</b> state, he automatically uses <span class="text-desc">1</span> instance of <b>Godslayer Be God</b> without consuming <b>Charge</b>. Mydei's CRIT DMG increases by <span class="text-desc">${calcScaling(
          100,
          20,
          memo_skill,
          'linear',
        )}%</span> during this attack. If the target gets defeated before the use, then it will target the newly arriving enemy targets instead. If Mydei is not in the <b class="text-red">Vendetta</b> state, then advances Mydei's action by <span class="text-desc">100%</span>.`,
        show: _.includes(teamId, '1404'),
        default: false,
        debuffElement: Element.IMAGINARY,
      },
      {
        type: 'number',
        id: 'cyrene_cas',
        trace: `Memosprite Skill`,
        text: `Ode to Life and Death`,
        short: 'Ode to Life and Death',
        sub: 'Overflow %: Netherwing DMG+',
        title: `Ode to Life and Death`,
        content: `<i class="text-amber-600">Effective for the entire battle.</i> When used on Castorice, <b class="text-indigo-400">Newbud</b> can overflow up to <span class="text-desc">200%</span>. When summoning <b>Netherwing</b>, consumes all overflowed <b class="text-indigo-400">Newbud</b>, increases the DMG multiplier of the DMG dealt by <span class="text-desc">${calcScaling(
          0.12,
          0.024,
          memo_skill,
          'linear',
        ).toLocaleString('en', {
          maximumFractionDigits: 3,
        })}%</span> for every <span class="text-desc">1%</span> of overflow value consumed when the summoned <b>Netherwing</b> triggers the ability effect of its Talent, <b>Wings Sweep the Ruins</b>. If there are <span class="text-desc">2</span> enemy target(s) on the field or fewer when summoned, the DMG multiplier additionally increases by <span class="text-desc">${calcScaling(
          0.24,
          0.048,
          memo_skill,
          'linear',
        ).toLocaleString('en', {
          maximumFractionDigits: 3,
        })}%</span> when summoning.`,
        show: _.includes(teamId, '1407'),
        default: 0,
        min: 0,
        max: 100,
        debuffElement: Element.QUANTUM,
      },
      {
        type: 'toggle',
        id: 'cyrene_anaxa',
        trace: `Memosprite Skill`,
        text: `Ode to Reason`,
        short: 'Ode to Reason',
        sub: 'Anaxa: more Skill hits',
        title: `Ode to Reason`,
        content: `<i class="text-amber-600">One-time effect.</i> When used on Anaxa, recovers <span class="text-desc">1</span> Skill Point(s) for allies and allows Anaxa to take action immediately. Increases the number of Skill DMG instances by <span class="text-desc">3</span> for <span class="text-desc">1</span> turn. The next time Anaxa uses his Basic ATK or Skill, he gains <b class="text-desc">True Knowledge</b>: Increases the ATK of all Erudition Path characters by <span class="text-desc">${calcScaling(
          30,
          6,
          memo_skill,
          'linear',
        )}%</span> and Skill DMG dealt by <span class="text-desc">${flat(talents.unique_summon_skill)}%</span> until the start of Anaxa's next turn.`,
        show: _.includes(teamId, '1405'),
        default: false,
        debuffElement: Element.WIND,
      },
      {
        type: 'toggle',
        id: 'cyrene_hyacine',
        trace: `Memosprite Skill`,
        text: `Ode to Sky`,
        short: 'Ode to Sky',
        sub: 'Ica Healing+',
        title: `Ode to Sky`,
        content: `When <b>Demiurge</b> uses Memosprite Skill, causes Hyacine to gain <span class="text-desc">2</span> stacks of <b class="text-hsr-wind">Ode to Sky</b>. When used on Hyacine, regenerates <span class="text-desc">${calcScaling(
          12,
          2.4,
          memo_skill,
          'linear',
        )}</span> Energy for Hyacine. When Hyacine has <b class="text-hsr-wind">Ode to Sky</b> and is providing healing, additionally increases the healing value for <b>Little Ica</b>'s Memosprite Skill by an amount equal to <span class="text-desc">${calcScaling(
          36,
          7.2,
          memo_skill,
          'linear',
        )}%</span> of the healing value this time. After Hyacine uses Skill/Ultimate, consumes <span class="text-desc">1</span> stack of <b class="text-hsr-wind">Ode to Sky</b>.`,
        level: memo_skill,
        value: [{ base: 36, growth: 7.2, style: 'linear' }],
        show: false,
        default: false,
        debuffElement: Element.WIND,
      },
      {
        type: 'element',
        id: 'cyrene_cipher',
        trace: `Memosprite Skill`,
        text: `Ode to Trickery`,
        short: 'Ode to Trickery',
        sub: 'DMG+, Enemy DEF−',
        title: `Ode to Trickery`,
        content: `<i class="text-amber-600">Effective for the entire battle.</i> When used on Cipher, increases the DMG dealt by Cipher by <span class="text-desc">${calcScaling(
          18,
          3.6,
          memo_skill,
          'linear',
        )}%</span>, and decreases the DEF of the <b class="text-hsr-quantum">Patron</b> by <span class="text-desc">${calcScaling(
          10,
          2,
          memo_skill,
          'linear',
        )}%</span> and the DEF of enemy targets other than <b class="text-hsr-quantum">Patron</b> by <span class="text-desc">${calcScaling(
          6,
          1.2,
          memo_skill,
          'linear',
        )}%</span>.`,
        show: _.includes(teamId, '1406'),
        default: 'none',
        options: [
          { name: 'None', value: 'none' },
          { name: 'Cipher', value: 'patron' },
        ],
        debuffElement: Element.QUANTUM,
      },
      {
        type: 'toggle',
        id: 'cyrene_phainon',
        trace: `Memosprite Skill`,
        text: `Ode to Worldbearing`,
        short: 'Ode to Worldbearing',
        sub: 'CR+, CDMG+',
        title: `Ode to Worldbearing`,
        content: `<i class="text-amber-600">Effective for the entire battle.</i> After it is used on Phainon, Phainon gains <span class="text-desc">6</span> <b class="text-desc">Coreflames</b> as well as <b class="text-rose-500">Eternal Ignition</b> when Transforming. When Transforming, if <b class="text-desc">Coreflame</b> exceeds <span class="text-desc">12</span>, for each point in excess, Khaslana's CRIT DMG increases by <span class="text-desc">${calcScaling(
          6,
          1.2,
          memo_skill,
          'linear',
        )}%</span>, up to <span class="text-desc">${calcScaling(
          36,
          7.2,
          memo_skill,
          'linear',
        )}%</span>. While <b class="text-rose-500">Eternal Ignition</b> persists, increases Khaslana's CRIT Rate by <span class="text-desc">${calcScaling(
          8,
          1.6,
          memo_skill,
          'linear',
        )}%</span>. After Khaslana's extra turns are depleted, the Transformation does not end, but refreshes all of Khaslana's extra turns and gains <span class="text-desc">4</span> point(s) of <b class="text-red">Scourge</b>. At the start of Khaslana's extra turns, Khaslana consumes an amount of HP equal to <span class="text-desc">15%</span> of his current HP. After using an attack, deals <span class="text-desc">5</span> instances of <b>Additional DMG</b>, with each instance dealing <b class="text-hsr-fire">Fire Additional DMG</b> equal to <span class="text-desc">${calcScaling(
          5,
          1,
          memo_skill,
          'linear',
        )}%</span> of Khaslana's ATK to one random enemy.`,
        show: _.includes(teamId, '1408'),
        default: false,
        debuffElement: Element.PHYSICAL,
      },
      {
        type: 'toggle',
        id: 'cyrene_hysilens',
        trace: `Memosprite Skill`,
        text: `Ode to Ocean`,
        short: 'Ode to Ocean',
        sub: 'DMG+, DoT trigger',
        title: `Ode to Ocean`,
        content: `<i class="text-amber-600">One-time effect.</i> When used on Hysilens, Hysilens gains <b class="text-sky-400">Flowing Warmth</b>. After Hysilens uses an attack, consumes <b class="text-sky-400">Flowing Warmth</b> and regenerates <span class="text-desc">60</span> Energy for this unit. In this battle, increases DMG dealt by Hysilens by <span class="text-desc">${calcScaling(
          60,
          12,
          memo_skill,
          'linear',
        )}%</span>. After Hysilens uses Basic ATK/Skill to attack enemies, causes the DoT currently applied on the attacked enemy targets to immediately produce DMG equal to <span class="text-desc">${calcScaling(
          30,
          6,
          memo_skill,
          'linear',
        )}%</span>/<span class="text-desc">${calcScaling(40, 8, memo_skill, 'linear')}%</span> of the original DMG.`,
        show: _.includes(teamId, '1410'),
        default: false,
        debuffElement: Element.PHYSICAL,
      },
      {
        type: 'toggle',
        id: 'cyrene_cerydra',
        trace: `Memosprite Skill`,
        text: `Ode to Law`,
        short: 'Ode to Law',
        sub: 'Military Merit: CDMG+',
        title: `Ode to Law`,
        content: `<i class="text-amber-600">Effective for the entire battle.</i> After using on Cerydra, increases the CRIT DMG of the character with <b class="text-blue">Military Merit</b> by <span class="text-desc">${calcScaling(
          15,
          3,
          memo_skill,
          'linear',
        )}%</span>. After <b class="text-desc">Coup de Main</b> ends, Cerydra immediately gains <span class="text-desc">1</span> point(s) of <b>Charge</b>.`,
        show: _.includes(teamId, '1412'),
        default: false,
        debuffElement: Element.WIND,
      },
      {
        type: 'toggle',
        id: 'cyrene_evernight',
        trace: `Memosprite Skill`,
        text: `Ode to Time`,
        short: 'Ode to Time',
        sub: 'Evey DMG+, CDMG+',
        title: `Ode to Time`,
        content: `<i class="text-amber-600">Effective for the entire battle.</i> After it is used on Evernight, increases DMG dealt when <b>Evey</b> uses the Memosprite Skill <b>Dream, Dissolving, as Dew</b> by <span class="text-desc">${calcScaling(
          9,
          1.8,
          memo_skill,
          'linear',
        )}%</span>. After Evernight uses a Skill/Ultimate, additionally gains <span class="text-desc">1</span> <b class="text-indigo-300">Memoria</b> point(s). The CRIT DMG boost effect provided by the Skill is further increased by an amount equal to <span class="text-desc">${calcScaling(
          6,
          1.2,
          memo_skill,
          'linear',
        )}%</span> of Evernight's CRIT DMG.`,
        show: _.includes(teamId, '1413'),
        default: false,
        debuffElement: Element.ICE,
      },
      {
        type: 'toggle',
        id: 'cyrene_dhpt',
        trace: `Memosprite Skill`,
        text: `Ode to Earth`,
        short: 'Ode to Earth',
        sub: 'Souldragon extra DMG',
        title: `Ode to Earth`,
        content: `When <b>Demiurge</b> uses Memosprite Skill, grants <b class="text-hsr-physical">Ode to Earth</b> to Dan Heng • Permansor Terrae, and the next <span class="text-desc">3</span> attack(s) of <b class="text-hsr-physical">Souldragon</b> deals <b>Additional DMG</b> of of the <b class="text-desc">Bondmate</b>'s Type, equal to <span class="text-desc">${calcScaling(
          40,
          8,
          memo_skill,
          'linear',
        )}%</span> of the <b class="text-desc">Bondmate</b>'s <b class="text-indigo-300">Shield</b> Effect. When Dan Heng • Permansor Terrae holds <b class="text-hsr-physical">Ode to Earth</b>, the <b class="text-desc">Bondmate</b> deals <span class="text-desc">${calcScaling(
          12,
          2.4,
          memo_skill,
          'linear',
        )}%</span> more DMG. When used on Dan Heng • Permansor Terrae, additionally advances <b class="text-hsr-physical">Souldragon</b>'s action by <span class="text-desc">100%</span>. The <b class="text-hsr-physical">Souldragon</b>'s next action gains the enhance effects of Dan Heng • Permansor Terrae's Ultimate and the <b class="text-indigo-300">Shield</b> Effect provided by <b class="text-hsr-physical">Souldragon</b> is <span class="text-desc">150%</span> of its original <b class="text-indigo-300">Shield</b> value. Does not consume the enhancement <b>Charge</b> of Dan Heng • Permansor Terrae's Ultimate.`,
        show: _.includes(teamId, '1414'),
        default: false,
        debuffElement: Element.PHYSICAL,
      },
    ]
    talents.unique_summon_skill.content = talents.unique_summon_skill.content.replace('[[odes]]', () =>
      _.join(
        _.map(
          chrysosBuffs,
          (item) => `<br /><b class="text-unique-end">✦</b> <b class="${ElementColor[item.debuffElement]}">${
            item.text
          }</b>
        <br />${item.content}
        <br />`,
        ),
        '',
      ),
    )
    const content: IContent[] = [
      {
        type: 'number',
        id: 'recollection',
        trace: `Memosprite Skill`,
        text: `Ode to Ego`,
        short: 'Ode to Ego Hits',
        sub: 'Teammates: extra hits',
        title: `Ode to Ego`,
        content: `For every <span class="text-desc">1</span> different teammate (other than <b>Demiurge</b>) from whom Cyrene has gained <b class="text-pink-300">Recollection</b>, additionally deals <span class="text-desc">1</span> instance of <b class="text-hsr-ice">Ice DMG</b> equal to {{0}}% of <b>Demiurge</b>'s Max HP to one random enemy when <b>Demiurge</b> uses <b>Minuet of Blooms and Plumes</b>.`,
        value: [{ base: 30, growth: 6, style: 'linear' }],
        show: true,
        level: memo_skill,
        default: 3,
        min: 0,
        max: 6,
        unique: true,
      },
      ...chrysosBuffs,
      {
        type: 'number',
        id: 'cyrene_dhpt_shield',
        trace: `Memosprite Skill`,
        text: `Bondmate's Shield Effect`,
        short: "Bondmate's Shield Effect",
        sub: 'Shield value: extra DMG',
        title: `Bondmate's Shield Effect`,
        content: `The next <span class="text-desc">3</span> attack(s) of <b class="text-hsr-physical">Souldragon</b> deals <b>Additional DMG</b> of corresponding Type equal to {{0}}% of <b class="text-desc">Bondmate</b>'s <b class="text-indigo-300">Shield</b> Effect.`,
        value: [{ base: 40, growth: 8, style: 'linear' }],
        level: memo_skill,
        show: _.includes(teamId, '1414'),
        default: 2000,
        min: 0,
      },
      {
        type: 'toggle',
        id: 'true_knowledge',
        trace: `Memosprite Skill`,
        text: `True Knowledge`,
        short: 'True Knowledge',
        sub: 'Erudition: ATK+, Skill DMG+',
        title: `True Knowledge`,
        content: `Increases the ATK of all Erudition Path characters by {{0}}% and Skill DMG dealt by {{1}}% until the start of Anaxa's next turn.`,
        value: [
          { base: 30, growth: 6, style: 'linear' },
          { base: 20, growth: 4, style: 'linear' },
        ],
        level: memo_skill,
        show: _.includes(teamId, '1405'),
        default: true,
      },
      {
        type: 'number',
        id: 'phainon_excess_coreflame',
        trace: `Memosprite Skill`,
        text: `Ode Excess Coreflame`,
        short: 'Ode Excess Coreflame',
        sub: 'Excess Coreflame: CDMG+',
        title: `Ode Excess Coreflame`,
        content: `When Transforming, if <b class="text-desc">Coreflame</b> exceeds <span class="text-desc">12</span>, for each point in excess, Khaslana's CRIT DMG increases by {{0}}%, up to {{1}}%.`,
        value: [
          { base: 6, growth: 1.2, style: 'linear' },
          { base: 36, growth: 7.2, style: 'linear' },
        ],
        level: memo_skill,
        show: _.includes(teamId, '1408'),
        default: 6,
        min: 0,
        max: 6,
      },
      {
        type: 'toggle',
        id: 'cyrene_skill',
        text: `Cyrene Skill Zone`,
        short: talents.skill.title,
        sub: 'Extra True DMG',
        ...talents.skill,
        show: true,
        default: true,
        duration: 2,
        expireTurnStart: true,
      },
      {
        type: 'toggle',
        id: 'cyrene_ult',
        text: `Cyrene's Ult`,
        short: talents.ult.title,
        sub: 'CR+, Max HP+',
        ...talents.ult,
        show: true,
        default: true,
      },
      {
        type: 'number',
        id: 'cyrene_e2',
        text: `E2 Unique Buff Count`,
        short: talents.c2.title,
        sub: 'E2, Buffed allies: True DMG+',
        ...talents.c2,
        show: c >= 2,
        default: 0,
        min: 0,
        max: 4,
      },
      {
        type: 'number',
        id: 'cyrene_e4',
        text: `E4 Memo. Skill Trigger Count`,
        short: talents.c4.title,
        sub: 'E4, Triggers: Ego DMG+',
        ...talents.c4,
        show: c >= 4,
        default: 0,
        min: 0,
        max: 24,
      },
      {
        type: 'toggle',
        id: 'cyrene_e6',
        reapplies: c >= 6,
        debuff: true,
        text: `E6 DEF Shred`,
        short: talents.c6.title,
        sub: 'E6: Enemy DEF−',
        ...talents.c6,
        show: c >= 6,
        default: true,
      },
    ]

    return {
      content,
      teammate: [
        ...chrysosBuffs,
        'cyrene_skill',
        'cyrene_e2',
        'cyrene_e6',
        'cyrene_dhpt_shield',
        'true_knowledge',
        'phainon_excess_coreflame',
      ],
      ally: [
        {
          type: 'toggle',
          id: 'cyrene_non_ch',
          text: `Cyrene Non-Heir DMG Bonus`,
          short: talents.unique_summon_skill.title,
          sub: 'Non-Heir: DMG+',
          ...talents.unique_summon_skill,
          content: `When the target is not a Chrysos Heir, increases the target's DMG dealt by {{0}}% for <span class="text-desc">2</span> turn(s).`,
          value: [{ base: 20, growth: 4, style: 'linear' }],
          show: true,
          default: false,
        },
      ],
      summon: (x) => ({
        ...x,
        BASE_ATK: x.BASE_ATK,
        BASE_DEF: x.BASE_DEF,
        BASE_SPD: 0,
        ELEMENT: Element.NONE,
        BASE_HP: x.BASE_HP,
        [Stats.HP]: x[Stats.HP],
        [Stats.P_HP]: x[Stats.P_HP],
        [Stats.P_SPD]: [],
        [Stats.SPD]: [],
        SUMMON_ID: '1415',
        NAME: 'Demiurge',
        MAX_ENERGY: 0,
      }),
      hits: (form) => ({
        SKILL_SCALING: [],
        MEMO_SKILL_SCALING: [
          hit(
            TalentType.SERVANT,
            'Total Single Target DMG',
            [
              { scaling: calcScaling(0.3, 0.06, memo_skill, 'linear'), multiplier: Stats.HP },
              {
                scaling: calcScaling(0.3, 0.06, memo_skill, 'linear') + (0.06 * form.cyrene_e4 || 0),
                hits: form.recollection + (c >= 1 ? 12 : 0),
                multiplier: Stats.HP,
              },
            ],
            10,
            { property: TalentProperty.SERVANT, sum: true },
          ),
          hit(TalentType.SERVANT, 'AoE', calcScaling(0.3, 0.06, memo_skill, 'linear'), 10, {
            property: TalentProperty.SERVANT,
          }),
          hit(
            TalentType.SERVANT,
            'Ode Extra DMG',
            calcScaling(0.3, 0.06, memo_skill, 'linear') + (0.06 * form.cyrene_e4 || 0),
            0,
            { property: TalentProperty.SERVANT },
          ),
        ],
        ULT_SCALING: [],
        TECHNIQUE_SCALING: [],
        BASIC_SCALING: form.cyrene_ult
          ? [
              hit(
                TalentType.BA,
                'Max Single Target DMG',
                [{ scaling: percent(talents.normal_alt), multiplier: Stats.HP, hits: 2 }],
                5,
                { sum: true, hitSplit: [0.5, 0.15, 0.35] },
              ),
              hit(TalentType.BA, 'Single Instance', percent(talents.normal_alt), 5),
            ]
          : [hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, { sum: true })],
      }),
      buffs: [
        { stat: Stats.CRIT_RATE, name: `Ultimate`, value: percent(talents.ult), when: (f) => f.cyrene_ult, memo: true },
        {
          stat: Stats.P_HP,
          name: `Memosprite Talent`,
          value: percent(talents.summon_talent),
          when: (f) => f.cyrene_ult,
          memo: true,
          from: 'Demiurge',
        },
        { stat: Stats.ALL_DMG, name: `Talent`, value: percent(talents.talent), when: () => true, to: 'memo' },
        {
          stat: Stats.ALL_DMG,
          name: `Talent`,
          value: percent(talents.talent),
          when: () => true,
          to: 'team',
        },
        {
          stat: StatsObjectKeys.DEF_REDUCTION,
          name: `Eidolon 6`,
          value: 0.2,
          when: (f) => f.cyrene_e6,
          to: 'team',
          memo: true,
          debuff: DebuffTypes.DEF_RED,
        },
        { flag: StatsObjectKeys.CYRENE_SKILL_LEVEL, set: memo_skill, when: () => true },
        { flag: StatsObjectKeys.BA_ALT, when: (f) => f.cyrene_ult },
      ],
      shared: (base, _1, aForm) => {
        // "ally character": the memosprite does not get it
        if (aForm.cyrene_non_ch && !base.SUMMON_ID) {
          base[Stats.ALL_DMG].push({
            name: `Memosprite Skill`,
            source: 'Cyrene',
            value: percent(talents.unique_summon_skill),
          })
        }
      },
      post: (x, form, { debuffs, globalMod }, _3, allForm, globalCallback) => {
        if (x.SUMMON_STATS) {
          // counted during set-up, so that whatever counts debuffs sees it
          if (form.cyrene_skill && form.cyrene_cipher !== 'none' && _.some(team, { cId: '1406' }))
            addDebuff(debuffs, DebuffTypes.DEF_RED)

          // fixed grants run with the set-up callbacks, so that stat checks see them
          globalCallback.push(function (_b, _d, _w, all) {
            if (!form.cyrene_skill) return all
            _.forEach(all, (t, i) => {
              if (
                _.includes(teamId, '1405') &&
                t.PATH === PathType.ERUDITION &&
                form.cyrene_anaxa &&
                form.true_knowledge
              ) {
                t[Stats.P_ATK].push({
                  name: `True Knowledge`,
                  source: 'Cyrene',
                  value: calcScaling(0.3, 0.06, memo_skill, 'linear'),
                })
              }
              if (t.ID === '1408' && form.cyrene_phainon && allForm[i].phainon_transform) {
                t[Stats.CRIT_RATE].push({
                  name: `Eternal Ignition`,
                  source: 'Cyrene',
                  value: calcScaling(0.08, 0.016, memo_skill, 'linear'),
                })
                if (form.phainon_excess_coreflame) {
                  t[Stats.CRIT_DMG].push({
                    name: `Ode to Worldbearing`,
                    source: 'Cyrene',
                    value: calcScaling(0.06, 0.012, memo_skill, 'linear') * form.phainon_excess_coreflame,
                  })
                }
              }
              if (t.ID === '1412' && form.cyrene_cerydra) {
                const meritIndex = +allForm[i].military_merit - 1
                all[meritIndex]?.[Stats.CRIT_DMG].push({
                  name: `Ode to Law`,
                  source: meritIndex === index ? 'Self' : 'Cyrene',
                  value: calcScaling(0.15, 0.03, memo_skill, 'linear'),
                })
              }
            })
            return all
          })
          if (form.cyrene_skill) {
            const share = percent(talents.skill) + (0.06 * form.cyrene_e2 || 0)
            afterAllRows(globalCallback, (all) =>
              _.forEach(all, (unit) =>
                _.forEach(
                  [
                    unit.BASIC_SCALING,
                    unit.SKILL_SCALING,
                    unit.ULT_SCALING,
                    unit.TALENT_SCALING,
                    unit.MEMO_SKILL_SCALING,
                    unit.MEMO_TALENT_SCALING,
                  ],
                  (list) =>
                    addTrueCopies(
                      list,
                      share,
                      'Cyrene',
                      (row) =>
                        ![TalentProperty.HEAL, TalentProperty.SHIELD, TalentProperty.TRUE].includes(row.property) &&
                        (row.property !== TalentProperty.DOT || row.detonate),
                    ),
                ),
              ),
            )
          }
          globalCallback.push(
            effect(
              {
                id: '1415:kit:ode',
                reads: ['cyrene_cipher', 'cipher_patron'],
                label: "Ode buffs, some from Cyrene's stats",
                source: 'Memosprite Skill',
                kind: 'snapshot',
                weight: 99,
              },
              function (_b, _d, _w, all) {
                if (form.cyrene_skill) {
                  const cyrene = all[index]
                  _.forEach(all, (t, i) => {
                    // Hysilens (Has to be here for DOT to get True DMG)
                    if (t.ID === '1410' && form.cyrene_hysilens) {
                      t[Stats.ALL_DMG].push({
                        name: `Ode to Ocean`,
                        source: 'Cyrene',
                        value: calcScaling(0.6, 0.12, memo_skill, 'linear'),
                      })
                      deferRows(() => {
                        const dots = _.flatMap(all, (item) => item.DOT_SCALING)
                        t.BASIC_SCALING.push(
                          ..._.map(dots, (item, i) => ({
                            ...item,
                            chance: undefined,
                            name: `${names?.[item.overrideIndex]}'s ${item.name}`.replace('DMG', 'Detonation'),
                            ofOriginal: calcScaling(0.3, 0.06, memo_skill, 'linear'),
                            sum: true,
                            detonate: true,
                          })),
                        )
                        t.SKILL_SCALING.push(
                          ..._.map(dots, (item, i) => ({
                            ...item,
                            chance: undefined,
                            name: `${names?.[item.overrideIndex]}'s ${item.name}`.replace('DMG', 'Detonation'),
                            ofOriginal: calcScaling(0.4, 0.08, memo_skill, 'linear'),
                            sum: true,
                            detonate: true,
                          })),
                        )
                      })
                    }
                    deferRows(() => {
                      _.forEach(
                        [
                          t.BASIC_SCALING,
                          t.SKILL_SCALING,
                          t.ULT_SCALING,
                          t.TALENT_SCALING,
                          t.MEMO_SKILL_SCALING,
                          t.MEMO_TALENT_SCALING,
                        ],
                        (s) => {
                          // Phainon Fire DMG
                          if (t.ID === '1408' && form.cyrene_phainon && allForm[i].phainon_transform) {
                            s.push(
                              hit(
                                TalentType.NONE,
                                `Cyrene Ode Additional DMG`,
                                [{ scaling: calcScaling(0.05, 0.01, skill, 'curved'), multiplier: Stats.ATK }],
                                0,
                                { multiplier: 5, property: TalentProperty.ADD, element: Element.FIRE, sum: true },
                              ),
                            )
                          }
                        },
                      )
                    })
                    // Trailblazer
                    if (t.ID === '8007' && form.cyrene_tb) {
                      t[Stats.ATK].push({
                        name: `Ode to Trailblaze`,
                        source: 'Cyrene',
                        value: calcScaling(0.08, 0.016, memo_skill, 'linear') * cyrene.getHP(),
                        base: cyrene.getHP(),
                        multiplier: calcScaling(0.08, 0.016, memo_skill, 'linear'),
                      })
                      t[Stats.CRIT_RATE].push({
                        name: `Ode to Trailblaze`,
                        source: 'Cyrene',
                        value: calcScaling(0.36, 0.072, memo_skill, 'linear') * cyrene.getValue(Stats.CRIT_RATE),
                        base: toPercentage(cyrene.getValue(Stats.CRIT_RATE)),
                        multiplier: calcScaling(0.36, 0.072, memo_skill, 'linear'),
                      })
                      t.SUMMON_STATS[Stats.ATK].push({
                        name: `Ode to Trailblaze`,
                        source: 'Cyrene',
                        value: calcScaling(0.08, 0.016, memo_skill, 'linear') * cyrene.getHP(),
                        base: cyrene.getHP(),
                        multiplier: calcScaling(0.08, 0.016, memo_skill, 'linear'),
                      })
                      t.SUMMON_STATS[Stats.CRIT_RATE].push({
                        name: `Ode to Trailblaze`,
                        source: 'Cyrene',
                        value: calcScaling(0.36, 0.072, memo_skill, 'linear') * cyrene.getValue(Stats.CRIT_RATE),
                        base: toPercentage(cyrene.getValue(Stats.CRIT_RATE)),
                        multiplier: calcScaling(0.36, 0.072, memo_skill, 'linear'),
                      })
                    }
                    // Aglaea
                    if (t.ID === '1402' && form.cyrene_aglaea && allForm[i].supreme_stance) {
                      t[Stats.ALL_DMG].push({
                        name: `Ode to Romance`,
                        source: 'Cyrene',
                        value: calcScaling(0.36, 0.072, memo_skill, 'linear'),
                      })
                      t.DEF_PEN.push({
                        name: `Ode to Romance`,
                        source: 'Cyrene',
                        value: calcScaling(0.18, 0.036, memo_skill, 'linear'),
                      })
                      t.SUMMON_STATS[Stats.ALL_DMG].push({
                        name: `Ode to Romance`,
                        source: 'Cyrene',
                        value: calcScaling(0.36, 0.072, memo_skill, 'linear'),
                      })
                      t.SUMMON_STATS.DEF_PEN.push({
                        name: `Ode to Romance`,
                        source: 'Cyrene',
                        value: calcScaling(0.18, 0.036, memo_skill, 'linear'),
                      })
                    }
                    // Tribbie
                    if (t.ID === '1403' && form.cyrene_tribbie) {
                      t.DEF_PEN.push({
                        name: `Ode to Passage`,
                        source: 'Cyrene',
                        value: calcScaling(0.06, 0.012, memo_skill, 'linear'),
                      })
                    }
                    // Mydei
                    deferRows(() => {
                      if (t.ID === '1404' && form.cyrene_mydei && allForm[i].vendetta) {
                        t.MEMO_SKILL_SCALING = _.map(t.MEMO_SKILL_SCALING, (item) => ({
                          ...item,
                          cd: calcScaling(1, 0.2, memo_skill, 'linear'),
                        }))
                      }
                    })
                    // Castorice
                    deferRows(() => {
                      if (t.ID === '1407' && form.cyrene_cas) {
                        t.MEMO_TALENT_SCALING = _.map(t.MEMO_TALENT_SCALING, (item) => {
                          if (item.property !== TalentProperty.SERVANT) return item
                          return {
                            ...item,
                            value: _.map(item.value, (v) => ({
                              ...v,
                              scaling:
                                v.scaling +
                                (globalMod.enemy_count <= 2
                                  ? calcScaling(0.0036, 0.000072, memo_skill, 'linear')
                                  : calcScaling(0.0012, 0.000024, memo_skill, 'linear')) *
                                  form.cyrene_cas,
                            })),
                          }
                        })
                      }
                    })
                    // Anaxa
                    deferRows(() => {
                      if (t.ID === '1405' && form.cyrene_anaxa) {
                        const total = _.find(t.SKILL_SCALING, (item) => item.name === 'Total Single Target DMG')
                        total.value[0].hits = 8
                      }
                    })
                    if (
                      _.includes(teamId, '1405') &&
                      t.PATH === PathType.ERUDITION &&
                      form.cyrene_anaxa &&
                      form.true_knowledge
                    ) {
                      t.SKILL_DMG.push({
                        name: `True Knowledge`,
                        source: 'Cyrene',
                        value: percent(talents.unique_summon_skill),
                      })
                    }
                    // Hyacine (Not Sure About Wording)
                    // Cipher
                    if (t.ID === '1406' && form.cyrene_cipher !== 'none') {
                      t[Stats.ALL_DMG].push({
                        name: `Ode to Trickery`,
                        source: 'Cyrene',
                        value: calcScaling(0.18, 0.036, memo_skill, 'linear'),
                      })
                    }
                    if (_.includes(teamId, '1406') && form.cyrene_cipher !== 'none') {
                      // the Patron loses more DEF than other enemies
                      const patron = allForm[_.indexOf(teamId, '1406')]?.cipher_patron !== false
                      const reduction = {
                        name: `Ode to Trickery`,
                        source: 'Cyrene',
                        value: patron
                          ? calcScaling(0.1, 0.02, memo_skill, 'linear')
                          : calcScaling(0.06, 0.012, memo_skill, 'linear'),
                      }
                      t.DEF_REDUCTION.push(reduction)
                      t.SUMMON_STATS?.DEF_REDUCTION.push(reduction)
                    }
                    // Phainon
                    if (t.ID === '1408' && form.cyrene_phainon && allForm[i].phainon_transform) {
                    }
                    // Evernight
                    deferRows(() => {
                      if (_.includes(teamId, '1413') && form.cyrene_evernight && allForm[i].memoria >= 16) {
                        t.MEMO_SKILL_SCALING = _.map(t.MEMO_SKILL_SCALING, (item) => ({
                          ...item,
                          bonus: calcScaling(0.09, 0.018, memo_skill, 'linear'),
                        }))
                      }
                    })
                    // Terravox
                    if (t.ID === '1414' && form.cyrene_dhpt) {
                      const bondmateIndex = +allForm[i].bondmate - 1
                      all[bondmateIndex]?.[Stats.ALL_DMG].push({
                        name: `Ode to Earth`,
                        source: bondmateIndex === index ? 'Self' : 'Cyrene',
                        value: calcScaling(0.12, 0.024, memo_skill, 'linear'),
                      })
                      deferRows(() => {
                        // no Shield, no hit: a 0 base would fall back to the Bondmate's DEF
                        if (!form.cyrene_dhpt_shield) return
                        all[_.findIndex(teamId, (item) => item === '1414')]?.TALENT_SCALING.push(
                          hit(
                            TalentType.NONE,
                            `Ode - Bondmate Additional DMG`,
                            [
                              {
                                scaling: calcScaling(0.4, 0.08, memo_skill, 'linear'),
                                multiplier: Stats.DEF,
                                override: form.cyrene_dhpt_shield,
                                label: 'Shield',
                              },
                            ],
                            0,
                            {
                              property: TalentProperty.ADD,
                              element: all[bondmateIndex]?.ELEMENT || t.ELEMENT,
                              overrideIndex: bondmateIndex,
                              summon: true,
                              sum: true,
                            },
                          ),
                        )
                      })
                      deferRows(() => {
                        t.TALENT_SCALING.push(
                          // only the Shields: Souldragon's DMG is listed here too
                          ..._.map(_.filter(t.TALENT_SCALING, { property: TalentProperty.SHIELD }), (item) => ({
                            ...item,
                            name: `Ode - ${item.name}`,
                            multiplier: 1.5,
                          })),
                        )
                      })
                    }
                  })
                }
                return all
              },
            ),
          )
        }
        // the memosprite's pass would grant it a second time
        if (a.a6 && !x.SUMMON_ID) {
          const meta = { id: '1415:kit:a6', label: 'Cyrene: Ascension 6 Passive', kind: 'threshold' as const }
          x.CALLBACK.push(
            output(
              effect({ ...meta, weight: THRESHOLD_WEIGHT }, (self, _d, _w, all) => {
                const spd = self.getSpd()

                if (spd >= 180) {
                  _.forEach(all, (t, ii) => {
                    t[Stats.ALL_DMG].push({
                      name: `Ascension 6 Passive`,
                      source: index === ii ? 'Self' : 'Cyrene',
                      value: 0.2,
                    })
                    if (t.SUMMON_STATS) {
                      t.SUMMON_STATS[Stats.ALL_DMG].push({
                        name: `Ascension 6 Passive`,
                        source: 'Cyrene',
                        value: 0.2,
                      })
                    }
                  })
                  self.ICE_RES_PEN.push({
                    name: `Ascension 6 Passive`,
                    source: 'Self',
                    value: _.min([spd - 180, 60]) / 50,
                    multiplier: 0.02,
                    base: _.min([spd - 180, 60]),
                  })
                  self.SUMMON_STATS.ICE_RES_PEN.push({
                    name: `Ascension 6 Passive`,
                    source: 'Cyrene',
                    value: _.min([spd - 180, 60]) / 50,
                    multiplier: 0.02,
                    base: _.min([spd - 180, 60]),
                  })
                }
                return self
              }),
            ),
          )
        }
      },
    }
  },
)
