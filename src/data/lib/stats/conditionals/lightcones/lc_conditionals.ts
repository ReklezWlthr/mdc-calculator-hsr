import { effect, output } from '@src/domain/stats'
import { calcRefinement } from '@src/core/utils/data_format'
import {
  addDebuff,
  checkBuffExist,
  checkInclusiveKey,
  countOwnDebuffs,
  findCharacter,
  findContentById,
} from '@src/core/utils/finder'
import { IWeaponContent } from '@src/domain/conditional'
import { DebuffTypes, getEnemyHp } from '@src/domain/constant'
import { Element, PathType, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import _ from 'lodash'
import { StatsObject, StatsObjectKeys, TalentTypeMap } from '../../baseConstant'
import { ActionBarSummon } from '@src/data/db/characters'

export const LCConditionals: IWeaponContent[] = [
  {
    type: 'toggle',
    text: `Mirage Fizzle`,
    short: 'Mirage Fizzle',
    sub: 'DMG+, Ult DMG+',
    show: true,
    default: true,
    duration: 1,
    id: '23024',
    debuff: true,
    scaling: (base, form, r, { debuffs }) => {
      if (form['23024']) {
        addDebuff(debuffs, DebuffTypes.OTHER)
        base[Stats.ALL_DMG].push({
          name: 'Mirage Fizzle',
          source: 'Along the Passing Shore',
          value: calcRefinement(0.24, 0.04, r),
        })
        base.ULT_DMG.push({
          name: 'Mirage Fizzle',
          source: 'Along the Passing Shore',
          value: calcRefinement(0.24, 0.04, r),
        })
        base.CALLBACK.push((x, _d, _w, a) => {
          _.forEach(a, (t) => {
            t.ADD_DEBUFF.push({
              name: 'Mirage Fizzle',
              source: t.NAME === x.NAME ? 'Self' : x.NAME,
            })
          })
          return x
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Disputation`,
    short: 'Disputation',
    sub: 'DMG+, FUA DEF PEN+',
    show: true,
    default: true,
    duration: 2,
    id: '23020',
    scaling: (base, form, r) => {
      if (form['23020']) {
        base[Stats.ALL_DMG].push({
          name: 'Disputation',
          source: 'Baptism of Pure Thought',
          value: calcRefinement(0.36, 0.06, r),
        })
        base.FUA_DEF_PEN.push({
          name: 'Disputation',
          source: 'Baptism of Pure Thought',
          value: calcRefinement(0.24, 0.04, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Somnus Corpus`,
    short: 'Somnus Corpus',
    sub: 'Next FUA DMG+',
    show: true,
    default: true,
    id: '23010',
    scaling: (base, form, r) => {
      if (form['23010']) {
        base.FUA_DMG.push({
          name: 'Somnus Corpus',
          source: 'Before Dawn',
          value: calcRefinement(0.48, 0.08, r),
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Dragon's Call Stacks`,
    short: `Dragon's Call`,
    sub: 'Stacks: ATK+, ERR+',
    show: true,
    default: 1,
    min: 0,
    max: 2,
    duration: 2,
    id: '23015',
    scaling: (base, form, r) => {
      if (form['23015']) {
        base[Stats.P_ATK].push({
          name: `Dragon's Call`,
          source: 'Brighter Than the Sun',
          value: calcRefinement(0.18, 0.03, r) * form['23015'],
        })
        base[Stats.ERR].push({
          name: `Dragon's Call`,
          source: 'Brighter Than the Sun',
          value: calcRefinement(0.06, 0.01, r) * form['23015'],
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Target HP <= 50%`,
    sub: 'Enemy HP ≤50%: CR+',
    auto: true, // follows Enemy HP %
    show: true,
    default: true,
    id: '24001',
    reapplies: false, // new enemies are at full HP
    scaling: (base, form, r, { globalMod }) => {
      if (getEnemyHp(globalMod) <= 50) {
        base[Stats.CRIT_RATE] = _.map(base[Stats.CRIT_RATE], (item) =>
          item.source === 'Cruising in the Stellar Sea'
            ? {
                ...item,
                value: item.value * 2,
              }
            : item,
        )
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `On-Kill ATK Bonus`,
    sub: 'On kill: ATK+',
    show: true,
    default: true,
    duration: 2,
    id: '24001_2',
    short: 'ATK Boost',
    scaling: (base, form, r) => {
      if (form['24001_2']) {
        base[Stats.P_ATK].push({
          name: `Passive`,
          source: 'Cruising in the Stellar Sea',
          value: calcRefinement(0.2, 0.05, r),
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Number of Targets Hit`,
    sub: 'Targets hit: ATK+',
    show: true,
    default: 5,
    min: 0,
    max: 5,
    id: '24004',
    short: 'ATK Boost',
    scaling: (base, form, r) => {
      if (form['24004']) {
        base[Stats.P_ATK].push({
          name: `Passive`,
          source: 'Eternal Calculus',
          value: calcRefinement(0.04, 0.01, r) * form['24004'],
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Targets Hit >= 3`,
    sub: '3+ targets hit: SPD+',
    show: true,
    default: true,
    duration: 1,
    id: '24004_1',
    short: 'SPD Boost',
    scaling: (base, form, r) => {
      if (form['24004_1']) {
        base[Stats.P_SPD].push({
          name: `Passive`,
          source: 'Eternal Calculus',
          value: calcRefinement(0.08, 0.02, r),
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Cantillation Stacks`,
    short: 'Cantillation',
    sub: 'Stacks: ERR+',
    show: true,
    default: 0,
    min: 0,
    max: 5,
    id: '23026',
    scaling: (base, form, r) => {
      if (form['23026']) {
        base[Stats.ERR].push({
          name: `Cantillation`,
          source: 'Flowing Nightglow',
          value: calcRefinement(0.03, 0.005, r) * form['23026'],
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Eclipse Stacks`,
    short: 'Eclipse',
    sub: 'Stacks: DMG+, 3: DEF PEN+',
    show: true,
    default: 3,
    min: 0,
    max: 3,
    id: '23014',
    scaling: (base, form, r) => {
      if (form['23014']) {
        base[Stats.ALL_DMG].push({
          name: `Eclipse`,
          source: 'I Shall Be My Own Sword',
          value: calcRefinement(0.14, 0.025, r) * form['23014'],
        })
        if (form['23014'] >= 3)
          base.DEF_PEN.push({
            name: `Eclipse (3+)`,
            source: 'I Shall Be My Own Sword',
            value: calcRefinement(0.12, 0.02, r),
          })
      }
      return base
    },
  },
  // {
  //   type: 'toggle',
  //   text: `Skill ATK/EHR Bonus`,
  //   show: true,
  //   default: false,
  //   id: '23004',
  //   scaling: (base, form, r) => {
  //     if (form['23004']) {
  //       base[Stats.EHR].push({
  //         name: `Passive`,
  //         source: 'In the Name of the World',
  //         value: calcRefinement(0.18, 0.03, r),
  //       })
  //       base[Stats.P_ATK].push({
  //         name: `Passive`,
  //         source: 'In the Name of the World',
  //         value: calcRefinement(0.24, 0.04, r),
  //       })
  //     }
  //     return base
  //   },
  // },
  {
    type: 'toggle',
    text: `Shielded CRIT DMG Bonus`,
    sub: 'Gave a Shield: CDMG+',
    show: true,
    default: false,
    duration: 2,
    id: '23023',
    short: 'CRIT DMG Boost',
    scaling: (base, form, r) => {
      if (form['23023']) {
        base[Stats.CRIT_DMG].push({
          name: `Passive`,
          source: 'Inherently Unjust Destiny',
          value: calcRefinement(0.4, 0.06, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Attacked DEF Bonus`,
    sub: 'Attacked: DEF+',
    show: true,
    default: false,
    id: '23005',
    scaling: (base, form, r) => {
      if (form['23005']) {
        base[Stats.P_DEF].push({
          name: `Passive`,
          source: 'Moment of Victory',
          value: calcRefinement(0.24, 0.04, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `On-Break DMG Bonus`,
    sub: 'Weakness Break: DMG+',
    show: true,
    default: true,
    duration: 1,
    id: '23000',
    short: 'DMG Boost',
    scaling: (base, form, r, { globalMod }) => {
      base[Stats.P_ATK].push({
        name: `Passive`,
        source: 'Night on the Milky Way',
        value: calcRefinement(0.09, 0.015, r) * globalMod.enemy_count,
      })
      if (form['23000']) {
        base[Stats.ALL_DMG].push({
          name: `Passive`,
          source: 'Night on the Milky Way',
          value: calcRefinement(0.3, 0.05, r),
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `ATK Bonus Stacks`,
    sub: 'Stacks: ATK+',
    show: true,
    default: 4,
    min: 0,
    max: 4,
    id: '24000',
    short: 'ATK Boost',
    scaling: (base, form, r) => {
      if (form['24000']) {
        base[Stats.P_ATK].push({
          name: `Passive`,
          source: 'On the Fall of an Aeon',
          value: calcRefinement(0.08, 0.02, r) * form['24000'],
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `On-Break DMG Bonus`,
    sub: 'Weakness Break: DMG+',
    show: true,
    default: true,
    duration: 2,
    id: '24000_1',
    short: 'DMG Boost',
    scaling: (base, form, r) => {
      if (form['24000_1']) {
        base[Stats.ALL_DMG].push({
          name: `Passive`,
          source: 'On the Fall of an Aeon',
          value: calcRefinement(0.12, 0.03, r),
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `SPD Bonus Stacks`,
    sub: 'Stacks: SPD+',
    show: true,
    default: 0,
    min: 0,
    max: 3,
    id: '23006',
    short: 'SPD Boost',
    scaling: (base, form, r) => {
      if (form['23006']) {
        base[Stats.P_SPD].push({
          name: `Passive`,
          source: 'Patience Is All You Need',
          value: calcRefinement(0.048, 0.008, r) * form['23006'],
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Missed CRIT Rate Bonus`,
    sub: 'Missed CRIT: CR+',
    show: true,
    default: true,
    duration: 1,
    id: '23012',
    short: 'CRIT Rate Boost',
    scaling: (base, form, r) => {
      if (form['23012']) {
        base[Stats.CRIT_RATE].push({
          name: `Passive`,
          source: 'Sleep Like the Dead',
          value: calcRefinement(0.36, 0.06, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Post-Ult DoT Bonus`,
    sub: 'After Ult: DoT DMG+',
    show: true,
    default: true,
    duration: 2,
    id: '24003',
    short: 'DoT Boost',
    scaling: (base, form, r) => {
      if (form['24003']) {
        base.DOT_DMG.push({
          name: `Passive`,
          source: 'Solitary Healing',
          value: calcRefinement(0.24, 0.06, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Kinship DMG Bonus`,
    sub: 'Kill or hit: DMG+',
    show: true,
    default: true,
    id: '23002',
    short: 'DMG Boost',
    scaling: (base, form, r) => {
      if (form['23002']) {
        base[Stats.ALL_DMG].push({
          name: `Passive`,
          source: 'Something Irreplaceable',
          value: calcRefinement(0.24, 0.08, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Shielded DMG Reduction`,
    sub: 'Shielded: DMG taken−',
    show: true,
    default: true,
    id: '24002',
    scaling: (base, form, r) => {
      if (form['24002']) {
        base.DMG_REDUCTION.push({
          name: `Passive`,
          source: 'Texture of Memories',
          value: calcRefinement(0.12, 0.03, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `HP Loss DMG Bonus`,
    sub: 'HP lost: DMG+',
    show: true,
    default: true,
    id: '23009',
    short: 'DMG Boost',
    scaling: (base, form, r) => {
      if (form['23009']) {
        base[Stats.ALL_DMG].push({
          name: `Passive`,
          source: 'The Unreachable Side',
          value: calcRefinement(0.24, 0.04, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Ult & FuA DEF PEN`,
    sub: 'Ult, FUA: DEF PEN+',
    show: true,
    default: true,
    duration: 2,
    id: '23028',
    short: 'Promise',
    scaling: (base, form, r) => {
      if (form['23028']) {
        base.ULT_DEF_PEN.push({
          name: `Passive`,
          source: 'Yet Hope Is Priceless',
          value: calcRefinement(0.2, 0.04, r),
        })
        base.FUA_DEF_PEN.push({
          name: `Passive`,
          source: 'Yet Hope Is Priceless',
          value: calcRefinement(0.2, 0.04, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Current HP <= Target`,
    sub: 'Higher HP% enemy: DMG+',
    show: true,
    default: true,
    id: '21012',
    scaling: (base, form, r) => {
      if (form['21012']) {
        base[Stats.ALL_DMG] = _.map(base[Stats.ALL_DMG], (item) =>
          item.source === 'A Secret Vow' ? { ...item, value: item.value * 2 } : item,
        )
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Post-Ult SPD Bonus`,
    sub: 'After Ult: SPD+',
    show: true,
    default: true,
    duration: 2,
    id: '21045',
    short: 'SPD Boost',
    scaling: (base, form, r) => {
      if (form['21045']) {
        base[Stats.P_SPD].push({
          name: `Passive`,
          source: 'After the Charmony Fall',
          value: calcRefinement(0.08, 0.02, r),
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Shielded Ally Count`,
    sub: 'Shielded allies: DMG+',
    show: true,
    default: 4,
    min: 0,
    max: 4,
    id: '21043',
    short: 'DMG Boost',
    scaling: (base, form, r) => {
      if (form['21043']) {
        base[Stats.ALL_DMG].push({
          name: 'Passive',
          source: 'Concert for Two',
          value: form['21043'] * calcRefinement(0.04, 0.01, r),
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Good Fortune Stacks`,
    short: 'Good Fortune',
    sub: 'Stacks: CDMG+',
    show: true,
    default: 4,
    min: 0,
    max: 4,
    id: '21037',
    scaling: (base, form, r) => {
      if (form['21037']) {
        base[Stats.CRIT_DMG].push({
          name: 'Good Fortune',
          source: 'Final Victor',
          value: form['21037'] * calcRefinement(0.08, 0.01, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `HP Lost >= 25%`,
    sub: 'HP lost 25%+: DMG+',
    show: true,
    default: true,
    duration: 2,
    id: '21038',
    short: 'DMG Boost',
    scaling: (base, form, r) => {
      if (form['21038']) {
        base[Stats.ALL_DMG].push({
          name: 'Passive',
          source: 'Flames Afar',
          value: calcRefinement(0.25, 0.0625, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Post-Ult DMG Bonus`,
    sub: 'After Ult: DMG+',
    show: true,
    default: true,
    duration: 1,
    id: '22002',
    short: 'DMG Boost',
    scaling: (base, form, r) => {
      if (form['22002']) {
        base[Stats.ALL_DMG].push({
          name: 'Passive',
          source: `For Tomorrow's Journey`,
          value: calcRefinement(0.18, 0.03, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `On-Kill CRIT DMG`,
    sub: 'On kill: CDMG+',
    show: true,
    default: true,
    duration: 3,
    id: '21020',
    short: 'CRIT DMG Boost',
    scaling: (base, form, r) => {
      if (form['21020']) {
        base[Stats.CRIT_DMG].push({
          name: 'Passive',
          source: `Geniuses' Repose`,
          value: calcRefinement(0.24, 0.06, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Skill Healing Bonus`,
    sub: 'After Skill: Healing+',
    show: true,
    default: true,
    duration: 2,
    id: '22001',
    short: 'Outgoing Healing Boost',
    scaling: (base, form, r) => {
      if (form['22001']) {
        base[Stats.HEAL].push({
          name: 'Passive',
          source: `Hey, Over Here`,
          value: calcRefinement(0.16, 0.03, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Post-Ult CRIT Rate`,
    sub: 'After Ult: CR+',
    show: true,
    default: true,
    duration: 2,
    id: '21042',
    short: 'CRIT Rate Boost',
    scaling: (base, form, r) => {
      if (form['21042']) {
        base[Stats.CRIT_RATE].push({
          name: 'Passive',
          source: `Indelible Promise`,
          value: calcRefinement(0.15, 0.0375, r),
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Trick Stacks`,
    short: 'Trick',
    sub: 'Stacks: DMG+',
    show: true,
    default: 0,
    min: 0,
    max: 3,
    id: '21041',
    scaling: (base, form, r) => {
      if (form['21041']) {
        base[Stats.ALL_DMG].push({
          name: 'Trick',
          source: `It's Showtime`,
          value: calcRefinement(0.06, 0.01, r),
        })
      }
      return base
    },
    duration: 1,
  },
  {
    type: 'toggle',
    text: `Enemies Count <= 2`,
    sub: '2 or fewer enemies: CR+',
    show: true,
    default: true,
    id: '21003',
    scaling: (base, form, r) => {
      if (form['21003']) {
        base[Stats.CRIT_RATE].push({
          name: 'Passive',
          source: `Only Silence Remains`,
          value: calcRefinement(0.12, 0.03, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Un-Hit Bonuses`,
    sub: 'Not yet hit: SPD+, DMG+',
    show: true,
    default: true,
    id: '21024',
    short: 'SPD & DMG Boost',
    scaling: (base, form, r) => {
      if (form['21024']) {
        base[Stats.P_SPD].push({
          name: 'Passive',
          source: `River Flows in Spring`,
          value: calcRefinement(0.08, 0.01, r),
        })
        base[Stats.ALL_DMG].push({
          name: 'Passive',
          source: `River Flows in Spring`,
          value: calcRefinement(0.12, 0.03, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Full Energy Bonus`,
    sub: 'Full Energy: bonus doubled',
    show: true,
    default: true,
    id: '21017',
    scaling: (base, form, r) => {
      base.BASIC_DMG.push({
        name: 'Passive',
        source: `Subscribe for More!`,
        value: calcRefinement(0.24, 0.06, r) * (form['21017'] ? 2 : 1),
      })
      base.SKILL_DMG.push({
        name: 'Passive',
        source: `Subscribe for More!`,
        value: calcRefinement(0.24, 0.06, r) * (form['21017'] ? 2 : 1),
      })
      return base
    },
  },
  {
    type: 'number',
    text: `Swordplay Stacks`,
    short: 'DMG Boost',
    sub: 'Same-target stacks: DMG+',
    show: true,
    default: 5,
    min: 0,
    max: 5,
    id: '21010',
    scaling: (base, form, r) => {
      if (form['21010']) {
        base[Stats.ALL_DMG].push({
          name: 'Passive',
          source: `Swordplay`,
          value: calcRefinement(0.08, 0.02, r) * form['21010'],
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Target HP < 50%`,
    sub: 'Enemy HP <50%: FUA DMG+',
    auto: true, // follows Enemy HP %
    show: true,
    default: true,
    id: '21006',
    reapplies: false, // new enemies are at full HP
    scaling: (base, form, r, { globalMod }) => {
      base.FUA_DMG.push({
        name: 'Passive',
        source: `The Birth of the Self`,
        value: calcRefinement(0.24, 0.06, r) * (getEnemyHp(globalMod) < 50 ? 2 : 1),
      })
      return base
    },
  },
  {
    type: 'toggle',
    text: `2+ Enemies Hit Weak to Wearer`,
    sub: '2+ Weak enemies hit: CDMG+',
    show: true,
    default: true,
    duration: 2,
    id: '21040',
    short: 'CRIT DMG Boost',
    scaling: (base, form, r) => {
      if (form['21040']) {
        base[Stats.CRIT_DMG].push({
          name: 'Passive',
          source: `The Day The Cosmos Fell`,
          value: calcRefinement(0.2, 0.05, r),
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Mischievous Stacks`,
    short: 'Mischievous',
    sub: 'Stacks: ATK+',
    show: true,
    default: 0,
    min: 0,
    max: 3,
    id: '21005',
    scaling: (base, form, r) => {
      if (form['21005']) {
        base[Stats.P_ATK].push({
          name: 'Mischievous',
          source: `The Moles Welcome You`,
          value: calcRefinement(0.12, 0.03, r) * form['21005'],
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Enemy Kill Count`,
    sub: 'Enemies defeated: ATK+',
    show: true,
    default: 0,
    min: 0,
    max: 3,
    id: '21027',
    short: 'ATK Boost',
    scaling: (base, form, r) => {
      if (form['21027']) {
        base[Stats.P_ATK].push({
          name: 'Passive',
          source: `The Seriousness of Breakfast`,
          value: calcRefinement(0.04, 0.02, r) * form['21027'],
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `On-Kill CRIT Rate`,
    sub: 'On kill: CR+',
    show: true,
    default: true,
    duration: 3,
    id: '21019',
    short: 'CRIT Rate Boost',
    scaling: (base, form, r) => {
      if (form['21019']) {
        base[Stats.CRIT_RATE].push({
          name: 'Passive',
          source: `Under the Blue Sky`,
          value: calcRefinement(0.12, 0.03, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `On-Kill SPD Bonus`,
    sub: 'On kill: SPD+',
    show: true,
    default: true,
    duration: 2,
    id: '20014',
    short: 'SPD Boost',
    scaling: (base, form, r) => {
      if (form['20014']) {
        base[Stats.P_SPD].push({
          name: 'Passive',
          source: `Adversarial`,
          value: calcRefinement(0.1, 0.02, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Current HP < 50%`,
    sub: 'Own HP <50%: DEF+',
    show: true,
    default: true,
    id: '20003',
    scaling: (base, form, r) => {
      if (form['20003']) {
        base[Stats.P_DEF] = _.map(base[Stats.P_DEF], (item) =>
          item.source === 'Amber' ? { ...item, value: item.value * 2 } : item,
        )
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Battle-Start CRIT Rate`,
    sub: 'Battle start: CR+',
    show: true,
    default: true,
    duration: 3,
    id: '20000',
    short: 'CRIT Rate Boost',
    scaling: (base, form, r) => {
      if (form['20000']) {
        base[Stats.CRIT_RATE].push({
          name: 'Passive',
          source: 'Arrows',
          value: calcRefinement(0.12, 0.03, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `On-Kill ATK Bonus`,
    sub: 'On kill: ATK+',
    show: true,
    default: true,
    duration: 3,
    id: '20007',
    short: 'ATK Boost',
    scaling: (base, form, r) => {
      if (form['20007']) {
        base[Stats.P_ATK].push({
          name: 'Passive',
          source: 'Darting Arrow',
          value: calcRefinement(0.24, 0.06, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Current HP < 80%`,
    sub: 'Own HP <80%: CR+',
    show: true,
    default: true,
    id: '20016',
    short: 'CRIT Rate Boost',
    scaling: (base, form, r) => {
      if (form['20016']) {
        base[Stats.CRIT_RATE].push({
          name: 'Passive',
          source: 'Mutual Demise',
          value: calcRefinement(0.12, 0.03, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Post-Ult ATK Bonus`,
    sub: 'After Ult: ATK+',
    show: true,
    default: true,
    duration: 2,
    id: '20020',
    short: 'ATK Boost',
    scaling: (base, form, r) => {
      if (form['20020']) {
        base[Stats.P_ATK].push({
          name: 'Passive',
          source: 'Sagacity',
          value: calcRefinement(0.24, 0.06, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Target HP > 50%`,
    sub: 'Enemy HP >50%: DMG+',
    auto: true, // follows Enemy HP %
    show: true,
    default: true,
    id: '20009',
    scaling: (base, form, r, { globalMod }) => {
      if (getEnemyHp(globalMod) > 50) {
        base[Stats.ALL_DMG].push({
          name: 'Passive',
          source: 'Shattered Home',
          value: calcRefinement(0.2, 0.05, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Battle-Start EHR Bonus`,
    sub: 'Battle start: EHR+',
    show: true,
    default: true,
    duration: 3,
    id: '20004',
    short: 'Effect Hit Rate Boost',
    scaling: (base, form, r) => {
      if (form['20004']) {
        base[Stats.EHR].push({
          name: 'Passive',
          source: 'Void',
          value: calcRefinement(0.2, 0.05, r),
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Firedance Stacks`,
    short: 'Firedance',
    sub: 'Stacks: FUA DMG+',
    show: true,
    default: 0,
    min: 0,
    max: 2,
    duration: 2,
    id: '23030',
    scaling: (base, form, r) => {
      if (form['23030']) {
        base.FUA_DMG.push({
          name: 'Firedance',
          source: 'Dance at Sunset',
          value: calcRefinement(0.36, 0.06, r) * form['23030'],
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Luminflux Stacks`,
    short: 'Luminflux',
    sub: 'Stacks: Ult DEF PEN+',
    show: true,
    default: 0,
    min: 0,
    max: 2,
    id: '23031',
    scaling: (base, form, r) => {
      if (form['23031']) {
        base.ULT_DEF_PEN.push({
          name: 'Luminflux',
          source: 'I Venture Forth to Hunt',
          value: calcRefinement(0.27, 0.03, r) * form['23031'],
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Break SPD Bonus`,
    sub: 'Entry or Break DMG: SPD+',
    show: true,
    default: true,
    duration: 2,
    id: '21047',
    short: 'SPD Boost',
    scaling: (base, form, r) => {
      if (form['21047']) {
        base[Stats.P_SPD].push({
          name: 'Passive',
          source: 'Shadowed by Night',
          value: calcRefinement(0.08, 0.01, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `CRIT DMG Stacks`,
    sub: 'HP changed: CDMG+',
    show: true,
    default: true,
    duration: 2,
    id: '22003',
    short: 'CRIT DMG Boost',
    scaling: (base, form, r) => {
      if (form['22003']) {
        base[Stats.CRIT_DMG].push({
          name: 'Passive',
          source: 'Ninja Record: Sound Hunt',
          value: calcRefinement(0.18, 0.04, r),
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Brocade Stacks`,
    short: 'Brocade',
    sub: 'Stacks: CDMG+, max Basic+',
    show: true,
    default: 0,
    min: 0,
    max: 6,
    id: '23036',
    scaling: (base, form, r) => {
      if (form['23036']) {
        base[Stats.CRIT_DMG].push({
          name: 'Brocade',
          source: 'Time Woven Into Gold',
          value: calcRefinement(0.09, 0.015, r) * form['23036'],
        })
      }
      if (form['23036'] >= 6) {
        base.BASIC_DMG.push({
          name: 'Passive',
          source: 'Time Woven Into Gold',
          value: calcRefinement(0.09, 0.015, r) * form['23036'],
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Skill & Ult DMG Bonus`,
    sub: 'After Ult: Skill, Ult DMG+',
    show: true,
    default: true,
    duration: 3,
    id: '23037',
    scaling: (base, form, r) => {
      if (form['23037']) {
        base.SKILL_DMG.push({
          name: 'Passive',
          source: 'Into the Unreachable Veil',
          value: calcRefinement(0.48, 0.12, r),
        })
        base.ULT_DMG.push({
          name: 'Passive',
          source: 'Into the Unreachable Veil',
          value: calcRefinement(0.48, 0.12, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `On-Ult Basic ATK DMG Bonus`,
    sub: 'After Ult: Basic DMG+',
    show: true,
    default: true,
    duration: 3,
    id: '21051',
    short: 'Basic ATK DMG Boost',
    excludeSummon: true,
    scaling: (base, form, r) => {
      if (form['21051']) {
        base.BASIC_DMG.push({
          name: 'Passive',
          source: `Geniuses' Greetings`,
          value: calcRefinement(0.2, 0.05, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS.BASIC_DMG.push({
            name: 'Passive',
            source: `Geniuses' Greetings`,
            value: calcRefinement(0.2, 0.05, r),
          })
        }
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Memosprite On-Field Bonus`,
    sub: 'Memosprite out: DMG+',
    show: true,
    default: true,
    id: '21052',
    short: 'DMG Boost',
    excludeSummon: true,
    scaling: (base, form, r) => {
      if (form['21052']) {
        base[Stats.ALL_DMG].push({
          name: 'Passive',
          source: 'Sweat Now, Cry Less',
          value: calcRefinement(0.24, 0.03, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS[Stats.ALL_DMG].push({
            name: 'Passive',
            source: 'Sweat Now, Cry Less',
            value: calcRefinement(0.24, 0.03, r),
          })
        }
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Commemoration`,
    short: 'Commemoration',
    sub: 'Stacks: DMG+',
    show: true,
    default: 1,
    min: 0,
    max: 4,
    id: '20022',
    excludeSummon: true,
    scaling: (base, form, r) => {
      if (form['20022']) {
        base[Stats.ALL_DMG].push({
          name: 'Commemoration',
          source: 'Reminiscence',
          value: calcRefinement(0.08, 0.01, r) * form['20022'],
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS[Stats.ALL_DMG].push({
            name: 'Commemoration',
            source: 'Reminiscence',
            value: calcRefinement(0.08, 0.01, r) * form['20022'],
          })
        }
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `HP-Consumed DMG Bonus`,
    sub: 'Skill, Ult HP cost: DMG+',
    show: true,
    default: true,
    id: '23039',
    scaling: (base, form, r) => {
      if (form['23039']) {
        base.CALLBACK.push(output(effect({ id: `${base.ID}:lc:23039`, label: "Flame of Blood, Blaze My Path", kind: 'threshold', weight: 99 }, function (x) {
          const value = calcRefinement(0.3, 0.05, r) * (x.getHP() / calcRefinement(0.06, 0.005, r) > 500 ? 2 : 1)
          x.SKILL_DMG.push({
            name: 'Passive',
            source: 'Flame of Blood, Blaze My Path',
            value,
          })
          x.ULT_DMG.push({
            name: 'Passive',
            source: 'Flame of Blood, Blaze My Path',
            value,
          })

          return x
        })))
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Death Flower`,
    short: 'Death Flower',
    sub: 'HP lost: DEF PEN+',
    show: true,
    default: true,
    id: '23040',
    excludeSummon: true,
    scaling: (base, form, r) => {
      if (form['23040']) {
        base.DEF_PEN.push({
          name: 'Death Flower',
          source: 'Make Farewells More Beautiful',
          value: calcRefinement(0.3, 0.05, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS.DEF_PEN.push({
            name: 'Death Flower',
            source: 'Make Farewells More Beautiful',
            value: calcRefinement(0.3, 0.05, r),
          })
        }
      }
      return base
    },
    duration: 2,
  },
  {
    type: 'toggle',
    text: `Weakness Implant DMG Bonus`,
    sub: 'Implanted Weakness: DMG+',
    show: true,
    default: false,
    id: '23041_1',
    scaling: (base, form, r) => {
      if (form['23041_1']) {
        base[Stats.ALL_DMG].push({
          name: `Passive`,
          source: 'Life Should Be Cast to Flames',
          value: calcRefinement(0.6, 0.1, r),
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Total HP Consumed`,
    sub: 'HP consumed: Additional DMG',
    show: true,
    default: 200,
    min: 0,
    id: '23042_1',
    excludeSummon: true,
    scaling: (base, form, r) => {
      if (form['23042_1']) {
        base.MEMO_SKILL_SCALING.push({
          name: 'Long May Rainbows Adorn the Sky - DMG',
          value: [],
          flat: form['23042_1'],
          multiplier: 2.5,
          element: base.ELEMENT,
          property: TalentProperty.ADD,
          type: TalentType.NONE,
          sum: true,
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `On-Skill ATK Bonus`,
    sub: 'Stacks: ATK+',
    show: true,
    default: 1,
    min: 0,
    max: 4,
    id: '23046',
    short: 'Hrunting',
    scaling: (base, form, r, { team }) => {
      if (base.MAX_SP >= 6) {
        base[Stats.P_ATK].push({
          name: `Passive`,
          source: 'The Hell Where Ideals Burn',
          value: calcRefinement(0.4, 0.1, r),
        })
      }
      if (form['23046']) {
        base[Stats.P_ATK].push({
          name: `Passive`,
          source: 'The Hell Where Ideals Burn',
          value: calcRefinement(0.1, 0.02, r) * form['23046'],
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Blazing Sun`,
    short: 'Blazing Sun',
    sub: 'After Ult: DMG+',
    show: true,
    default: true,
    id: '23044',
    excludeSummon: true,
    scaling: (base, form, r) => {
      if (form['23044']) {
        base[Stats.ALL_DMG].push({
          name: `Passive`,
          source: 'Thus Burns the Dawn',
          value: calcRefinement(0.6, 0.18, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `On-Ult ATK Bonus`,
    sub: 'After Ult: ATK+, more at 300+ Max Energy',
    show: true,
    default: true,
    duration: 2,
    id: '23045',
    short: 'King of Knights',
    scaling: (base, form, r) => {
      if (form['23045']) {
        base[Stats.P_ATK].push({
          name: `Passive`,
          source: 'A Thankless Coronation',
          value: calcRefinement(0.4, 0.1, r),
        })
        // and as much again for a wearer with 300 Max Energy or more
        if (base.MAX_ENERGY >= 300) {
          base[Stats.P_ATK].push({
            name: `Passive (300+ Max Energy)`,
            source: 'A Thankless Coronation',
            value: calcRefinement(0.4, 0.1, r),
          })
        }
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Outgoing Healing Bonus`,
    sub: 'Memo attack: Healing+',
    show: true,
    default: true,
    id: '21054',
    short: 'Outgoing Healing Boost',
    excludeSummon: true,
    scaling: (base, form, r) => {
      if (form['21054']) {
        base[Stats.HEAL].push({
          name: `Passive`,
          source: `The Story's Next Page`,
          value: calcRefinement(0.12, 0.03, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS?.[Stats.HEAL].push({
            name: `Passive`,
            source: `The Story's Next Page`,
            value: calcRefinement(0.12, 0.03, r),
          })
        }
      }
      return base
    },
    duration: 1,
  },
  {
    type: 'number',
    text: `On-Skill ATK Bonus`,
    sub: 'Stacks: ATK+',
    show: true,
    default: 1,
    min: 0,
    max: 3,
    id: '22005',
    short: 'ATK Boost',
    excludeSummon: true,
    scaling: (base, form, r) => {
      if (form['22005']) {
        base[Stats.P_ATK].push({
          name: `Passive`,
          source: `The Forever Victual`,
          value: form['22005'] * calcRefinement(0.08, 0.02, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Shielded DMG Bonus`,
    sub: 'Shielded: DMG+',
    show: true,
    default: false,
    id: '21053',
    short: 'DMG Boost',
    scaling: (base, form, r) => {
      if (form[`21053`]) {
        base[Stats.ALL_DMG].push({
          name: `Passive`,
          source: 'Journey, Forever Peaceful',
          value: calcRefinement(0.12, 0.02, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `HP >= 50%`,
    sub: 'Own HP ≥50%: DMG+',
    show: true,
    default: true,
    id: '21055',
    short: 'DMG Boost',
    scaling: (base, form, r) => {
      if (form[`21055`]) {
        base[Stats.ALL_DMG].push({
          name: `Passive`,
          source: `Unto Tomorrow's Morrow`,
          value: calcRefinement(0.12, 0.02, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Break DMG Bonus`,
    sub: 'Battle start: Break DMG+',
    show: true,
    default: true,
    id: '23050',
    short: 'Immolation',
    scaling: (base, form, r) => {
      if (form[`23050`]) {
        base.BREAK_DMG.push({
          name: `Passive`,
          source: `Never Forget Her Flame`,
          value: calcRefinement(0.32, 0.1, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Aha Instant Active`,
    sub: 'Aha Instant: Elation+',
    show: true,
    default: false,
    id: '20023',
    short: 'Elation Boost',
    scaling: (base, form, r) => {
      if (form[`20023`]) {
        base[Stats.ELATION].push({
          name: `Passive`,
          source: `Sneering`,
          value: calcRefinement(0.16, 0.04, r),
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Elation Bonus Stack`,
    sub: 'Stacks: Elation+',
    show: true,
    default: 1,
    min: 0,
    max: 2,
    id: '21065',
    short: 'Elation Boost',
    scaling: (base, form, r) => {
      if (form[`21065`]) {
        base[Stats.ELATION].push({
          name: `Passive`,
          source: `Today's Good Luck`,
          value: calcRefinement(0.12, 0.02, r) * form[`21065`],
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Skill Point Consumed`,
    sub: 'SP used: Elation DEF PEN+',
    show: true,
    default: 4,
    min: 0,
    max: 4,
    id: '23053',
    short: 'Center of Attention',
    scaling: (base, form, r) => {
      if (form['23053']) {
        base.ELATION_DEF_PEN.push({
          name: `Passive`,
          source: 'Dazzled By A Flowery World',
          value: calcRefinement(0.05, 0.01, r) * form['23053'],
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Sail`,
    short: 'Sail',
    sub: 'Stacks: Assist+, 3: Ult DMG+',
    show: true,
    default: 3,
    min: 0,
    max: 3,
    id: '23060',
    scaling: (base, form, r) => {
      if (form['23060']) {
        base.ASSIST_DMG.push({
          name: `Sail`,
          source: 'A Star That Lights the Night',
          value: calcRefinement(0.2, 0.05, r) * form['23060'],
        })
        if (form['23060'] >= 3) {
          base.ULT_DMG.push({
            name: `Sail`,
            source: 'A Star That Lights the Night',
            value: calcRefinement(0.2, 0.05, r) * form['23060'],
          })
        }
      }
      return base
    },
    duration: 2,
  },
  {
    type: 'toggle',
    text: `Updraft`,
    short: 'Updraft',
    sub: 'SPD+',
    show: true,
    default: true,
    id: '23064_1',
    scaling: (base, form, r) => {
      if (form['23064_1']) {
        base[Stats.P_SPD].push({
          name: `Updraft`,
          source: 'Summer Rides the Surf',
          value: calcRefinement(0.24, 0.04, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Uptrend`,
    short: 'Uptrend',
    sub: 'Elation+',
    show: true,
    default: true,
    id: '23064_2',
    scaling: (base, form, r) => {
      if (form['23064_2']) {
        base[Stats.ELATION].push({
          name: `Uptrend`,
          source: 'Summer Rides the Surf',
          value: calcRefinement(0.4, 0.15, r),
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `FUA CRIT DMG Bonus`,
    sub: 'FUA stacks: CDMG+',
    show: true,
    default: 10,
    min: 0,
    max: 10,
    id: '22008',
    short: 'CRIT DMG Boost',
    scaling: (base, form, r) => {
      if (form['22008']) {
        base[Stats.CRIT_DMG].push({
          name: `Passive`,
          source: 'Race to the Horizon',
          value: calcRefinement(0.03, 0.005, r) * form['22008'],
        })
      }
      return base
    },
    duration: 2,
  },
  {
    type: 'toggle',
    text: `Snack`,
    short: 'Snack',
    sub: 'ATK+',
    show: true,
    default: true,
    id: '23066_1',
    scaling: (base, form, r) => {
      if (form['23066_1']) {
        base[Stats.P_ATK].push({
          name: `Snack`,
          source: 'No Shifts on Rainy Days',
          value: calcRefinement(0.2, 0.03, r),
        })
      }
      return base
    },
    duration: 2,
  },
  {
    type: 'toggle',
    text: `Iced Drink`,
    short: 'Iced Drink',
    sub: 'Basic, Ult DEF PEN+',
    show: true,
    default: true,
    id: '23066_2',
    scaling: (base, form, r) => {
      if (form['23066_2']) {
        base.BASIC_DEF_PEN.push({
          name: `Iced Drink`,
          source: 'No Shifts on Rainy Days',
          value: calcRefinement(0.12, 0.02, r) * (form['23066_1'] ? 2 : 1),
        })
        base.ULT_DEF_PEN.push({
          name: `Iced Drink`,
          source: 'No Shifts on Rainy Days',
          value: calcRefinement(0.12, 0.02, r) * (form['23066_1'] ? 2 : 1),
        })
      }
      return base
    },
    duration: 3,
  },
]

export const LCAllyConditionals: IWeaponContent[] = [
  {
    type: 'toggle',
    text: `But the Battle Isn't Over`,
    sub: 'Next turn: DMG+',
    show: true,
    default: false,
    duration: 1,
    id: '23003',
    short: 'DMG Boost',
    scaling: (base, form, r, { own, owner }) => {
      if (form[`23003_${owner}`]) {
        base[Stats.ALL_DMG].push({
          name: `But the Battle Isn't Over`,
          source: own?.NAME,
          value: calcRefinement(0.3, 0.05, r),
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Night of Fright Stacks`,
    sub: 'Healed stacks: ATK+',
    show: true,
    default: 0,
    min: 0,
    max: 5,
    duration: 2,
    id: '23017',
    short: 'ATK Boost',
    self: true,
    scaling: (base, form, r, { own, owner }) => {
      if (form[`23017_${owner}`]) {
        base[Stats.P_ATK].push({
          name: `Night of Fright`,
          source: own?.NAME,
          value: calcRefinement(0.024, 0.004, r) * form[`23017_${owner}`],
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Recorded Outgoing Healing`,
    sub: 'Healing done: Additional DMG',
    show: true,
    default: 0,
    min: 0,
    id: '23013',
    self: true,
    scaling: (base, form, r, { own, owner }) => {
      if (form[`23013_${owner}`]) {
        // rows are totalled by name, so a second wearer's needs its own
        const taken = _.some(base.BASIC_SCALING, { name: 'Recorded Healing DMG' })
        base.BASIC_SCALING.push({
          name: taken ? `Recorded Healing DMG - ${own.NAME}` : 'Recorded Healing DMG',
          value: [{ scaling: calcRefinement(0.36, 0.06, r), multiplier: Stats.HEAL, override: form[`23013_${owner}`] }],
          element: own.ELEMENT,
          property: TalentProperty.PURE,
          type: TalentType.NONE,
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Past and Future`,
    sub: 'Next turn: DMG+',
    show: true,
    default: false,
    duration: 1,
    id: '21025',
    short: 'DMG Boost',
    scaling: (base, form, r, { own, owner }) => {
      if (form[`21025_${owner}`]) {
        base[Stats.ALL_DMG].push({
          name: `Past and Future`,
          source: own?.NAME,
          value: calcRefinement(0.16, 0.04, r),
        })
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Hymn Stacks`,
    short: 'Hymn',
    sub: 'Stacks: DMG+',
    show: true,
    default: 0,
    min: 0,
    max: 3,
    duration: 3,
    id: '23034',
    excludeSummon: true,
    self: true,
    scaling: (base, form, r, { own, owner }) => {
      if (form[`23034_${owner}`]) {
        base[Stats.ALL_DMG].push({
          name: `Hymn`,
          source: own?.NAME,
          value: calcRefinement(0.15, 0.0225, r) * form[`23034_${owner}`],
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `HP >= 50%`,
    sub: 'HP ≥50%: DMG+',
    show: true,
    default: true,
    id: '21055',
    short: 'DMG Boost',
    scaling: (base, form, r, { own, owner }) => {
      if (form[`21055_${owner}`]) {
        base[Stats.ALL_DMG].push({
          name: `Passive`,
          source: `Unto Tomorrow's Morrow`,
          value: calcRefinement(0.12, 0.02, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `SPD Bonus`,
    sub: 'Hit Enthralled enemy: SPD+',
    show: true,
    default: false,
    duration: 3,
    id: '23047_1',
    short: 'SPD Boost',
    self: true,
    scaling: (base, form, r, { own, owner }) => {
      if (form[`23047_1_${owner}`]) {
        base[Stats.P_SPD].push({
          name: `Passive`,
          source: `Why Does the Ocean Sing`,
          value: calcRefinement(0.1, 0.025, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Skill DMG Bonus`,
    sub: 'Skill DMG+',
    show: true,
    default: false,
    duration: 3,
    id: '23048',
    short: 'Skill DMG Boost',
    excludeSummon: true,
    self: true,
    scaling: (base, form, r, { own, owner }) => {
      if (form[`23048_${owner}`]) {
        base.SKILL_DMG.push({
          name: `Passive`,
          source: `Era Engraved By Golden Blood`,
          value: calcRefinement(0.54, 0.135, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Shielded DMG Bonus`,
    sub: 'Shielded: DMG+',
    show: true,
    default: false,
    id: '21053',
    short: 'DMG Boost',
    scaling: (base, form, r, { own, owner }) => {
      if (form[`21053_${owner}`]) {
        base[Stats.ALL_DMG].push({
          name: `Passive`,
          source: 'Journey, Forever Peaceful',
          value: calcRefinement(0.12, 0.02, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Break DMG Bonus`,
    sub: 'Break DMG+',
    show: true,
    default: false,
    id: '23050',
    short: 'Immolation',
    scaling: (base, form, r, { own, owner }) => {
      if (form[`23050_${owner}`]) {
        base.BREAK_DMG.push({
          name: `Passive`,
          source: `Never Forget Her Flame`,
          value: calcRefinement(0.32, 0.1, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Elation Bonus`,
    sub: 'Elation+',
    show: true,
    default: false,
    id: '24006',
    short: 'Elation Boost',
    excludeSummon: true,
    self: true,
    scaling: (base, form, r, { own, owner }) => {
      if (form[`24006_${owner}`]) {
        base[Stats.ELATION].push({
          name: `Passive`,
          source: 'Elation Brimming With Blessings',
          value: calcRefinement(0.12, 0.03, r),
        })
      }
      return base
    },
    duration: 2,
  },
]

export const LCTeamConditionals: IWeaponContent[] = [
  {
    type: 'toggle',
    text: `Cadenza`,
    short: 'Cadenza',
    sub: 'ATK+, team DMG+',
    show: true,
    default: false,
    duration: 1,
    id: '23026_1',
    excludeSummon: true,
    scaling: (base, form, r, { index, owner }) => {
      if (form['23026_1']) {
        if (index === owner) {
          base[Stats.P_ATK].push({
            name: `Cadenza`,
            source: 'Flowing Nightglow',
            value: calcRefinement(0.48, 0.12, r),
          })
        }
        _.forEach(_.compact([base, base.SUMMON_STATS]), (unit) => {
          unit[Stats.ALL_DMG].push({
            name: `Cadenza`,
            source: 'Flowing Nightglow',
            value: calcRefinement(0.24, 0.04, r),
          })
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Battle-Start DMG Reduction`,
    sub: 'Battle start: DMG taken−',
    show: true,
    default: true,
    duration: 5,
    id: '21023',
    short: 'DMG Mitigation',
    excludeSummon: true,
    scaling: (base, form, r) => {
      if (form['21023']) {
        _.forEach(_.compact([base, base.SUMMON_STATS]), (unit) => {
          unit.DMG_REDUCTION.push({
            name: 'Passive',
            source: `We Are Wildfire`,
            value: calcRefinement(0.08, 0.02, r),
          })
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Mask`,
    short: 'Mask',
    sub: 'Allies: CR+, CDMG+',
    show: true,
    default: true,
    duration: 3,
    id: '23021',
    excludeSummon: true,
    scaling: (base, form, r, { index, owner }) => {
      if (form['23021'] && index !== owner) {
        base[Stats.CRIT_RATE].push({
          name: `Mask`,
          source: 'Earthly Escapade',
          value: calcRefinement(0.1, 0.01, r),
        })
        base[Stats.CRIT_DMG].push({
          name: `Mask`,
          source: 'Earthly Escapade',
          value: calcRefinement(0.28, 0.07, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS[Stats.CRIT_RATE].push({
            name: `Mask`,
            source: 'Earthly Escapade',
            value: calcRefinement(0.1, 0.01, r),
          })
          base.SUMMON_STATS[Stats.CRIT_DMG].push({
            name: `Mask`,
            source: 'Earthly Escapade',
            value: calcRefinement(0.28, 0.07, r),
          })
        }
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Ultimate SPD Bonus`,
    sub: 'After Ult: team SPD+',
    show: true,
    default: true,
    duration: 1,
    id: '23008',
    short: 'SPD Boost',
    excludeSummon: true,
    scaling: (base, form, r) => {
      if (form['23008']) {
        base[Stats.SPD].push({
          name: `Passive`,
          source: 'Echoes of the Coffin',
          value: calcRefinement(12, 2, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS[Stats.SPD].push({
            name: `Passive`,
            source: 'Echoes of the Coffin',
            value: calcRefinement(12, 2, r),
          })
        }
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Aether Code`,
    short: 'Aether Code',
    sub: 'Vulnerability',
    show: true,
    default: true,
    debuff: true,
    chance: { base: 1, fixed: false },
    duration: 1,
    id: '23007',
    excludeSummon: true,
    scaling: (base, form, r, { debuffs, own }) => {
      if (form['23007']) {
        base.VULNERABILITY.push({
          name: `Aether Code`,
          source: 'Incessant Rain',
          value: calcRefinement(0.12, 0.02, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS.VULNERABILITY.push({
            name: `Aether Code`,
            source: 'Incessant Rain',
            value: calcRefinement(0.12, 0.02, r),
          })
        }
        if (base.NAME === own?.NAME) addDebuff(debuffs, DebuffTypes.OTHER)
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Post-FuA Vulnerability`,
    sub: 'FUA hit: Vulnerability',
    show: true,
    default: true,
    debuff: true,
    chance: { base: 1, growth: 0.15, fixed: false },
    duration: 2,
    id: '23023_1',
    short: 'All-In',
    excludeSummon: true,
    scaling: (base, form, r, { debuffs, own }) => {
      if (form['23023_1']) {
        base.VULNERABILITY.push({
          name: `Passive`,
          source: 'Inherently Unjust Destiny',
          value: calcRefinement(0.1, 0.015, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS.VULNERABILITY.push({
            name: `Passive`,
            source: 'Inherently Unjust Destiny',
            value: calcRefinement(0.1, 0.015, r),
          })
        }
        if (base.NAME === own?.NAME) addDebuff(debuffs, DebuffTypes.OTHER)
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Post-Ult DMG Bonus`,
    sub: 'After Ult: team DMG+',
    show: true,
    default: true,
    duration: 3,
    id: '23019',
    short: 'DMG Boost',
    excludeSummon: true,
    scaling: (base, form, r, { debuffs, own }) => {
      if (form['23019'] && !checkBuffExist(base[Stats.ALL_DMG], { source: 'Past Self in Mirror' })) {
        base[Stats.ALL_DMG].push({
          name: `Passive`,
          source: 'Past Self in Mirror',
          value: calcRefinement(0.24, 0.04, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS[Stats.ALL_DMG].push({
            name: `Passive`,
            source: 'Past Self in Mirror',
            value: calcRefinement(0.24, 0.04, r),
          })
        }
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Erode`,
    short: 'Erode',
    sub: 'Shock DoT',
    show: true,
    default: true,
    debuff: true,
    chance: { base: 1, fixed: false },
    duration: 1,
    id: '23006_1',
    debuffElement: Element.LIGHTNING,
    excludeSummon: true,
    scaling: (base, form, r, { debuffs, own, owner }) => {
      if (form['23006_1']) {
        if (base.NAME === own?.NAME) {
          const shock = {
            name: 'Erode DMG',
            value: [{ scaling: calcRefinement(0.6, 0.1, r), multiplier: Stats.ATK }],
            element: Element.LIGHTNING,
            property: TalentProperty.DOT,
            type: TalentType.NONE,
            chance: { base: 1, fixed: false },
            debuffElement: Element.LIGHTNING,
          }
          _.forEach(
            [base.BASIC_SCALING, base.SKILL_SCALING, base.ULT_SCALING, base.TALENT_SCALING, base.ASSIST_SCALING, base.TECHNIQUE_SCALING],
            (s) => {
              if (
                _.some(s, (item) =>
                  _.includes([TalentProperty.NORMAL, TalentProperty.FUA, TalentProperty.ELATION], item.property),
                )
              )
                s.push(shock)
            },
          )
          base.DOT_SCALING.push({
            ...shock,
            overrideIndex: owner,
            dotType: DebuffTypes.SHOCKED,
          })
          addDebuff(debuffs, DebuffTypes.SHOCKED)
        }
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Wearer HP Loss`,
    sub: 'HP lost: team DMG+',
    show: true,
    default: true,
    duration: 2,
    id: '23011',
    short: 'DMG Boost',
    excludeSummon: true,
    scaling: (base, form, r) => {
      if (form['23011']) {
        base[Stats.ALL_DMG].push({
          name: `Passive`,
          source: 'She Already Shut Her Eyes',
          value: calcRefinement(0.09, 0.015, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS[Stats.ALL_DMG].push({
            name: `Passive`,
            source: 'She Already Shut Her Eyes',
            value: calcRefinement(0.09, 0.015, r),
          })
        }
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Routed`,
    short: 'Routed',
    sub: 'Break Vulnerability, SPD−',
    show: true,
    default: true,
    debuff: true,
    duration: 2,
    id: '23025',
    excludeSummon: true,
    scaling: (base, form, r, { debuffs, own, index, owner }) => {
      if (form['23025']) {
        if (index === owner) {
          base.BREAK_VUL.push({
            name: `Routed`,
            source: 'Whereabouts Should Dreams Rest',
            value: calcRefinement(0.24, 0.04, r),
          })
        }
        base.SPD_REDUCTION.push({
          name: `Routed`,
          source: 'Whereabouts Should Dreams Rest',
          value: 0.2,
        })
        if (base.SUMMON_STATS) {
          if (index === owner) {
            base.SUMMON_STATS.BREAK_VUL.push({
              name: `Routed`,
              source: 'Whereabouts Should Dreams Rest',
              value: calcRefinement(0.24, 0.04, r),
            })
          }
          base.SUMMON_STATS.SPD_REDUCTION.push({
            name: `Routed`,
            source: 'Whereabouts Should Dreams Rest',
            value: 0.2,
          })
        }
        if (base.NAME === own?.NAME) addDebuff(debuffs, DebuffTypes.SPD_RED)
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Tame Stacks`,
    short: 'Tame',
    sub: 'Stacks: CDMG taken+',
    show: true,
    default: 0,
    min: 0,
    max: 2,
    debuff: true,
    id: '23016',
    excludeSummon: true,
    scaling: (base, form, r, { debuffs, own }) => {
      if (form['23016']) {
        base.X_CRIT_DMG.push({
          name: `Tame`,
          source: 'Worrisome, Blissful',
          value: calcRefinement(0.12, 0.02, r) * form['23016'],
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS.X_CRIT_DMG.push({
            name: `Tame`,
            source: 'Worrisome, Blissful',
            value: calcRefinement(0.12, 0.02, r) * form['23016'],
          })
        }
        base.ADD_DEBUFF.push({
          name: 'Tame',
          source: base.NAME === own?.NAME ? 'Self' : own?.NAME,
        })
        if (base.NAME === own?.NAME) addDebuff(debuffs, DebuffTypes.OTHER)
      }
      return base
    },
  },
  {
    type: 'element',
    text: `Carve the Moon, Weave the Clouds`,
    sub: 'Team ATK, CDMG or ERR+',
    show: true,
    default: Stats.P_ATK,
    options: [
      { name: Stats.P_ATK, value: Stats.P_ATK },
      { name: Stats.CRIT_DMG, value: Stats.CRIT_DMG },
      { name: Stats.ERR, value: Stats.ERR },
    ],
    id: '21032',
    excludeSummon: true,
    scaling: (base, form, r) => {
      if (form['21032'] === Stats.P_ATK) {
        base[Stats.P_ATK].push({
          name: `Passive`,
          source: 'Carve the Moon, Weave the Clouds',
          value: calcRefinement(0.1, 0.025, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS[Stats.P_ATK].push({
            name: `Passive`,
            source: 'Carve the Moon, Weave the Clouds',
            value: calcRefinement(0.1, 0.025, r),
          })
        }
      }
      if (form['21032'] === Stats.CRIT_DMG) {
        base[Stats.CRIT_DMG].push({
          name: `Passive`,
          source: 'Carve the Moon, Weave the Clouds',
          value: calcRefinement(0.12, 0.03, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS[Stats.CRIT_DMG].push({
            name: `Passive`,
            source: 'Carve the Moon, Weave the Clouds',
            value: calcRefinement(0.12, 0.03, r),
          })
        }
      }
      if (form['21032'] === Stats.ERR) {
        base[Stats.ERR].push({
          name: `Passive`,
          source: 'Carve the Moon, Weave the Clouds',
          value: calcRefinement(0.06, 0.015, r),
        })
      }
      return base
    },
  },
  {
    type: 'element',
    text: `Childishness Type`,
    short: 'Childishness',
    sub: 'Team DMG+ by ability type',
    show: true,
    default: TalentType.BA,
    options: [
      { name: 'Basic ATK', value: TalentType.BA },
      { name: 'Skill', value: TalentType.SKILL },
      { name: 'Ultimate', value: TalentType.ULT },
    ],
    id: '21036',
    excludeSummon: true,
    scaling: (base, form, r) => {
      if (form['21036']) {
        const exist = _.find(
          base[`${TalentTypeMap[form['21036']]}_DMG`],
          (item) => item.source === 'Dreamville Adventure',
        )
        const value = calcRefinement(0.12, 0.02, r)
        if (!exist)
          base[`${TalentTypeMap[form['21036']]}_DMG`].push({
            name: `Passive`,
            source: 'Dreamville Adventure',
            value,
          })
        if (exist && exist.value < value) exist.value = value
        if (base.SUMMON_STATS) {
          const list = base.SUMMON_STATS[`${TalentTypeMap[form['21036']]}_DMG`]
          const owned = _.find(list, (item) => item.source === 'Dreamville Adventure')
          if (!owned) list.push({ name: `Passive`, source: 'Dreamville Adventure', value })
          if (owned && owned.value < value) owned.value = value
        }
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Ensnare`,
    short: 'Ensnarement',
    sub: 'Enemy DEF−',
    show: true,
    default: true,
    debuff: true,
    chance: { base: 0.6, fixed: false, growth: 0.1 },
    id: '21015',
    excludeSummon: true,
    // only one wearer's Ensnare applies, so each toggle says whose it is
    showWearer: true,
    scaling: (base, form, r, { debuffs, own }) => {
      // one Ensnare per enemy: the first wearer in team order holds it
      if (form['21015'] && !checkBuffExist(base.DEF_REDUCTION, { name: `Ensnare` })) {
        base.DEF_REDUCTION.push({
          name: `Ensnare`,
          source: 'Resolution Shines As Pearls of Sweat',
          value: calcRefinement(0.12, 0.01, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS.DEF_REDUCTION.push({
            name: `Ensnare`,
            source: 'Resolution Shines As Pearls of Sweat',
            value: calcRefinement(0.12, 0.01, r),
          })
        }
        if (base.NAME === own?.NAME) addDebuff(debuffs, DebuffTypes.DEF_RED)
      }
      return base
    },
    duration: 1,
  },
  {
    type: 'toggle',
    text: `Trend's Burn`,
    sub: 'Burn DoT',
    show: true,
    default: true,
    debuff: true,
    chance: { base: 1, growth: 0.05, fixed: false },
    duration: 2,
    id: '21016',
    debuffElement: Element.FIRE,
    excludeSummon: true,
    scaling: (base, form, r, { debuffs, own, owner }) => {
      if (form['21016']) {
        if (base.NAME === own?.NAME) {
          const burn = {
            name: 'Trend Burn DMG',
            value: [{ scaling: calcRefinement(0.4, 0.1, r), multiplier: Stats.DEF }],
            element: Element.FIRE,
            property: TalentProperty.DOT,
            type: TalentType.NONE,
            chance: { base: calcRefinement(1, 0.05, r), fixed: false },
            debuffElement: Element.FIRE,
          }
          base.SKILL_SCALING.push(burn)
          base.DOT_SCALING.push({
            ...burn,
            overrideIndex: owner,
            dotType: DebuffTypes.BURN,
          })
          addDebuff(debuffs, DebuffTypes.BURN)
        }
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Battle-Start ATK Bonus`,
    sub: 'Battle start: team ATK+',
    show: true,
    default: true,
    id: '20005',
    excludeSummon: true,
    scaling: (base, form, r) => {
      if (form['20005'] && !checkBuffExist(base[Stats.P_ATK], { source: 'Chorus' })) {
        base[Stats.P_ATK].push({
          name: `Passive`,
          source: 'Chorus',
          value: calcRefinement(0.08, 0.02, r),
        })
      }
      if (form['20005'] && base.SUMMON_STATS && !checkBuffExist(base.SUMMON_STATS[Stats.P_ATK], { source: 'Chorus' })) {
        base.SUMMON_STATS[Stats.P_ATK].push({
          name: `Passive`,
          source: 'Chorus',
          value: calcRefinement(0.08, 0.02, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Battle-Start SPD Bonus`,
    sub: 'Battle start: team SPD+',
    show: true,
    default: true,
    duration: 1,
    id: '20019',
    short: 'SPD Boost',
    excludeSummon: true,
    scaling: (base, form, r) => {
      if (form['20019']) {
        base[Stats.SPD].push({
          name: 'Passive',
          source: 'Mediation',
          value: calcRefinement(12, 2, r),
        })
      }
      if (form['20019'] && base.SUMMON_STATS) {
        base.SUMMON_STATS[Stats.SPD].push({
          name: 'Passive',
          source: 'Mediation',
          value: calcRefinement(12, 2, r),
        })
      }
      return base
    },
  },
  {
    type: 'element',
    text: `Those Many Springs`,
    sub: 'Vulnerability tier',
    show: true,
    default: '1',
    max: '2',
    min: '0',
    options: [
      { name: 'None', value: '0' },
      { name: 'Unarmored', value: '1' },
      { name: 'Cornered', value: '2' },
    ],
    debuff: true,
    chance: { base: 0.6, fixed: false },
    duration: 2,
    id: '23029',
    excludeSummon: true,
    scaling: (base, form, r, { debuffs, own }) => {
      const tier = Number(form['23029'])
      if (tier) {
        base.VULNERABILITY.push({
          name: tier === 1 ? `Unarmored` : `Cornered`,
          source: 'Those Many Springs',
          value: tier === 1 ? calcRefinement(0.1, 0.02, r) : calcRefinement(0.14, 0.02, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS.VULNERABILITY.push({
            name: tier === 1 ? `Unarmored` : `Cornered`,
            source: 'Those Many Springs',
            value: tier === 1 ? calcRefinement(0.1, 0.02, r) : calcRefinement(0.14, 0.02, r),
          })
        }
        if (base.NAME === own?.NAME) addDebuff(debuffs, DebuffTypes.OTHER)
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Woefree`,
    short: 'Woefree',
    sub: 'Vulnerability',
    show: true,
    default: false,
    debuff: true,
    duration: 2,
    id: '23032',
    excludeSummon: true,
    scaling: (base, form, r, { debuffs, own, team, owner }) => {
      if (form['23032']) {
        base.CALLBACK.push(output(effect({ id: `${team[owner]?.cId}:lc:23032`, label: "Scent Alone Stays True", kind: 'threshold' }, (x, d, _w, all) => {
          const be = all[owner].getValue(Stats.BE)
          x.VULNERABILITY.push({
            name: 'Woefree',
            source: 'Scent Alone Stays True',
            value: calcRefinement(0.1, 0.02, r) + (be >= 1.5 ? calcRefinement(0.08, 0.02, r) : 0),
          })
          if (base.SUMMON_STATS) {
            base.SUMMON_STATS.VULNERABILITY.push({
              name: 'Woefree',
              source: 'Scent Alone Stays True',
              value: calcRefinement(0.1, 0.02, r) + (be >= 1.5 ? calcRefinement(0.08, 0.02, r) : 0),
            })
          }
          return x
        })))
        if (base.NAME === own?.NAME) addDebuff(debuffs, DebuffTypes.OTHER)
      }
      return base
    },
  },
  {
    type: 'number',
    text: `Charring`,
    short: 'Charring',
    sub: 'Stacks: Break Vulnerability',
    show: true,
    default: 0,
    min: 0,
    max: 2,
    debuff: true,
    duration: 2,
    id: '23035',
    chance: { base: 1, fixed: false },
    excludeSummon: true,
    scaling: (base, form, r, { debuffs, own }) => {
      if (form['23035']) {
        base.BREAK_VUL.push({
          name: 'Charring',
          source: 'Long Road Leads Home',
          value: calcRefinement(0.18, 0.03, r) * Number(form['23035']),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS.BREAK_VUL.push({
            name: 'Charring',
            source: 'Long Road Leads Home',
            value: calcRefinement(0.18, 0.03, r) * Number(form['23035']),
          })
        }
        if (base.NAME === own?.NAME) addDebuff(debuffs, DebuffTypes.OTHER)
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Team DMG Bonus`,
    sub: 'Memo ability: team DMG+',
    show: true,
    default: true,
    duration: 3,
    id: '21050',
    short: 'DMG Boost',
    excludeSummon: true,
    scaling: (base, form, r) => {
      if (form['21050']) {
        base[Stats.ALL_DMG].push({
          name: 'Passive',
          source: 'Victory In a Blink',
          value: calcRefinement(0.08, 0.02, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS[Stats.ALL_DMG].push({
            name: 'Passive',
            source: 'Victory In a Blink',
            value: calcRefinement(0.08, 0.02, r),
          })
        }
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Presage`,
    short: 'Presage',
    sub: 'Team CDMG+',
    show: true,
    default: true,
    duration: 2,
    id: '23038',
    excludeSummon: true,
    scaling: (base, form, r) => {
      if (form['23038']) {
        base[Stats.CRIT_DMG].push({
          name: 'Presage',
          source: 'If Time Were a Flower',
          value: calcRefinement(0.48, 0.12, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS[Stats.CRIT_DMG].push({
            name: 'Presage',
            source: 'If Time Were a Flower',
            value: calcRefinement(0.48, 0.12, r),
          })
        }
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `On-Skill Team DMG Bonus`,
    sub: 'After Skill: team DMG+',
    show: true,
    default: true,
    id: '24005',
    short: 'DMG Boost',
    excludeSummon: true,
    scaling: (base, form, r) => {
      if (form['24005']) {
        base[Stats.ALL_DMG].push({
          name: 'Passive',
          source: `Memory's Curtain Never Falls`,
          value: calcRefinement(0.08, 0.02, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS[Stats.ALL_DMG].push({
            name: 'Passive',
            source: `Memory's Curtain Never Falls`,
            value: calcRefinement(0.08, 0.02, r),
          })
        }
      }
      return base
    },
    duration: 3,
  },
  {
    type: 'toggle',
    text: `Ability DEF Shred`,
    sub: 'Attacked: Enemy DEF−',
    show: true,
    default: true,
    duration: 2,
    debuff: true,
    id: '23041',
    short: 'DEF Reduced',
    excludeSummon: true,
    scaling: (base, form, r, { debuffs, own }) => {
      if (form['23041'] && !checkBuffExist(base.DEF_REDUCTION, { source: 'Life Should Be Cast to Flames' })) {
        base.DEF_REDUCTION.push({
          name: `Passive`,
          source: 'Life Should Be Cast to Flames',
          value: calcRefinement(0.12, 0.03, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS.DEF_REDUCTION.push({
            name: `Passive`,
            source: 'Life Should Be Cast to Flames',
            value: calcRefinement(0.12, 0.03, r),
          })
        }
        if (base.NAME === own?.NAME) addDebuff(debuffs, DebuffTypes.DEF_RED)
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Memosprite Skill Vulnerability`,
    sub: 'Memo Skill: Vulnerability',
    show: true,
    default: true,
    debuff: true,
    duration: 2,
    id: '23042_2',
    short: 'Tolerant',
    excludeSummon: true,
    scaling: (base, form, r, { debuffs, own }) => {
      if (form['23042_2']) {
        base.VULNERABILITY.push({
          name: `Passive`,
          source: 'Long May Rainbows Adorn the Sky',
          value: calcRefinement(0.18, 0.045, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS.VULNERABILITY.push({
            name: `Passive`,
            source: 'Long May Rainbows Adorn the Sky',
            value: calcRefinement(0.18, 0.045, r),
          })
        }
        if (base.NAME === own?.NAME) addDebuff(debuffs, DebuffTypes.OTHER)
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Bamboozle`,
    short: 'Bamboozle',
    sub: 'Enemy DEF−',
    show: true,
    default: true,
    debuff: true,
    duration: 2,
    chance: { base: 1.2, fixed: false },
    id: '23043_1',
    excludeSummon: true,
    scaling: (base, form, r, { debuffs, own }) => {
      if (form['23043_1']) {
        base.DEF_REDUCTION.push({
          name: `Bamboozle`,
          source: 'Lies Dance on the Breeze',
          value: calcRefinement(0.16, 0.02, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS.DEF_REDUCTION.push({
            name: `Bamboozle`,
            source: 'Lies Dance on the Breeze',
            value: calcRefinement(0.16, 0.02, r),
          })
        }
        if (base.NAME === own?.NAME) addDebuff(debuffs, DebuffTypes.DEF_RED)
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Theft`,
    short: 'Theft',
    sub: 'Enemy DEF−',
    show: true,
    default: true,
    debuff: true,
    duration: 2,
    chance: { base: 1.2, fixed: false },
    id: '23043_2',
    excludeSummon: true,
    scaling: (base, form, r, { debuffs, own }) => {
      if (form['23043_2']) {
        base.DEF_REDUCTION.push({
          name: `Theft`,
          source: 'Lies Dance on the Breeze',
          value: calcRefinement(0.08, 0.01, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS.DEF_REDUCTION.push({
            name: `Theft`,
            source: 'Lies Dance on the Breeze',
            value: calcRefinement(0.08, 0.01, r),
          })
        }
        if (base.NAME === own?.NAME) addDebuff(debuffs, DebuffTypes.DEF_RED)
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Vulnerability`,
    sub: 'Attacked: Vulnerability',
    show: true,
    default: true,
    debuff: true,
    duration: 2,
    chance: { base: 1, fixed: false },
    id: '21061',
    short: 'Vulnerability',
    excludeSummon: true,
    scaling: (base, form, r, { debuffs, own }) => {
      if (form['21061'] && !checkBuffExist(base.VULNERABILITY, { source: 'Holiday Thermae Escapade' })) {
        base.VULNERABILITY.push({
          name: `Passive`,
          source: 'Holiday Thermae Escapade',
          value: calcRefinement(0.1, 0.01, r),
        })
        if (
          base.SUMMON_STATS &&
          !checkBuffExist(base.SUMMON_STATS.VULNERABILITY, { source: 'Holiday Thermae Escapade' })
        ) {
          base.SUMMON_STATS.VULNERABILITY.push({
            name: `Passive`,
            source: 'Holiday Thermae Escapade',
            value: calcRefinement(0.1, 0.01, r),
          })
        }
        if (base.NAME === own?.NAME) addDebuff(debuffs, DebuffTypes.OTHER)
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Enthrallment`,
    short: 'Enthrallment',
    sub: 'DoT Vulnerability',
    show: true,
    default: true,
    debuff: true,
    duration: 3,
    chance: { base: 0.8, fixed: false },
    id: '23047',
    excludeSummon: true,
    scaling: (base, form, r, { debuffs, own, owner }) => {
      const count = _.min([countOwnDebuffs(own, owner) + 1, 6])
      if (form['23047'] && !checkBuffExist(base.DOT_VUL, { name: 'Enthrallment' })) {
        base.DOT_VUL.push({
          name: `Enthrallment`,
          source: 'Why Does the Ocean Sing',
          value: calcRefinement(0.05, 0.0125, r) * count,
        })
        if (base.SUMMON_STATS && !checkBuffExist(base.SUMMON_STATS.DOT_VUL, { name: 'Enthrallment' })) {
          base.SUMMON_STATS.DOT_VUL.push({
            name: `Enthrallment`,
            source: 'Why Does the Ocean Sing',
            value: calcRefinement(0.05, 0.0125, r) * count,
          })
        }
        if (base.NAME === own?.NAME) addDebuff(debuffs, DebuffTypes.OTHER)
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Noctis`,
    short: 'Noctis',
    sub: 'Memos DEF PEN+, DMG+',
    show: true,
    default: true,
    id: '23049',
    excludeSummon: true,
    scaling: (base, form, r, { own }) => {
      if (form['23049'] && base.SUMMON_STATS && !checkBuffExist(base.SUMMON_STATS.DEF_PEN, { name: 'Noctis' })) {
        base.SUMMON_STATS.DEF_PEN.push({
          name: `Noctis`,
          source: `To Evernight's Stars`,
          value: calcRefinement(0.2, 0.025, r),
        })
      }
      if (form['23049'] && base.NAME === own?.NAME && !checkBuffExist(base[Stats.ALL_DMG], { name: 'Noctis' })) {
        base[Stats.ALL_DMG].push({
          name: `Noctis`,
          source: `To Evernight's Stars`,
          value: calcRefinement(0.3, 0.075, r),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS[Stats.ALL_DMG].push({
            name: `Noctis`,
            source: `To Evernight's Stars`,
            value: calcRefinement(0.3, 0.075, r),
          })
        }
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Redoubt`,
    short: 'Redoubt',
    sub: 'Team DMG+',
    show: true,
    default: true,
    id: '23051',
    excludeSummon: true,
    scaling: (base, form, r, { own }) => {
      if (form['23051'] && !checkBuffExist(base[Stats.ALL_DMG], { name: 'Redoubt' })) {
        base[Stats.ALL_DMG].push({
          name: `Redoubt`,
          source: `Though Worlds Apart`,
          value: calcRefinement(0.24, 0.06, r) * (base.SUMMON ? 1.5 : 1),
        })
        if (base.SUMMON_STATS && !checkBuffExist(base.SUMMON_STATS[Stats.ALL_DMG], { name: 'Redoubt' })) {
          base.SUMMON_STATS[Stats.ALL_DMG].push({
            name: `Redoubt`,
            source: `Though Worlds Apart`,
            value: calcRefinement(0.24, 0.06, r) * (base.SUMMON ? 1.5 : 1),
          })
        }
      }
      if (form['23051'] && base.NAME === own?.NAME) {
        base.ULT_SCALING.push(
          {
            name: `Though Worlds Apart Healing`,
            value: [{ scaling: calcRefinement(0.1, 0.02, r), multiplier: Stats.ATK }],
            element: TalentProperty.HEAL,
            property: TalentProperty.HEAL,
            type: TalentType.NONE,
            sum: false,
          },
          {
            name: `Though Worlds Apart Healing (Wounded)`,
            value: [{ scaling: calcRefinement(0.1, 0.02, r), multiplier: Stats.ATK }],
            element: TalentProperty.HEAL,
            property: TalentProperty.HEAL,
            type: TalentType.NONE,
            sum: false,
            multiplier: 2,
          },
        )
      }

      return base
    },
    duration: 3,
  },
  {
    type: 'toggle',
    text: `Blank`,
    short: 'Blank',
    sub: 'Vulnerability',
    show: true,
    default: true,
    id: '23052_a',
    reapplies: true,
    debuff: true,
    excludeSummon: true,
    scaling: (base, form, r, { own, debuffs }) => {
      if (form['23052_a']) {
        base.VULNERABILITY.push({
          name: `Blank`,
          source: `This Love, Forever`,
          value: calcRefinement(0.1, 0.02, r) * (form['23052_b'] ? 1 + calcRefinement(0.6, 0.05, r) : 1),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS.VULNERABILITY.push({
            name: `Blank`,
            source: `This Love, Forever`,
            value: calcRefinement(0.1, 0.02, r) * (form['23052_b'] ? 1 + calcRefinement(0.6, 0.05, r) : 1),
          })
        }
        if (base.NAME === own?.NAME) addDebuff(debuffs, DebuffTypes.OTHER)
      }

      return base
    },
  },
  {
    type: 'toggle',
    text: `Verse`,
    short: 'Verse',
    sub: 'Team CDMG+',
    show: true,
    default: true,
    id: '23052_b',
    excludeSummon: true,
    scaling: (base, form, r) => {
      if (form['23052_b']) {
        base[Stats.CRIT_DMG].push({
          name: `Verse`,
          source: `This Love, Forever`,
          value: calcRefinement(0.16, 0.03, r) * (form['23052_a'] ? 1 + calcRefinement(0.6, 0.05, r) : 1),
        })
        if (base.SUMMON_STATS) {
          base.SUMMON_STATS[Stats.CRIT_DMG].push({
            name: `Verse`,
            source: `This Love, Forever`,
            value: calcRefinement(0.16, 0.03, r) * (form['23052_a'] ? 1 + calcRefinement(0.6, 0.05, r) : 1),
          })
        }
      }

      return base
    },
  },
  {
    type: 'toggle',
    text: `Stream Promo`,
    short: 'Stream Promo',
    sub: 'Team Elation+',
    show: true,
    default: true,
    id: '23053_1',
    scaling: (base, form, r) => {
      if (form['23053_1'] && !checkBuffExist(base[Stats.ELATION], { name: `Stream Promo` })) {
        base[Stats.ELATION].push({
          name: `Stream Promo`,
          source: 'Dazzled By A Flowery World',
          value: calcRefinement(0.2, 0.04, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Great Fortune`,
    short: 'Great Fortune',
    sub: 'Team CR+, CDMG+',
    show: true,
    default: true,
    id: '23054',
    scaling: (base, form, r, { index, owner }) => {
      if (form['23054']) {
        if (index === owner) {
          base[Stats.ERR].push({
            name: `Great Fortune`,
            source: 'When She Decided To See',
            value: calcRefinement(0.12, 0.02, r),
          })
        }
        base[Stats.CRIT_RATE].push({
          name: `Great Fortune`,
          source: 'When She Decided To See',
          value: calcRefinement(0.1, 0.01, r),
        })
        base[Stats.CRIT_DMG].push({
          name: `Great Fortune`,
          source: 'When She Decided To See',
          value: calcRefinement(0.3, 0.08, r),
        })
      }
      return base
    },
    duration: 3,
  },
  {
    type: 'toggle',
    text: `Elation DMG Vulnerability`,
    sub: 'Elation Vulnerability',
    show: true,
    default: true,
    id: '21064',
    short: 'Elation DMG Vulnerability',
    debuff: true,
    scaling: (base, form, r, { debuffs, own }) => {
      if (form['21064']) {
        base.ELATION_VUL.push({
          name: `Passive`,
          source: `Mushy Shroomy's Adventures`,
          value: calcRefinement(0.06, 0.01, r),
        })
        if (base.NAME === own?.NAME) addDebuff(debuffs, DebuffTypes.OTHER)
      }
      return base
    },
    duration: 2,
  },
  {
    type: 'toggle',
    text: `Umbra Devourer`,
    short: 'Umbra Devourer',
    sub: 'ATK+, Vulnerability',
    show: true,
    default: true,
    id: '23056',
    scaling: (base, form, r, { index, owner, debuffs }) => {
      // every wearer keeps their own ATK, only the enemy debuff does not stack
      if (form['23056'] && index === owner) {
        base[Stats.P_ATK].push({
          name: `Umbra Devourer`,
          source: 'The Finale of a Lie',
          value: calcRefinement(0.4, 0.1, r),
        })
      }
      if (form['23056'] && !checkBuffExist(base.VULNERABILITY, { name: `Umbra Devourer` })) {
        if (index === owner) addDebuff(debuffs, DebuffTypes.OTHER)
        base.VULNERABILITY.push({
          name: `Umbra Devourer`,
          source: 'The Finale of a Lie',
          value: calcRefinement(0.2, 0.025, r),
        })
      }
      return base
    },
    duration: 3,
  },
  {
    type: 'toggle',
    text: `On-Elation Vulnerability`,
    sub: 'Elation Skill: Vulnerability',
    show: true,
    default: true,
    id: '23058',
    short: 'Vulnerability',
    debuff: true,
    scaling: (base, form, r, { index, owner, debuffs, own }) => {
      if (index === owner && own.MAX_ENERGY >= 120) {
        const err = (_.min([own.MAX_ENERGY - 120, 360]) / 10) * 0.003
        base[Stats.ERR].push({
          name: `Passive`,
          source: 'Until the Flowers Bloom Again',
          value: err,
          multiplier: 0.003,
          base: `${_.floor(_.min([own.MAX_ENERGY - 120, 360])).toLocaleString()} ÷ 10`,
        })
      }
      // the same type cannot stack: the first wearer in team order holds it
      if (form['23058'] && !checkBuffExist(base.VULNERABILITY, { source: 'Until the Flowers Bloom Again' })) {
        if (index === owner) {
          addDebuff(debuffs, DebuffTypes.OTHER)
        }
        base.VULNERABILITY.push({
          name: `Passive`,
          source: 'Until the Flowers Bloom Again',
          value: calcRefinement(0.15, 0.0625, r),
        })
      }
      return base
    },
    duration: 2,
  },
  {
    type: 'toggle',
    text: `On-Ult Elation Bonus`,
    sub: 'After Ult: team Elation+',
    show: true,
    default: true,
    id: '22007',
    short: 'Elation Boost',
    scaling: (base, form, r) => {
      if (form['22007']) {
        base[Stats.ELATION].push({
          name: `Passive`,
          source: `Tomorrow, Together`,
          value: calcRefinement(0.08, 0.01, r),
        })
      }
      return base
    },
    duration: 1,
  },
  {
    type: 'toggle',
    text: `Purgatory`,
    short: 'Purgatory',
    sub: 'CDMG taken+',
    show: true,
    default: true,
    id: '23059',
    debuff: true,
    scaling: (base, form, r, { index, owner, debuffs, own }) => {
      if (form['23059']) {
        if (index === owner) {
          addDebuff(debuffs, DebuffTypes.OTHER)
        }
        base.ADD_DEBUFF.push({
          name: 'Purgatory',
          source: base.NAME === own?.NAME ? 'Self' : own?.NAME,
        })
        base.X_CRIT_DMG.push({
          name: `Purgatory`,
          source: 'Reforged in Hellfire',
          value: calcRefinement(0.3, 0.075, r) * (index === owner ? 2 : 1),
        })
      }
      return base
    },
    duration: 2,
  },
  {
    type: 'toggle',
    text: `Radiant Crown`,
    short: 'Radiant Crown',
    sub: 'Team DEF PEN+, Skill+',
    show: true,
    default: true,
    id: '23061',
    scaling: (base, form, r, { index, owner }) => {
      if (form['23061']) {
        if (!checkBuffExist(base.DEF_PEN, { name: 'Radiant Crown' })) {
          base.DEF_PEN.push({
            name: `Radiant Crown`,
            source: 'Flickering Stars',
            value: calcRefinement(0.2, 0.04, r),
          })
        }
        if (index === owner) {
          base.SKILL_DMG.push({
            name: `Radiant Crown`,
            source: 'Flickering Stars',
            value: calcRefinement(0.72, 0.12, r),
          })
        }
      }
      return base
    },
    duration: 3,
  },
  {
    type: 'toggle',
    text: `King's Entertainment`,
    short: `King's Entertainment`,
    sub: 'Team CDMG+, own Ult+',
    show: true,
    default: true,
    id: '23062',
    scaling: (base, form, r, { index, owner }) => {
      if (index === owner) {
        base.ULT_DMG.push({
          name: `Passive`,
          source: 'I Am As You Behold',
          value: _.min([(calcRefinement(0.2, 0.05, r) * base.MAX_ENERGY) / 100, calcRefinement(0.72, 0.18, r)]),
          base: _.min([base.MAX_ENERGY, 360]),
          multiplier: calcRefinement(0.2, 0.05, r),
        })
      }
      if (form['23062'] && !checkBuffExist(base[Stats.CRIT_DMG], { name: `King's Entertainment` })) {
        base[Stats.CRIT_DMG].push({
          name: `King's Entertainment`,
          source: 'I Am As You Behold',
          value: calcRefinement(0.24, 0.06, r),
        })
      }
      return base
    },
    duration: 3,
  },
  {
    type: 'toggle',
    text: `New Melody`,
    short: 'New Melody',
    sub: 'Team SPD+',
    show: true,
    default: true,
    id: '23063',
    scaling: (base, form, r, { index, owner }) => {
      if (form['23063']) {
        base[Stats.P_SPD].push({
          name: 'New Melody',
          source: 'Rise and Sing',
          value: calcRefinement(0.2, 0.05, r),
        })
      }

      return base
    },
    duration: 2,
  },
  {
    type: 'toggle',
    text: `Post-Elation Skill Vulnerability`,
    sub: 'Elation Skill: Vulnerability',
    show: true,
    default: true,
    id: '23055',
    short: 'Ink Splash',
    debuff: true,
    scaling: (base, form, r, { index, owner, own, debuffs }) => {
      if (index === owner && own.PATH === PathType.ELATION) {
        base.MEMO_SKILL_SCALING.push({
          name: 'Elation Skill Healing',
          value: [{ scaling: calcRefinement(0.1, 0.025, r), multiplier: Stats.DEF }],
          element: TalentProperty.HEAL,
          property: TalentProperty.HEAL,
          type: TalentType.NONE,
        })
      }
      if (form['23055']) {
        base.VULNERABILITY.push({
          name: `Passive`,
          source: 'Colors for Tomorrow',
          value: calcRefinement(0.22, 0.055, r),
        })
        if (index === owner) addDebuff(debuffs, DebuffTypes.OTHER)
      }
      return base
    },
    duration: 3,
  },
  {
    type: 'toggle',
    text: `Post-Skill DEF PEN`,
    sub: 'After Skill: team DEF PEN+',
    show: true,
    default: true,
    id: '23065',
    short: 'Ignore Defense',
    scaling: (base, form, r) => {
      if (form['23065'] && !checkBuffExist(base.DEF_PEN, { source: `Upon the First Echo of "Aha"` })) {
        base.DEF_PEN.push({
          name: `Passive`,
          source: 'Upon the First Echo of "Aha"',
          value: calcRefinement(0.16, 0.02, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Our Melody`,
    short: 'Our Melody',
    sub: 'Team CDMG+',
    show: true,
    default: true,
    id: '23067',
    scaling: (base, form, r) => {
      if (form['23067']) {
        base[Stats.CRIT_DMG].push({
          name: `Our Melody`,
          source: 'Shine Bright Like Her',
          value: calcRefinement(0.4, 0.1, r),
        })
      }
      return base
    },
    duration: 4,
  },
  {
    type: 'toggle',
    text: `Dawnlight`,
    short: 'Dawnlight',
    sub: 'Break Efficiency+, DEF PEN+',
    show: true,
    default: true,
    id: '23068',
    scaling: (base, form, r, { index, owner, team, globalMod }) => {
      // read the wearer from the team: a memosprite's call has no `own` if the wearer has none
      if ((globalMod.finality || index === owner) && globalMod.finality_leader === team[owner]?.cId) {
        base.BREAK_EFF.push({
          name: `Passive`,
          source: 'Thus Does Life Shine',
          value: calcRefinement(0.5, 0.125, r),
        })
      }
      if (form['23068'] && index === owner) {
        base.DEF_PEN.push({
          name: `Dawnlight`,
          source: 'Thus Does Life Shine',
          value: calcRefinement(0.12, 0.02, r),
        })
      }
      return base
    },
  },
  {
    type: 'toggle',
    text: `Vortex`,
    short: 'Vortex',
    sub: 'Vulnerability, Skill DMG+',
    show: true,
    default: true,
    id: '23069',
    debuff: true,
    scaling: (base, form, r, { index, owner, debuffs, team }) => {
      if (!_.some(team, (cc) => findCharacter(cc.cId)?.path === PathType.FINALITY)) {
        base.SKILL_DMG.push({
          name: `Passive`,
          source: 'Into the Next Storm',
          value: calcRefinement(0.3, 0.05, r),
        })
      }
      if (form['23069'] && !checkBuffExist(base.VULNERABILITY, { name: 'Vortex' })) {
        base.VULNERABILITY.push({
          name: `Vortex`,
          source: 'Into the Next Storm',
          value: calcRefinement(0.2, 0.03, r),
        })
        if (index === owner) addDebuff(debuffs, DebuffTypes.OTHER)
      }
      return base
    },
    duration: 2,
  },
]
