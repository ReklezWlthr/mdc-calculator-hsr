import _ from 'lodash'
import { StatsObject, StatsObjectKeys, TalentPropertyMap, TalentTypeMap } from '@src/data/lib/stats/baseConstant'
import { IScaling, ISuperBreakScaling } from '@src/domain/conditional'
import { StatsArray } from '@src/domain/stats'
import {
  BreakDebuffType,
  DebuffTypes,
  Element,
  GlobalModifiers,
  Stats,
  TalentProperty,
  TalentType,
} from '@src/domain/constant'
import { BreakBaseLevel, BreakElementMult, contraBreakLevel } from '@src/domain/scaling'
import { checkIsDoT, findEnemy } from '../utils/finder'

export interface EnemyFormulaInput {
  enemy: string
  hp: number
  toughness: number
  getDefMult: (level: number, defPen?: number, defRed?: number) => number
  getResMult: (element: Element, resPen: number, absolute?: boolean) => number
  getEffRes: (reduction?: number) => number
}

// ==========================================
// Shared Multiplier Building Blocks
// ==========================================

// Weakness Break Efficiency tops out at a total multiplier of 3
export const breakEfficiencyMult = (stats: StatsObject) =>
  _.min([1 + (stats?.getValue(StatsObjectKeys.BREAK_EFF) || 0), 3])

// What a hit's ability type brings. A hit of two types takes both sets, and an effect naming both counts once.
const typeBonuses = (stats: StatsObject, types: TalentType[], suffix: string): StatsArray[] =>
  _.reduce(
    _.compact(types),
    (counted, type) =>
      counted.concat(
        _.reject(stats[`${TalentTypeMap[type]}_${suffix}`] as StatsArray[], (item) =>
          // custom modifiers all share one name, and each is its own buff
          item.source !== 'Custom' && _.some(counted, { name: item.name, source: item.source }),
        ),
      ),
    [] as StatsArray[],
  )

const typeValue = (stats: StatsObject, types: TalentType[], suffix: string) =>
  _.sumBy(typeBonuses(stats, types, suffix), 'value')

// "DMG +X% of the original" for every kind of DMG a unit deals, Break and Super Break included
const finalDmgMult = (stats: StatsObject) =>
  _.reduce(stats[StatsObjectKeys.FINAL_DMG], (acc, item) => acc * (1 + item.value), 1)

const clampResMult = (rawResMult: number) => _.max([_.min([rawResMult, 2]), 0.1])

const computeContraModifiers = (stats: StatsObject, isContra: boolean, includeBreak: boolean) => {
  if (!isContra) return { contraBoost: 0, finalAmp: 0, baseContra: 0 }
  return {
    contraBoost:
      (stats.getValue(StatsObjectKeys.CONTRA_TIME_BOOST) || 0) +
      (includeBreak ? stats.getValue(StatsObjectKeys.CONTRA_BREAK_BOOST) || 0 : 0),
    finalAmp: stats.getValue(StatsObjectKeys.CONTRA_AMP) || 0,
    baseContra:
      (stats.getValue(StatsObjectKeys.BASE_CONTRA_TIME) || 0) +
      (includeBreak ? stats.getValue(StatsObjectKeys.BASE_CONTRA_BREAK) || 0 : 0),
  }
}

// Super Break sources that apply to an attack; custom modifiers count as one source each
const countSuperBreaks = (stats: StatsObject, types: TalentType[] = []) =>
  _.filter(
    [...(stats.SUPER_BREAK_MULT || []), ...typeBonuses(stats, types, 'SUPER_BREAK')],
    (item) => !!item.value,
  ).length

const computeBaseResPen = (stats: StatsObject, element: Element) =>
  (stats.getValue(`${element.toUpperCase()}_RES_RED`) || 0) + (stats.getValue(StatsObjectKeys.ALL_TYPE_RES_RED) || 0)

const computeElementalResPen = (stats: StatsObject, element: Element) =>
  (stats.getValue(`${element.toUpperCase()}_RES_PEN`) || 0) + (stats.getValue(StatsObjectKeys.ALL_TYPE_RES_PEN) || 0)

const computeCritProfile = (
  stats: StatsObject,
  element: Element,
  type: TalentType,
  property: TalentProperty | undefined,
  isContra: boolean,
  options?: {
    cr?: number
    cd?: number
    overrideCr?: number
    overrideCd?: number
    isFua?: boolean
    contraCd?: boolean
    alsoType?: TalentType
  },
) => {
  const talentCr = typeValue(stats, [type, options?.alsoType], 'CR')
  const propertyCr = property ? stats.getValue(`${TalentPropertyMap[property]}_CR`) || 0 : 0
  const totalCr =
    options?.overrideCr ||
    _.max([_.min([stats.getValue(Stats.CRIT_RATE) + (options?.cr || 0) + talentCr + propertyCr, 1]), 0])

  const talentCd = typeValue(stats, [type, options?.alsoType], 'CD')
  const propertyCd =
    (property ? stats.getValue(`${TalentPropertyMap[property]}_CD`) || 0 : 0) +
    (options?.isFua ? stats.getValue(StatsObjectKeys.FUA_CD) || 0 : 0)
  const elementCd = stats.getValue(`${element.toUpperCase()}_CD`) || 0
  const contraCd = isContra || options?.contraCd ? stats.getValue(StatsObjectKeys.CONTRA_TIME_CD) || 0 : 0

  const getTotalCd = (splitCd?: number) =>
    options?.overrideCd ||
    stats.getValue(Stats.CRIT_DMG) +
      stats.getValue(StatsObjectKeys.X_CRIT_DMG) +
      (splitCd || 0) +
      (options?.cd || 0) +
      talentCd +
      elementCd +
      propertyCd +
      contraCd

  return { talentCr, propertyCr, totalCr, talentCd, propertyCd, elementCd, getTotalCd }
}

const isAbsolute = (debuffs?: { type: DebuffTypes; count: number }[]) =>
  _.find(debuffs, (d) => d.type === DebuffTypes.ABSOLUTE)?.count > 0

// ==========================================
// 1. Standard / Skill / DoT / Elation Damage
// ==========================================

/** A memosprite's stats for a Weakness Break of their own: they carry no element, so it is their owner's. */
export const memoStats = (owner: StatsObject): StatsObject =>
  _.assign(_.cloneDeep((owner.SUMMON_STATS as any) || owner), { ELEMENT: owner.ELEMENT })

export const computeStandardDamage = (
  enemyCtx: EnemyFormulaInput,
  globalMod: GlobalModifiers,
  scaling: IScaling,
  rawStats: StatsObject,
  level: number,
  debuffs?: { type: DebuffTypes; count: number }[],
) => {
  if (scaling.trueOf) {
    const { hit, share } = scaling.trueOf
    const original = computeStandardDamage(enemyCtx, globalMod, hit, rawStats, level, debuffs)
    const take = (list: number[]) => _.map(list, (value) => value * share)
    return {
      ...original,
      trueShare: share,
      dmg: original.dmg * share,
      totalCrit: original.totalCrit * share,
      totalAvg: original.totalAvg * share,
      dmgSplit: take(original.dmgSplit),
      splitCrit: take(original.splitCrit),
      splitAvg: take(original.splitAvg),
    }
  }

  const element = scaling.element
  const breakScale = scaling.property === TalentProperty.BREAK || scaling.wasBreak
  const breakDoT = scaling.property === TalentProperty.BREAK_DOT
  const isPure = scaling.property === TalentProperty.PURE
  const isElation =
    scaling.property === TalentProperty.ELATION ||
    (_.size(scaling.value) && _.every(scaling.value, (v) => v.multiplier === Stats.ELATION))
  const isContra =
    scaling.contra ||
    (rawStats.CONTRA_TIME_OVERRIDE && _.includes([TalentProperty.NORMAL, TalentProperty.FUA], scaling.property)) ||
    (rawStats.CONTRA_BREAK_OVERRIDE && breakScale)

  const multipliers = [
    ...((!scaling.notDoT && rawStats[`${TalentPropertyMap[scaling.property]}_MULT`]) || []),
    ...typeBonuses(rawStats, [scaling.type, scaling.alsoType], 'MULT'),
    ...((scaling.assist && rawStats[StatsObjectKeys.ASSIST_MULT]) || []),
  ]
  // multiplier increases add to the ability's own multiplier, "original DMG" effects multiply the result
  const addedMult = _.sumBy(_.reject(multipliers, 'original'), 'value')
  const isDamageRow = !_.includes([TalentProperty.SHIELD, TalentProperty.HEAL], scaling.property) && !scaling.trueRaw
  const globalMultiplier =
    ((scaling.multiplier || 1) + addedMult) *
    (scaling.ofOriginal ?? 1) *
    _.reduce(_.filter(multipliers, 'original'), (acc, item) => acc * (1 + item.value), 1) *
    // a Break DoT row takes it in computeBreakDamage
    (isDamageRow && !breakDoT ? finalDmgMult(rawStats) : 1)

  // an ability's own Contra-Break hit is no Basic ATK, Skill, Ultimate or Follow-Up ATK DMG
  const isAbilityContraBreak = !!(scaling.contra && breakScale)
  const bonusType =
    isAbilityContraBreak && _.includes([TalentType.BA, TalentType.SKILL, TalentType.ULT], scaling.type)
      ? TalentType.NONE
      : scaling.type
  const bonusTypes = [bonusType, isAbilityContraBreak ? undefined : scaling.alsoType]
  const isFuaDmg = scaling.isFua && !isAbilityContraBreak

  const isServant = scaling.type === TalentType.SERVANT
  const isSplit = !!_.size(scaling.hitSplit)
  const ownerHP = rawStats.getHP()
  const stats = scaling.byMemo
    ? memoStats(rawStats)
    : isServant
      ? _.cloneDeep(rawStats.SUMMON_STATS || rawStats)
      : rawStats

  // Talent & Property Modifiers
  const assistDmg = scaling.assist ? stats.getValue(StatsObjectKeys.ASSIST_DMG) || 0 : 0
  const talentDmg = stats.getValue(`${TalentPropertyMap[scaling.property]}_DMG`) || 0
  // a buff naming both the property and the type counts once
  const propertyBonuses = stats[`${TalentPropertyMap[scaling.property]}_DMG`] || []
  const typeDmg = _.sumBy(
    _.reject(typeBonuses(stats, [scaling.type, scaling.alsoType], 'DMG'), (item) =>
      item.source !== 'Custom' && _.some(propertyBonuses, { name: item.name, source: item.source }),
    ),
    'value',
  )
  const talentFlat = stats.getValue(`${TalentPropertyMap[scaling.property]}_F_DMG`) || 0
  const elementFlat = stats.getValue(`${element.toUpperCase()}_F_DMG`) || 0

  // DEF / RES / VUL / Broken
  const defPen =
    (stats.getValue(StatsObjectKeys.DEF_PEN) || 0) +
    (isFuaDmg ? stats.getValue(StatsObjectKeys.FUA_DEF_PEN) || 0 : 0) +
    (scaling.summon ? stats.getValue(StatsObjectKeys.SUMMON_DEF_PEN) || 0 : 0) +
    typeValue(stats, bonusTypes, 'DEF_PEN') +
    (stats.getValue(`${TalentPropertyMap[scaling.property]}_DEF_PEN`) || 0) +
    (scaling.def_pen || 0) +
    (isContra ? stats.getValue(StatsObjectKeys.CONTRA_TIME_DEF_PEN) || 0 : 0) +
    (isContra && breakScale ? stats.getValue(StatsObjectKeys.CONTRA_BREAK_DEF_PEN) || 0 : 0) +
    (scaling.property === TalentProperty.DOT && !scaling.detonate
      ? stats.getValue(StatsObjectKeys.ON_TURN_DOT_DEF_PEN) + (scaling.on_turn_def_pen || 0)
      : 0)

  const defMult = enemyCtx.getDefMult(level, isPure ? 0 : defPen, stats.getValue(StatsObjectKeys.DEF_REDUCTION)) || 1
  const vulMult =
    1 +
    stats.getValue(StatsObjectKeys.VULNERABILITY) +
    (isFuaDmg ? stats.getValue(StatsObjectKeys.FUA_VUL) || 0 : 0) +
    (stats.getValue(`${TalentPropertyMap[scaling.property]}_VUL`) || 0) +
    (bonusType !== TalentType.SERVANT ? typeValue(stats, bonusTypes, 'VUL') : 0) +
    (stats.getValue(`${scaling.element.toUpperCase()}_VUL`) || 0) +
    (scaling.vul || 0) +
    (isContra ? stats.getValue(StatsObjectKeys.CONTRA_TIME_VUL) : 0)

  const resPen =
    computeBaseResPen(stats, element as Element) +
    (isPure
      ? 0
      : typeValue(stats, bonusTypes, 'RES_PEN') +
        computeElementalResPen(stats, element as Element) +
        (scaling.res_pen || 0))
  const resMult = clampResMult(enemyCtx.getResMult(element as Element, resPen, isAbsolute(debuffs)))

  const brokenMult = globalMod.broken ? 1 : 0.9
  const isDamage = !_.includes([TalentProperty.SHIELD, TalentProperty.HEAL], scaling.property) && !scaling.trueRaw
  const enemyMod = isDamage ? defMult * resMult * vulMult * brokenMult : 1
  const dmgReduction = stats.getEnemyDmgRed() || 0

  // Base Stat Scaling & Bonus DMG%
  const statForScale = {
    [Stats.ATK]: stats.getAtk(false, scaling.atkBonus),
    [Stats.DEF]: stats.getDef(),
    [Stats.HP]: isServant && scaling.useOwnerStats ? ownerHP : stats.getHP(),
    [Stats.EHP]: enemyCtx.hp,
    [Stats.ELATION]: BreakBaseLevel[level - 1] * 2,
  }

  const bonusDMG = (splitBonus?: number) =>
    (splitBonus || 0) +
    (scaling.bonus || 0) +
    (scaling.trueRaw
      ? 0
      : TalentProperty.SHIELD === scaling.property
        ? stats.getValue(StatsObjectKeys.SHIELD)
        : TalentProperty.HEAL === scaling.property
          ? stats.getValue(Stats.HEAL) + stats.getValue(`${TalentTypeMap[scaling.type]}_HEAL`)
          : stats.getValue(Stats.ALL_DMG) + stats.getValue(`${element} DMG%`) + talentDmg + typeDmg + assistDmg)

  const globalBonus = _.sum(_.map(scaling.bonusSplit, (item, i) => item * scaling.hitSplit?.[i])) + bonusDMG()
  const globalAtk = stats.getAtk(
    false,
    (scaling.atkBonus || 0) + _.sum(_.map(scaling.atkSplit, (item, i) => item * scaling.hitSplit?.[i])),
  )
  const totalFlat = (scaling.flat || 0) + elementFlat + talentFlat

  const raw = (split: number, atkSplit: number) =>
    _.sumBy(
      scaling.value,
      (item) =>
        split *
        item.scaling *
        (item.hits || 1) *
        (item.override ||
          (item.multiplier === Stats.ATK && atkSplit
            ? stats.getAtk(false, (scaling.atkBonus || 0) + atkSplit)
            : statForScale[item.multiplier])),
    ) + totalFlat

  // Break / Elation / Contra Multipliers
  const breakElementMult = BreakElementMult[scaling.element]
  const breakLevel = BreakBaseLevel[level - 1]
  // Contra-Break DMG has its own level multiplier and no element multiplier. A Contra-Break attack grows with its own
  // Toughness Reduction, while Break DMG upgraded to Contra-Break keeps the enemy's Max Toughness
  const contraBreak = !!(isContra && breakScale)
  const contraAbility = !!(contraBreak && scaling.contra && scaling.break)
  const toughnessMult = contraAbility
    ? (scaling.break * breakEfficiencyMult(stats)) / 10
    : 0.5 + _.min([enemyCtx.toughness, scaling.toughCap || enemyCtx.toughness]) / 40
  // a total row takes the whole attack's toughness, so its multiplier comes down to that of one hit (960% of six is 160%)
  const hitShare = contraAbility && scaling.contraToughness ? scaling.contraToughness / scaling.break : 1
  const multiplier = globalMultiplier * hitShare
  const levelMult = contraBreak ? contraBreakLevel(level) : breakElementMult * breakLevel
  const breakRaw = (split: number) => levelMult * toughnessMult * split

  const cap = scaling.cap ? scaling.cap.scaling * statForScale[scaling.cap.multiplier] : 0
  const capped = scaling.cap ? cap < raw(1, 0) : false

  const { contraBoost, finalAmp, baseContra } = computeContraModifiers(stats, isContra, breakScale)

  const breakEffect = breakScale ? stats.getValue(Stats.BE) + (scaling.breakEffect || 0) : 0
  const breakMult = breakScale
    ? (stats.getValue(StatsObjectKeys.BREAK_MULT) || 0) +
      (isContra ? stats.getValue(StatsObjectKeys.CONTRA_BREAK_MULT) || 0 : 0)
    : 0
  const breakDmg = breakScale ? (stats.getValue(StatsObjectKeys.BREAK_DMG) || 0) + (scaling.bonus || 0) : 0

  const elation = _.max([stats.getTotalElation() + (scaling.bonus || 0), scaling.elation || 0])
  const punchline = (scaling.punchline || +globalMod.punchline) + (scaling.punchlineBonus || 0)
  const punchlineMultiplier = (5 * punchline) / (+punchline + 240)
  const elationTotal =
    (1 + elation) *
    (1 + (stats.getValue(StatsObjectKeys.ELATION_MERRYMAKE) || 0) + (scaling.merrymake || 0)) *
    (1 + punchlineMultiplier)

  // Final Hit Splits, Crit & Average
  const dmgSplit = _.map(
    scaling.hitSplit || [1],
    (split, i) =>
      (capped ? cap : breakScale ? breakRaw(split) : raw(split, scaling.atkSplit?.[i] || 0)) *
      (1 + (!isPure && !isElation && !breakScale ? bonusDMG(scaling.bonusSplit?.[i]) : 0)) *
      (isElation ? elationTotal : 1) *
      (1 + breakEffect) *
      (1 + finalAmp) *
      (1 + contraBoost) *
      (1 + breakMult) *
      (1 + breakDmg) *
      (1 + baseContra) *
      (multiplier || 1) *
      enemyMod *
      (1 - dmgReduction),
  )
  const dmg = _.max([_.sum(dmgSplit), 1])

  const crit = computeCritProfile(stats, element as Element, bonusType, scaling.property, isContra, {
    cr: scaling.cr,
    cd: scaling.cd,
    overrideCr: scaling.overrideCr,
    overrideCd: scaling.overrideCd,
    isFua: isFuaDmg,
    alsoType: bonusTypes[1],
  })
  const globalCd = _.size(scaling.cdSplit)
    ? _.sum(_.map(scaling.cdSplit, (item, i) => item * scaling.hitSplit?.[i])) + crit.getTotalCd()
    : crit.getTotalCd()

  const splitCrit = _.map(dmgSplit, (split, i) => (1 + crit.getTotalCd(scaling.cdSplit?.[i])) * split)
  const totalCrit = _.sum(splitCrit)
  const splitAvg = _.map(dmgSplit, (split, i) => (1 + crit.getTotalCd(scaling.cdSplit?.[i]) * crit.totalCr) * split)
  const totalAvg = _.sum(splitAvg)

  return {
    trueShare: undefined as number,
    stats,
    element,
    breakScale,
    breakDoT,
    isPure,
    isElation,
    isContra,
    isSplit,
    isDamage,
    globalMultiplier: multiplier,
    assistDmg,
    talentDmg,
    typeDmg,
    defMult,
    vulMult,
    resMult,
    brokenMult,
    dmgReduction,
    statForScale,
    globalBonus,
    globalAtk,
    totalFlat,
    capped,
    breakElementMult,
    breakLevel,
    toughnessMult,
    contraBreak,
    contraBoost,
    finalAmp,
    baseContra,
    breakDmg,
    elation,
    punchline,
    punchlineMultiplier,
    dmgSplit,
    dmg,
    splitCrit,
    totalCrit,
    splitAvg,
    totalAvg,
    globalCd,
    ...crit,
  }
}

// ==========================================
// 2. Break & Break DoT Damage
// ==========================================

export const computeBreakDamage = (
  enemyCtx: EnemyFormulaInput,
  globalMod: GlobalModifiers,
  stats: StatsObject,
  level: number,
  multiplier?: number,
  debuffs?: { type: DebuffTypes; count: number }[],
) => {
  const isDoT = checkIsDoT(stats?.ELEMENT)
  const isContra = stats?.CONTRA_BREAK_OVERRIDE

  const defPen =
    (stats.getValue(StatsObjectKeys.DEF_PEN) || 0) +
    (stats.getValue(StatsObjectKeys.BREAK_DEF_PEN) || 0) +
    (isContra
      ? (stats.getValue(StatsObjectKeys.CONTRA_TIME_DEF_PEN) || 0) +
        (stats.getValue(StatsObjectKeys.CONTRA_BREAK_DEF_PEN) || 0)
      : 0)
  const debuffDefPen =
    (stats.getValue(StatsObjectKeys.DEF_PEN) || 0) + (isDoT ? stats.getValue(StatsObjectKeys.DOT_DEF_PEN) : 0)

  const defMult = enemyCtx.getDefMult(level, defPen, stats.getValue(StatsObjectKeys.DEF_REDUCTION)) || 1
  const debuffDefMult = enemyCtx.getDefMult(level, debuffDefPen, stats.getValue(StatsObjectKeys.DEF_REDUCTION)) || 1

  const vulMult =
    1 +
    stats.getValue(StatsObjectKeys.VULNERABILITY) +
    (stats.getValue(`${stats.ELEMENT.toUpperCase()}_VUL`) || 0) +
    (stats.getValue(StatsObjectKeys.BREAK_VUL) || 0) +
    (isContra ? stats.getValue(StatsObjectKeys.CONTRA_TIME_VUL) || 0 : 0)
  const debuffVulMult =
    1 +
    stats.getValue(StatsObjectKeys.VULNERABILITY) +
    (stats.getValue(`${stats.ELEMENT.toUpperCase()}_VUL`) || 0) +
    (isDoT ? stats.getValue(StatsObjectKeys.DOT_VUL) : 0)

  const resMult = clampResMult(
    enemyCtx.getResMult(
      stats.ELEMENT,
      computeBaseResPen(stats, stats.ELEMENT) + computeElementalResPen(stats, stats.ELEMENT),
      isAbsolute(debuffs),
    ),
  )

  const breakEffect = stats?.getValue(Stats.BE)
  const breakElementMult = BreakElementMult[stats?.ELEMENT]
  const breakLevel = BreakBaseLevel[level - 1]
  const toughnessMult = 0.5 + enemyCtx.toughness / 40
  const levelMult = isContra ? contraBreakLevel(level) : breakElementMult * breakLevel
  const base = levelMult * toughnessMult
  const bonus = stats?.getValue(StatsObjectKeys.BREAK_DMG) || 0

  const { contraBoost, finalAmp, baseContra } = computeContraModifiers(stats, isContra, true)
  const contraNatMult = isContra ? stats?.getValue(StatsObjectKeys.NATURAL_C_BREAK_MULT) || 0 : 0
  const finalMult = (multiplier || 1) + contraNatMult
  const dmgReduction = stats.getEnemyDmgRed() || 0
  const finalDmg = finalDmgMult(stats)

  const final =
    base *
    (1 + contraBoost) *
    (1 + finalAmp) *
    (1 + baseContra) *
    (1 + breakEffect) *
    (1 + bonus) *
    defMult *
    vulMult *
    resMult *
    (globalMod.broken ? 1 : 0.9) *
    finalMult *
    finalDmg *
    (1 - dmgReduction)

  // only Contra-Break can CRIT
  const crit = computeCritProfile(stats, stats.ELEMENT, TalentType.NONE, TalentProperty.BREAK, !!isContra)
  const totalCd = isContra ? crit.getTotalCd() : 0
  const totalCrit = (1 + totalCd) * final
  const totalAvg = (1 + totalCd * crit.totalCr) * final

  const enemy = findEnemy(enemyCtx.enemy)
  const enemyType = enemy?.type
  const bleedHp = (enemyType === 'Normal' ? 0.16 : 0.07) * enemyCtx.hp
  const bleedCap = 2 * breakLevel * toughnessMult
  const bleed = _.min([bleedHp, bleedCap])
  const shock = breakLevel * 2
  const entangle = 0.6 * breakLevel * toughnessMult

  const debuffBase =
    stats?.ELEMENT === Element.QUANTUM
      ? entangle
      : stats?.ELEMENT === Element.LIGHTNING
        ? shock
        : stats?.ELEMENT === Element.PHYSICAL
          ? bleed
          : breakLevel

  const finalDebuff =
    debuffBase *
    (1 + breakEffect) *
    debuffDefMult *
    debuffVulMult *
    resMult *
    (globalMod.broken ? 1 : 0.9) *
    (multiplier || 1) *
    finalDmg *
    (1 - dmgReduction)

  const delay =
    (stats?.ELEMENT === Element.QUANTUM ? 0.2 : stats?.ELEMENT === Element.IMAGINARY ? 0.3 : 0) * (1 + breakEffect)

  const ccRes = enemy?.statusRes?.[DebuffTypes.CONTROL] || 0
  const prob =
    1.5 *
    (1 - enemyCtx.getEffRes(stats.getValue(StatsObjectKeys.E_RES_RED))) *
    (1 + stats.getValue(Stats.EHR)) *
    (1 - (enemy?.statusRes?.[BreakDebuffType[stats?.ELEMENT]] || 0) - (isDoT ? 0 : ccRes))

  return {
    isContra,
    totalCd,
    totalCr: crit.totalCr,
    totalCrit,
    totalAvg,
    levelMult,
    final,
    finalDebuff,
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
  }
}

// ==========================================
// 3. Super Break Damage
// ==========================================

export const computeSuperBreakDamage = (
  enemyCtx: EnemyFormulaInput,
  globalMod: GlobalModifiers,
  scaling: IScaling,
  rawStats: StatsObject,
  level: number,
  debuffs?: { type: DebuffTypes; count: number }[],
) => {
  if (scaling.trueOf) {
    const { hit, share } = scaling.trueOf
    const original = computeSuperBreakDamage(enemyCtx, globalMod, hit, rawStats, level, debuffs)
    return {
      ...original,
      trueShare: share,
      dmg: original.dmg * share,
      totalCrit: original.totalCrit * share,
      totalAvg: original.totalAvg * share,
    }
  }

  const element = scaling.element as Element
  const stats = scaling.type === TalentType.SERVANT ? _.cloneDeep(rawStats.SUMMON_STATS || rawStats) : rawStats
  const isContra = stats.CONTRA_BREAK_STATE

  const defPen =
    (stats.getValue(StatsObjectKeys.DEF_PEN) || 0) +
    (isContra ? 0 : stats.getValue(StatsObjectKeys.SUPER_BREAK_DEF_PEN) || 0) +
    (stats.getValue(StatsObjectKeys.BREAK_DEF_PEN) || 0) +
    (scaling.summon ? stats.getValue(StatsObjectKeys.SUMMON_DEF_PEN) || 0 : 0) +
    (isContra ? 0 : typeValue(stats, [scaling.type, scaling.alsoType], 'DEF_PEN')) +
    (isContra
      ? (stats.getValue(StatsObjectKeys.CONTRA_TIME_DEF_PEN) || 0) +
        (stats.getValue(StatsObjectKeys.CONTRA_BREAK_DEF_PEN) || 0)
      : 0)

  const defMult = enemyCtx.getDefMult(level, defPen, stats.getValue(StatsObjectKeys.DEF_REDUCTION)) || 1
  const vulMult =
    1 +
    stats.getValue(StatsObjectKeys.VULNERABILITY) +
    (stats.getValue(StatsObjectKeys.BREAK_VUL) || 0) +
    (stats.getValue(`${element.toUpperCase()}_VUL`) || 0) +
    (isContra ? 0 : stats.getValue(StatsObjectKeys.SUPER_BREAK_VUL) || 0) +
    (scaling.vul || 0) +
    (isContra ? stats.getValue(StatsObjectKeys.CONTRA_TIME_VUL) : 0)

  const resMult = clampResMult(
    enemyCtx.getResMult(
      element,
      computeBaseResPen(stats, element) + computeElementalResPen(stats, element) + (scaling.res_pen || 0),
      isAbsolute(debuffs),
    ),
  )

  const weakness = _.includes(stats.WEAKNESS, element)
  const bypass = _.max(_.concat(stats.WEAKNESS_BYPASS, scaling.weaknessBypass)) || 0
  const brokenMult = globalMod.broken ? 1 : stats.DAHLIA_BYPASS ? 0.9 : 0
  const enemyMod = defMult * resMult * vulMult * brokenMult * (weakness ? 1 : bypass)

  const breakLevel = BreakBaseLevel[level - 1]
  const toughnessMult = (scaling.break * breakEfficiencyMult(stats)) / 10
  const dmgReduction = stats.getEnemyDmgRed() || 0
  const finalDmg = finalDmgMult(stats)
  const breakEffect = stats.getValue(Stats.BE) + (scaling.breakEffect || 0)
  const breakDmg = (stats.getValue(StatsObjectKeys.BREAK_DMG) || 0) + (scaling.bonus || 0)
  const superBreakDmg = isContra ? 0 : stats.getValue(StatsObjectKeys.SUPER_BREAK_DMG) || 0
  // converted to Contra-Break, each Super Break source deals one instance without its Super Break multiplier
  const breakMult = isContra
    ? countSuperBreaks(stats, [scaling.type, scaling.alsoType]) *
      (1 + (stats.getValue(StatsObjectKeys.BREAK_MULT) || 0) + (stats.getValue(StatsObjectKeys.CONTRA_BREAK_MULT) || 0))
    : stats.getValue(StatsObjectKeys.SUPER_BREAK_MULT) +
      typeValue(stats, [scaling.type, scaling.alsoType], 'SUPER_BREAK') +
      (stats.getValue(StatsObjectKeys.BREAK_MULT) || 0)

  const { contraBoost, finalAmp, baseContra } = computeContraModifiers(stats, isContra, true)

  const levelMult = isContra ? contraBreakLevel(level) : breakLevel

  const dmg =
    levelMult *
    toughnessMult *
    (1 + breakEffect) *
    breakMult *
    (1 + breakDmg + superBreakDmg) *
    (1 + finalAmp) *
    (1 + contraBoost) *
    (1 + baseContra) *
    enemyMod *
    finalDmg *
    (1 - dmgReduction)

  // converted to Contra-Break it is Break DMG, not the DMG of the attack that triggered it
  const critType = isContra ? TalentType.NONE : scaling.type
  const critProperty = isContra ? TalentProperty.BREAK : scaling.property
  const crit = computeCritProfile(stats, element, critType, critProperty, isContra, {
    cr: scaling.cr,
    cd: scaling.cd,
    overrideCr: scaling.overrideCr,
    overrideCd: scaling.overrideCd,
    isFua: !isContra && scaling.isFua,
  })
  const totalCd = crit.getTotalCd()
  const totalCrit = (1 + totalCd) * dmg
  const totalAvg = (1 + totalCd * crit.totalCr) * dmg

  return {
    trueShare: undefined as number,
    dmg,
    totalCrit,
    totalAvg,
    totalCd,
    totalCr: crit.totalCr,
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
  }
}

// ==========================================
// 4. Bonus Super Break Damage
// ==========================================

export const computeBonusSuperBreakDamage = (
  enemyCtx: EnemyFormulaInput,
  scaling: ISuperBreakScaling,
  stats: StatsObject,
  level: number,
  type: TalentType,
  debuffs?: { type: DebuffTypes; count: number }[],
) => {
  const element = scaling.element
  const isContra = stats.CONTRA_BREAK_STATE

  const defPen =
    (stats.getValue(StatsObjectKeys.DEF_PEN) || 0) +
    (isContra
      ? (stats.getValue(StatsObjectKeys.CONTRA_TIME_DEF_PEN) || 0) +
        (stats.getValue(StatsObjectKeys.CONTRA_BREAK_DEF_PEN) || 0)
      : stats.getValue(StatsObjectKeys.SUPER_BREAK_DEF_PEN) || 0) +
    (stats.getValue(StatsObjectKeys.BREAK_DEF_PEN) || 0) +
    (isContra ? 0 : stats.getValue(`${TalentTypeMap[type]}_DEF_PEN`) || 0)

  const defMult = enemyCtx.getDefMult(level, defPen, stats.getValue(StatsObjectKeys.DEF_REDUCTION)) || 1
  const vulMult =
    1 +
    stats.getValue(StatsObjectKeys.VULNERABILITY) +
    (stats.getValue(StatsObjectKeys.BREAK_VUL) || 0) +
    (stats.getValue(`${element.toUpperCase()}_VUL`) || 0) +
    (isContra ? stats.getValue(StatsObjectKeys.CONTRA_TIME_VUL) || 0 : 0)
  const resMult = clampResMult(
    enemyCtx.getResMult(
      element,
      computeBaseResPen(stats, element) + computeElementalResPen(stats, element),
      isAbsolute(debuffs),
    ),
  )
  const enemyMod = defMult * resMult * vulMult
  const dmgReduction = stats.getEnemyDmgRed() || 0
  const finalDmg = finalDmgMult(stats)

  const breakLevel = BreakBaseLevel[level - 1]
  const toughnessMult = _.max([_.min([scaling.break * enemyCtx.toughness, scaling.max]), scaling.min]) / 10
  const breakEffect = stats.getValue(Stats.BE)
  const breakDmg = stats.getValue(StatsObjectKeys.BREAK_DMG) || 0
  const superBreakDmg = isContra ? 0 : stats.getValue(StatsObjectKeys.SUPER_BREAK_DMG) || 0
  const breakMult = isContra
    ? countSuperBreaks(stats) *
      (1 + (stats.getValue(StatsObjectKeys.BREAK_MULT) || 0) + (stats.getValue(StatsObjectKeys.CONTRA_BREAK_MULT) || 0))
    : stats.getValue(StatsObjectKeys.SUPER_BREAK_MULT) + (stats.getValue(StatsObjectKeys.BREAK_MULT) || 0)

  const { contraBoost, finalAmp, baseContra } = computeContraModifiers(stats, isContra, true)

  const levelMult = isContra ? contraBreakLevel(level) : breakLevel

  const dmg =
    levelMult *
    toughnessMult *
    (1 + breakEffect) *
    breakMult *
    (1 + breakDmg + superBreakDmg) *
    (1 + finalAmp) *
    (1 + contraBoost) *
    (1 + baseContra) *
    enemyMod *
    (scaling.multiplier ?? 1) *
    finalDmg *
    (1 - dmgReduction)

  const elementCd = stats.getValue(`${element.toUpperCase()}_CD`) || 0
  const totalCd =
    stats.getValue(Stats.CRIT_DMG) +
    stats.getValue(StatsObjectKeys.X_CRIT_DMG) +
    elementCd +
    (isContra ? stats.getValue(StatsObjectKeys.CONTRA_TIME_CD) || 0 : 0)
  const totalCrit = (1 + totalCd) * dmg
  const totalCr = _.max([_.min([stats.getValue(Stats.CRIT_RATE), 1]), 0])
  const totalAvg = (1 + totalCd * totalCr) * dmg

  return {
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
  }
}

// ==========================================
// 5. Debuff Application Chance
// ==========================================

export const computeDebuffChance = (
  enemyCtx: EnemyFormulaInput,
  stats: StatsObject,
  base: number,
  fixed: boolean,
  element?: string,
  bonus?: number,
) => {
  const property = BreakDebuffType[element]
  const isCC = _.includes([DebuffTypes.FROZEN, DebuffTypes.ENTANGLE, DebuffTypes.IMPRISON], property)

  const enemy = findEnemy(enemyCtx.enemy)
  const ccRes = enemy?.statusRes?.[DebuffTypes.CONTROL] || 0
  const ehr = stats?.getValue(Stats.EHR) + (bonus || 0)
  const effRes = enemyCtx.getEffRes(stats?.getValue(StatsObjectKeys.E_RES_RED))
  const debuffRes = enemy?.statusRes?.[property === TalentProperty.DOT ? BreakDebuffType[element] : property] || 0
  const prob = fixed ? base : _.max([(base || 0) * (1 + ehr) * (1 - effRes) * (1 - debuffRes - (isCC ? ccRes : 0)), 0])

  return { prob, ehr, effRes, debuffRes }
}
