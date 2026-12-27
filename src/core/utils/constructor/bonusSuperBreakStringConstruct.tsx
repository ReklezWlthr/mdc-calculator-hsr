import { DebuffTypes, Stats, TalentType } from '@src/domain/constant'
import _ from 'lodash'
import { StatsObject, StatsObjectKeys } from '@src/data/lib/stats/baseConstant'
import { ISuperBreakScaling } from '@src/domain/conditional'
import { CalculatorStore } from '@src/data/stores/calculator_store'
import { SetupStore } from '@src/data/stores/setup_store'
import { computeBonusSuperBreakDamage } from '@src/core/engine/damageFormula'
import { toPercentage } from '../data_format'

export const bonusSuperBreakStringConstruct = (
  calculatorStore: CalculatorStore | SetupStore,
  scaling: ISuperBreakScaling,
  stats: StatsObject,
  level: number,
  type: TalentType,
  debuffs?: { type: DebuffTypes; count: number }[],
) => {
  if (!scaling || !stats || !level) {
    return {
      formulaString: '',
      dmg: 0,
      critString: '',
      avgString: '',
      totalCrit: 0,
      totalAvg: 0,
    }
  }

  const {
    dmg,
    totalCrit,
    totalAvg,
    totalCd,
    totalCr,
    defMult,
    resMult,
    vulMult,
    finalDmg,
    dmgReduction,
    isContra,
    levelMult,
    toughnessMult,
    breakDmg,
    superBreakDmg,
    breakMult,
  } = computeBonusSuperBreakDamage(calculatorStore, scaling, stats, level, type, debuffs)

  const baseBreakScaling = `(<b${isContra ? ' class="text-violet-400"' : ''}>${_.round(
    levelMult,
  ).toLocaleString()}</b> <i class="text-[10px]">BASE</i> \u{00d7} <b>${_.round(
    toughnessMult,
    1,
  ).toLocaleString()}</b> <i class="text-[10px]">TOUGHNESS</i>)`

  const formulaString = `<b class="text-red">${_.floor(dmg).toLocaleString()}</b> = ${baseBreakScaling}${
    stats.getValue(Stats.BE) > 0
      ? ` \u{00d7} (1 + <b>${toPercentage(stats.getValue(Stats.BE))}</b> <i class="text-[10px]">BREAK</i>)`
      : ''
  }${
    breakDmg || superBreakDmg
      ? ` \u{00d7} (1${breakDmg ? ` + <b>${toPercentage(breakDmg, 2)}</b> <i class="text-[10px]">BONUS</i>` : ''}${
          superBreakDmg ? ` + <b>${toPercentage(superBreakDmg, 2)}</b> <i class="text-[10px]">SUPER BREAK BONUS</i>` : ''
        })`
      : ''
  }${
    breakMult > 0
      ? ` \u{00d7} <b class="text-indigo-300">${toPercentage(
          breakMult,
        )}</b> <i class="text-[10px]">${isContra ? 'CONTRA-BREAK INSTANCES' : 'SUPER BREAK MULT'}</i>`
      : ''
  }${
    !isContra && stats.getValue(StatsObjectKeys.BREAK_MULT) > 0
      ? ` \u{00d7} <b class="text-amber-400">${toPercentage(1 + stats.getValue(StatsObjectKeys.BREAK_MULT), 2)}</b>`
      : ''
  } \u{00d7} <b class="text-orange-300">${toPercentage(
    defMult,
    2,
  )}</b> <i class="text-[10px]">DEF</i> \u{00d7} <b class="text-teal-200">${toPercentage(
    resMult,
    2,
  )}</b> <i class="text-[10px]">RES</i> \u{00d7} <b class="text-rose-300">${toPercentage(
    vulMult,
    2,
  )}</b> <i class="text-[10px]">VUL</i>${
    finalDmg !== 1
      ? ` \u{00d7} <b class="text-desc">${toPercentage(finalDmg, 2)}</b> <i class="text-[10px]">OF ORIGINAL</i>`
      : ''
  }${
    dmgReduction
      ? ` \u{00d7} <b class="text-rose-500">${toPercentage(1 - dmgReduction, 2)}</b> <i class="text-[10px]">DMG REDUCTION</i>`
      : ''
  }`

  const critString = `<b class="text-red">${_.floor(
    totalCrit,
  ).toLocaleString()}</b> = <b>${_.floor(dmg).toLocaleString()}</b> \u{00d7} (1 + <b>${toPercentage(
    totalCd,
  )}</b> <i class="text-[10px]">CDMG</i> )`

  const avgString = `<b class="text-red">${_.floor(
    totalAvg,
  ).toLocaleString()}</b> = <b>${_.floor(dmg).toLocaleString()}</b> \u{00d7} (1 + <b>${toPercentage(
    totalCd,
  )}</b> <i class="text-[10px]">CDMG</i> \u{00d7} </span><b>${toPercentage(totalCr)}</b> <i class="text-[10px]">CR</i> )`

  return {
    formulaString,
    dmg,
    critString,
    avgString,
    totalCrit,
    totalAvg,
  }
}

export type SuperBreakStringConstructor = ReturnType<typeof bonusSuperBreakStringConstruct>
