import { DebuffTypes, Element, ElementColor, GlobalModifiers, Stats } from '@src/domain/constant'
import _ from 'lodash'
import { StatsObject, StatsObjectKeys } from '@src/data/lib/stats/baseConstant'
import { CalculatorStore } from '@src/data/stores/calculator_store'
import { SetupStore } from '@src/data/stores/setup_store'
import { computeBreakDamage } from '@src/core/engine/damageFormula'
import { toPercentage } from '../data_format'

export const breakDamageStringConstruct = (
  calculatorStore: CalculatorStore | SetupStore,
  globalMod: GlobalModifiers,
  stats: StatsObject,
  level: number,
  multiplier?: number,
  debuffs?: { type: DebuffTypes; count: number }[],
  stacks = 1,
) => {
  if (!stats || !level) {
    return {
      string: { formulaString: () => '', breakString: '', debuffString: '' },
      number: { prob: 0, delay: 0, final: 0, finalDebuff: 0 },
    }
  }

  const {
    final,
    finalDebuff,
    isContra,
    levelMult,
    totalCd,
    totalCr,
    totalCrit,
    totalAvg,
    prob,
    delay,
    defMult,
    debuffDefMult,
    vulMult,
    debuffVulMult,
    resMult,
    breakEffect,
    breakElementMult,
    breakLevel,
    toughnessMult,
    contraBoost,
    finalAmp,
    baseContra,
    finalMult,
    finalDmg,
    dmgReduction,
    bleedHp,
    bleedCap,
    enemyType,
  } = computeBreakDamage(calculatorStore, globalMod, stats, level, multiplier, debuffs)

  const baseBreakScaling = `(${
    isContra
      ? `<b class="text-violet-400">${_.round(levelMult).toLocaleString()}</b> <i class="text-[10px]">BASE</i>`
      : `<b class="${ElementColor[stats?.ELEMENT]}">${breakElementMult}</b> <i class="text-[10px]">ELEMENT</i> \u{00d7} <b>${_.round(
          breakLevel,
        ).toLocaleString()}</b> <i class="text-[10px]">BASE</i>`
  } \u{00d7} <b>${toughnessMult}</b> <i class="text-[10px]">TOUGHNESS</i>)`

  const baseDebuffScaling = `<b>${_.round(breakLevel).toLocaleString()}</b> <i class="text-[10px]">BASE</i>`
  const baseShockScaling = `(2 \u{00d7} <b>${_.round(breakLevel).toLocaleString()}</b> <i class="text-[10px]">BASE</i>)`
  const baseEntangleScaling = `(0.6 \u{00d7} <b>${_.round(
    breakLevel,
  ).toLocaleString()}</b> <i class="text-[10px]">BASE</i> \u{00d7} <b>${toughnessMult}</b> <i class="text-[10px]">TOUGHNESS</i>)`
  const baseBleedScaling =
    bleedCap <= bleedHp
      ? `(2 \u{00d7} <b>${_.round(
          breakLevel,
        ).toLocaleString()}</b> <i class="text-[10px]">BASE</i> \u{00d7} <b>${toughnessMult}</b> <i class="text-[10px]">TOUGHNESS</i>)`
      : `(<b>${_.round(
          calculatorStore.hp,
        ).toLocaleString()}</b><i class="text-[10px] ml-1">Enemy HP</i><span class="mx-0.5"> \u{00d7} </span><b>${toPercentage(
          enemyType === 'Normal' ? 0.16 : 0.07,
          2,
        )}</b>)`

  const debuff =
    stats?.ELEMENT === Element.QUANTUM
      ? baseEntangleScaling
      : stats?.ELEMENT === Element.LIGHTNING
        ? baseShockScaling
        : stats?.ELEMENT === Element.PHYSICAL
          ? baseBleedScaling
          : baseDebuffScaling

  const formatFormula = (value: number, scale: string, broken: boolean, defM: number, vulM: number) =>
    `<b class="text-red">${_.round(value).toLocaleString()}</b> = ${scale}${
      breakEffect > 0 ? ` \u{00d7} (1 + <b>${toPercentage(breakEffect)}</b> <i class="text-[10px]">BREAK</i>)` : ''
    }${finalMult !== 1 ? ` \u{00d7} <b class="text-indigo-300">${toPercentage(finalMult, 2)}</b>` : ''}${
      stats.getValue(StatsObjectKeys.BREAK_DMG)
        ? ` \u{00d7} (1 + <b class="${ElementColor[stats?.ELEMENT]}">${toPercentage(
            stats.getValue(StatsObjectKeys.BREAK_DMG),
            2,
          )}</b> <i class="text-[10px]">BONUS</i>)`
        : ''
    }${
      !!contraBoost
        ? ` \u{00d7} (1 + <b class="text-violet-400">${toPercentage(contraBoost, 2)}</b> <i class="text-[10px]">C-TIME BOOST</i>)`
        : ''
    }${
      baseContra
        ? ` \u{00d7} (1 + <b class="text-violet-400">${toPercentage(baseContra, 2)}</b> <i class="text-[10px]">CONTRA BASE</i>)`
        : ''
    }${
      !!finalAmp
        ? ` \u{00d7} (1 + <b class="text-desc">${toPercentage(finalAmp, 2)}</b> <i class="text-[10px]">FINAL AMP</i>)`
        : ''
    } \u{00d7} <b class="text-orange-300">${toPercentage(
      defM,
      2,
    )}</b> <i class="text-[10px]">DEF</i> \u{00d7} <b class="text-teal-200">${toPercentage(
      resMult,
      2,
    )}</b> <i class="text-[10px]">RES</i> \u{00d7} <b class="text-rose-300">${toPercentage(
      vulM,
      2,
    )}</b> <i class="text-[10px]">VUL</i> \u{00d7} <b class="text-violet-300">${toPercentage(
      broken ? 1 : 0.9,
    )}</b> <i class="text-[10px]">BROKEN</i>${
      finalDmg !== 1
        ? ` \u{00d7} <b class="text-desc">${toPercentage(finalDmg, 2)}</b> <i class="text-[10px]">OF ORIGINAL</i>`
        : ''
    }${
      dmgReduction
        ? ` \u{00d7} <b class="text-rose-500">${toPercentage(1 - dmgReduction, 2)}</b> <i class="text-[10px]">DMG REDUCTION</i>`
        : ''
    }`

  const critString = isContra
    ? `<br /><b class="text-red">${_.round(totalCrit).toLocaleString()}</b> CRIT (1 + <b>${toPercentage(
        totalCd,
      )}</b> <i class="text-[10px]">CDMG</i>)<br /><b class="text-red">${_.round(
        totalAvg,
      ).toLocaleString()}</b> Average (<b>${toPercentage(totalCr)}</b> <i class="text-[10px]">CR</i>)`
    : ''
  const breakString = formatFormula(final, baseBreakScaling, globalMod.broken, defMult, vulMult) + critString
  const debuffString = formatFormula(
    finalDebuff * stacks,
    stacks > 1 ? `${debuff} \u{00d7} <b>${stacks}</b> <i class="text-[10px]">STACKS</i>` : debuff,
    globalMod.broken,
    debuffDefMult,
    debuffVulMult,
  )

  return {
    string: { formulaString: formatFormula, breakString, debuffString },
    number: { prob, delay, final, finalDebuff },
  }
}

export type StringConstructor = ReturnType<typeof breakDamageStringConstruct>
