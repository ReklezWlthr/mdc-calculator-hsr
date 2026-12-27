import { DebuffTypes, ElementColor, GlobalModifiers, propertyColor } from '@src/domain/constant'
import _ from 'lodash'
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { IScaling } from '@src/domain/conditional'
import { CalculatorStore } from '@src/data/stores/calculator_store'
import { SetupStore } from '@src/data/stores/setup_store'
import { computeSuperBreakDamage } from '@src/core/engine/damageFormula'
import { toPercentage } from '../data_format'

export const superBreakStringConstruct = (
  calculatorStore: CalculatorStore | SetupStore,
  globalMod: GlobalModifiers,
  scaling: IScaling,
  stats: StatsObject,
  level: number,
  debuffs?: { type: DebuffTypes; count: number }[],
) => {
  if (!scaling || !stats || !level) {
    return {
      formulaString: '',
      critString: '',
      avgString: '',
      dmg: 0,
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
    brokenMult,
    weakness,
    bypass,
    isContra,
    levelMult,
    toughnessMult,
    breakEffect,
    breakDmg,
    superBreakDmg,
    breakMult,
    contraBoost,
    finalAmp,
    baseContra,
    trueShare,
  } = computeSuperBreakDamage(calculatorStore, globalMod, scaling, stats, level, debuffs)

  const baseBreakScaling = `(<b${isContra ? ' class="text-violet-400"' : ''}>${_.round(
    levelMult,
  ).toLocaleString()}</b> <i class="text-[10px]">BASE</i> \u{00d7} <b>${_.round(
    toughnessMult,
    1,
  ).toLocaleString()}</b> <i class="text-[10px]">TOUGHNESS</i>)`

  const propColor = propertyColor[scaling.property] || 'text-red'
  const formulaString = `<b class="${propColor}">${_.floor(dmg).toLocaleString()}</b> = ${baseBreakScaling}${
    breakEffect ? ` \u{00d7} (1 + <b>${toPercentage(breakEffect)}</b> <i class="text-[10px]">BREAK</i>)` : ''
  }${
    breakMult !== 1
      ? ` \u{00d7} <b class="text-indigo-300">${toPercentage(
          breakMult,
        )}</b> <i class="text-[10px]">${isContra ? 'CONTRA-BREAK INSTANCES' : 'SUPER BREAK MULT'}</i>`
      : ''
  }${
    breakDmg || superBreakDmg
      ? ` \u{00d7} (1${
          breakDmg
            ? ` + <b class="${ElementColor[scaling.element]}">${toPercentage(breakDmg, 2)}</b> <i class="text-[10px]">BONUS</i>`
            : ''
        }${
          superBreakDmg
            ? ` + <b class="${ElementColor[scaling.element]}">${toPercentage(superBreakDmg, 2)}</b> <i class="text-[10px]">SUPER BREAK BONUS</i>`
            : ''
        })`
      : ''
  }${
    contraBoost
      ? ` \u{00d7} (1 + <b class="text-violet-400">${toPercentage(
          contraBoost,
          2,
        )}</b> <i class="text-[10px]">C-TIME BOOST</i>)`
      : ''
  }${
    baseContra
      ? ` \u{00d7} (1 + <b class="text-violet-400">${toPercentage(baseContra, 2)}</b> <i class="text-[10px]">CONTRA BASE</i>)`
      : ''
  }${
    finalAmp
      ? ` \u{00d7} (1 + <b class="text-desc">${toPercentage(finalAmp, 2)}</b> <i class="text-[10px]">FINAL AMP</i>)`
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
  )}</b> <i class="text-[10px]">VUL</i> \u{00d7} <b class="text-violet-300">${toPercentage(
    brokenMult,
  )}</b> <i class="text-[10px]">BROKEN</i>${
    finalDmg !== 1
      ? ` \u{00d7} <b class="text-desc">${toPercentage(finalDmg, 2)}</b> <i class="text-[10px]">OF ORIGINAL</i>`
      : ''
  }${
    dmgReduction
      ? ` \u{00d7} <b class="text-rose-500">${toPercentage(1 - dmgReduction, 2)}</b> <i class="text-[10px]">DMG REDUCTION</i>`
      : ''
  }${
    !weakness
      ? ` \u{00d7} <b class="text-rose-500">${toPercentage(bypass, 2)}</b> <i class="text-[10px]">BYPASS</i>`
      : ''
  }${
    trueShare ? ` \u{00d7} <b class="true">${toPercentage(trueShare, 2)}</b> <i class="text-[10px]">TRUE DMG</i>` : ''
  }`

  const critString = `<b class="${propColor}">${_.floor(
    totalCrit,
  ).toLocaleString()}</b> = <b>${_.floor(dmg).toLocaleString()}</b> \u{00d7} (1 + <b>${toPercentage(
    totalCd,
  )}</b> <i class="text-[10px]">CDMG</i> )`

  const avgString = `<b class="${propColor}">${_.floor(
    totalAvg,
  ).toLocaleString()}</b> = <b>${_.floor(dmg).toLocaleString()}</b> \u{00d7} (1 + <b>${toPercentage(
    totalCd,
  )}</b> <i class="text-[10px]">CDMG</i> \u{00d7} </span><b>${toPercentage(totalCr)}</b> <i class="text-[10px]">CR</i> )`

  return {
    formulaString,
    critString,
    avgString,
    dmg,
    totalCrit,
    totalAvg,
  }
}

export type SuperBreakStringConstructor = ReturnType<typeof superBreakStringConstruct>
