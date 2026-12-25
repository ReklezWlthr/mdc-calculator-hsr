import { StatsObject, StatsObjectKeys, TalentPropertyMap, TalentTypeMap } from '@src/data/lib/stats/baseConstant'
import { IScaling } from '@src/domain/conditional'
import { Element, GlobalModifiers, StatIcons, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { toPercentage } from '../data_format'
import { ElementColor } from '@src/presentation/hsr/components/tables/super_break_sub_rows'
import _ from 'lodash'
import { propertyColor } from '@src/presentation/hsr/components/tables/scaling_sub_rows'
import { BreakBaseLevel, BreakElementMult } from '@src/domain/scaling'
import { useStore } from '@src/data/providers/app_store_provider'
import { CalculatorStore, CalculatorStoreType } from '@src/data/stores/calculator_store'
import { SetupStore } from '@src/data/stores/setup_store'

export const superBreakStringConstruct = (
  calculatorStore: CalculatorStore | SetupStore,
  globalMod: GlobalModifiers,
  scaling: IScaling,
  stats: StatsObject,
  level: number,
) => {
  if (!scaling || !stats || !level) return

  const element = scaling.element

  const isServant = scaling.type === TalentType.SERVANT
  if (isServant) stats = _.cloneDeep(stats.SUMMON_STATS)
  const isContra = stats.CONTRA_BREAK_OVERRIDE

  const defPen =
    (stats.getValue(StatsObjectKeys.DEF_PEN) || 0) +
    (stats.getValue(StatsObjectKeys.SUPER_BREAK_DEF_PEN) || 0) +
    (stats.getValue(StatsObjectKeys.BREAK_DEF_PEN) || 0) +
    (stats.getValue(`${TalentTypeMap[scaling.type]}_DEF_PEN`) || 0) +
    (isContra
      ? (stats.getValue(StatsObjectKeys.CONTRA_TIME_DEF_PEN) || 0) +
        (stats.getValue(StatsObjectKeys.CONTRA_BREAK_DEF_PEN) || 0)
      : 0)

  const defMult = calculatorStore.getDefMult(level, defPen, stats.getValue(StatsObjectKeys.DEF_REDUCTION)) || 1
  const vulMult =
    1 +
    stats.getValue(StatsObjectKeys.VULNERABILITY) +
    (stats.getValue(StatsObjectKeys.BREAK_VUL) || 0) +
    (stats.getValue(StatsObjectKeys.SUPER_BREAK_VUL) || 0) +
    (scaling.vul || 0) +
    (isContra ? stats.getValue(StatsObjectKeys.CONTRA_TIME_VUL) : 0)

  const resMult = _.max([
    _.min([
      calculatorStore.getResMult(
        element as Element,
        (stats.getValue(`${element.toUpperCase()}_RES_RED`) || 0) +
          (stats.getValue(StatsObjectKeys.ALL_TYPE_RES_RED) || 0) +
          (stats.getValue(`${element.toUpperCase()}_RES_PEN`) || 0) +
          (stats.getValue(StatsObjectKeys.ALL_TYPE_RES_PEN) || 0) +
          (scaling.res_pen || 0), // Counted as Elemental RES PEN
      ),
      2,
    ]),
    0.1,
  ])
  const weakness = _.includes(stats.WEAKNESS, scaling.element)
  const bypass = _.max(_.concat(stats.WEAKNESS_BYPASS, scaling.weaknessBypass)) || 0
  const brokenMult = globalMod.broken ? 1 : stats.DAHLIA_BYPASS ? 0.9 : 0
  const enemyMod = defMult * resMult * vulMult * brokenMult * (weakness ? 1 : bypass)

  const breakLevel = BreakBaseLevel[level - 1]
  const toughnessMult = (scaling.break * (1 + stats.getValue(StatsObjectKeys.BREAK_EFF))) / 10
  const breakEffect = stats.getValue(Stats.BE) + (scaling.breakEffect || 0)
  const breakDmg =
    (stats.getValue(StatsObjectKeys.BREAK_DMG) || 0) +
    (scaling.bonus || 0) +
    (stats.getValue(StatsObjectKeys.SUPER_BREAK_DMG) || 0)
  const breakMult =
    stats.getValue(StatsObjectKeys.SUPER_BREAK_MULT) +
    stats.getValue(`${TalentTypeMap[scaling.type]}_SUPER_BREAK`) +
    (stats.getValue(StatsObjectKeys.BREAK_MULT) || 0) +
    (isContra ? stats.getValue(StatsObjectKeys.CONTRA_BREAK_MULT) || 0 : 0)

  const bonus = stats?.getValue(StatsObjectKeys.BREAK_DMG) || 0
  const contraBoost = isContra
    ? (stats?.getValue(StatsObjectKeys.CONTRA_TIME_BOOST) || 0) +
      (stats?.getValue(StatsObjectKeys.CONTRA_BREAK_BOOST) || 0)
    : 0
  const finalAmp = isContra ? stats?.getValue(StatsObjectKeys.CONTRA_AMP) || 0 : 0
  const baseContra = isContra
    ? (stats.getValue(StatsObjectKeys.BASE_CONTRA_TIME) || 0) + (stats.getValue(StatsObjectKeys.BASE_CONTRA_BREAK) || 0)
    : 0

  const globalMultiplier = scaling.multiplier || 1

  const raw = breakLevel * toughnessMult
  const dmg =
    raw *
    (1 + breakEffect) *
    (1 + bonus) *
    breakMult *
    (1 + breakDmg) *
    (1 + finalAmp) *
    (1 + contraBoost) *
    (1 + baseContra) *
    globalMultiplier *
    enemyMod

  const talentCd = stats.getValue(`${TalentTypeMap[scaling.type]}_CD`) || 0
  const propertyCd =
    (stats.getValue(`${TalentPropertyMap[scaling.property]}_CD`) || 0) +
    (scaling.isFua ? stats.getValue(StatsObjectKeys.FUA_CD) || 0 : 0)
  const elementCd = stats.getValue(`${element.toUpperCase()}_CD`) || 0
  const totalCd =
    scaling.overrideCd ||
    stats.getValue(Stats.CRIT_DMG) +
      stats.getValue(StatsObjectKeys.X_CRIT_DMG) +
      (scaling.cd || 0) +
      talentCd +
      elementCd +
      propertyCd +
      (isContra ? stats.getValue(StatsObjectKeys.CONTRA_TIME_CD) : 0 || 0)
  const totalCrit = (1 + totalCd) * dmg

  const talentCr = stats.getValue(`${TalentTypeMap[scaling.type]}_CR`) || 0
  const propertyCr = stats.getValue(`${TalentPropertyMap[scaling.property]}_CR`) || 0
  const totalCr =
    scaling.overrideCr ||
    _.max([_.min([stats.getValue(Stats.CRIT_RATE) + (scaling.cr || 0) + talentCr + propertyCr, 1]), 0])
  const totalAvg = (1 + totalCd * totalCr) * dmg

  // String Construct
  const baseBreakScaling = `(<b>${_.round(
    breakLevel,
  ).toLocaleString()}</b> <i class="text-[10px]">BASE</i> \u{00d7} <b>${_.round(
    toughnessMult,
    1,
  ).toLocaleString()}</b> <i class="text-[10px]">TOUGHNESS</i>)`

  const formulaString = `<b class="${propertyColor[scaling.property] || 'text-red'}">${_.floor(
    dmg,
  ).toLocaleString()}</b> = ${baseBreakScaling}${
    breakEffect ? ` \u{00d7} (1 + <b>${toPercentage(breakEffect)}</b> <i class="text-[10px]">BREAK</i>)` : ''
  }${
    breakMult !== 1
      ? ` \u{00d7} <b class="text-indigo-300">${toPercentage(
          breakMult,
        )}</b> <i class="text-[10px]">SUPER BREAK MULT</i>`
      : ''
  }${
    breakDmg
      ? ` \u{00d7} (1 + <b class="${ElementColor[scaling.element]}">${toPercentage(
          breakDmg,
          2,
        )}</b> <i class="text-[10px]">BONUS</i>)`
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
  }${globalMultiplier !== 1 ? ` \u{00d7} <b class="text-indigo-300">${toPercentage(globalMultiplier, 2)}</b>` : ''} \u{00d7} <b class="text-orange-300">${toPercentage(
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
    !weakness
      ? ` \u{00d7} <b class="text-rose-500">${toPercentage(bypass, 2)}</b> <i class="text-[10px]">BYPASS</i>`
      : ''
  }`

  const critString = `<b class="${propertyColor[scaling.property] || 'text-red'}">${_.floor(
    totalCrit,
  ).toLocaleString()}</b> = <b>${_.floor(dmg).toLocaleString()}</b> \u{00d7} (1 + <b>${toPercentage(
    totalCd,
  )}</b> <i class="text-[10px]">CDMG</i> )`

  const avgString = `<b class="${propertyColor[scaling.property] || 'text-red'}">${_.floor(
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
