import { StatsObject, StatsObjectKeys, TalentPropertyMap, TalentTypeMap } from '@src/data/lib/stats/baseConstant'
import { IScaling } from '@src/domain/conditional'
import {
  DebuffTypes,
  Element,
  GlobalModifiers,
  StatAbbr,
  StatIcons,
  Stats,
  TalentProperty,
  TalentType,
  YATTA,
} from '@src/domain/constant'
import { toPercentage } from '../data_format'
import { ElementColor } from '@src/presentation/hsr/components/tables/super_break_sub_rows'
import _ from 'lodash'
import { propertyColor } from '@src/presentation/hsr/components/tables/scaling_sub_rows'
import { BreakBaseLevel, BreakElementMult } from '@src/domain/scaling'
import { CalculatorStore } from '@src/data/stores/calculator_store'
import { breakDamageStringConstruct } from './breakDamageStringConstruct'
import { SetupStore } from '@src/data/stores/setup_store'

export const HitSplit = ({
  split,
  dmgSplit,
  bonusSplit,
  cdSplit,
  atkSplit,
}: {
  split: number[]
  dmgSplit: number[]
  bonusSplit?: number[]
  cdSplit?: number[]
  atkSplit?: number[]
}) => {
  return (
    <div className="pt-2 !mt-2 border-t border-dashed border-primary-border text-xs space-y-0.5">
      <p>
        <b>Hit Split</b> - <span className="text-desc">{_.size(split)}</span> Hit(s)
      </p>
      {_.map(split, (item, i) => (
        <div key={i}>
          <span className="text-desc">✦</span> Hit {i + 1} -{' '}
          <b className="text-red">{_.floor(dmgSplit[i]).toLocaleString()}</b> [
          <span className="text-desc">{toPercentage(item)}</span>]
          {!!bonusSplit?.[i] && (
            <span className="pl-1">
              <span className="pr-1 text-blue">✦</span>
              DMG Bonus: <span className="text-desc">{toPercentage(bonusSplit[i])}</span>
            </span>
          )}
          {!!cdSplit?.[i] && (
            <span className="pl-1">
              <span className="pr-1 text-blue">✦</span>
              Crit DMG Bonus: <span className="text-desc">{toPercentage(cdSplit[i])}</span>
            </span>
          )}
          {!!atkSplit?.[i] && (
            <span className="pl-1">
              <span className="pr-1 text-blue">✦</span>
              ATK Bonus: <span className="text-desc">{toPercentage(atkSplit[i])}</span>
            </span>
          )}
        </div>
      ))}
    </div>
  )
}

export const damageStringConstruct = (
  calculatorStore: CalculatorStore | SetupStore,
  globalMod: GlobalModifiers,
  scaling: IScaling,
  stats: StatsObject,
  level: number,
  showSplit?: boolean,
  debuffs?: {
    type: DebuffTypes
    count: number
  }[],
) => {
  if (!scaling || !stats || !level) return

  const element = scaling.element
  const breakScale = scaling.property === TalentProperty.BREAK || scaling.wasBreak
  const breakDoT = scaling.property === TalentProperty.BREAK_DOT
  const isPure = scaling.property === TalentProperty.PURE
  const isElation =
    scaling.property === TalentProperty.ELATION ||
    (_.size(scaling.value) && _.every(scaling.value, (v) => v.multiplier === Stats.ELATION))
  const isContra =
    scaling.contra ||
    (stats.CONTRA_TIME_OVERRIDE && _.includes([TalentProperty.NORMAL, TalentProperty.FUA], scaling.property)) ||
    (stats.CONTRA_BREAK_OVERRIDE && scaling.property === TalentProperty.BREAK)

  const globalMultiplier =
    (scaling.multiplier || 1) +
    (stats.getValue(`${TalentPropertyMap[scaling.property]}_MULT`) || 0) +
    (stats.getValue(`${TalentTypeMap[scaling.type]}_MULT`) || 0) +
    (scaling.assist ? stats.getValue(StatsObjectKeys.ASSIST_MULT) || 0 : 0)

  const isServant = scaling.type === TalentType.SERVANT
  const isSplit = !!_.size(scaling.hitSplit)

  const ownerStats = _.cloneDeep(stats)
  if (isServant) stats = _.cloneDeep(stats.SUMMON_STATS)

  const {
    string: { debuffString },
    number: { finalDebuff },
  } = breakDamageStringConstruct(calculatorStore, globalMod, stats, level, globalMultiplier)

  const assistDmg = scaling.assist ? stats.getValue(StatsObjectKeys.ASSIST_DMG) || 0 : 0
  const talentDmg = stats.getValue(`${TalentPropertyMap[scaling.property]}_DMG`) || 0
  const typeDmg =
    stats.getValue(`${TalentTypeMap[scaling.type]}_DMG`, stats[`${TalentPropertyMap[scaling.property]}_DMG`]) || 0
  const talentFlat = stats.getValue(`${TalentPropertyMap[scaling.property]}_F_DMG`) || 0
  const talentCr = stats.getValue(`${TalentTypeMap[scaling.type]}_CR`) || 0
  const propertyCr = stats.getValue(`${TalentPropertyMap[scaling.property]}_CR`) || 0
  const talentCd = stats.getValue(`${TalentTypeMap[scaling.type]}_CD`) || 0
  const propertyCd =
    (stats.getValue(`${TalentPropertyMap[scaling.property]}_CD`) || 0) +
    (scaling.isFua ? stats.getValue(StatsObjectKeys.FUA_CD) || 0 : 0)
  const elementCd = stats.getValue(`${element.toUpperCase()}_CD`) || 0
  const elementFlat = stats.getValue(`${element.toUpperCase()}_F_DMG`) || 0
  const normalDefPen = stats.getValue(StatsObjectKeys.DEF_PEN) || 0
  const summonDefPen = stats.getValue(StatsObjectKeys.SUMMON_DEF_PEN) || 0
  const defPen =
    normalDefPen +
    (scaling.isFua ? stats.getValue(StatsObjectKeys.FUA_DEF_PEN) || 0 : 0) +
    (scaling.summon ? summonDefPen : 0) +
    (stats.getValue(`${TalentTypeMap[scaling.type]}_DEF_PEN`) || 0) +
    (stats.getValue(`${TalentPropertyMap[scaling.property]}_DEF_PEN`) || 0) +
    (scaling.def_pen || 0) +
    (isContra ? stats.getValue(StatsObjectKeys.CONTRA_TIME_DEF_PEN) || 0 : 0) +
    (isContra && breakScale ? stats.getValue(StatsObjectKeys.CONTRA_BREAK_DEF_PEN) || 0 : 0) +
    (scaling.property === TalentProperty.DOT && !scaling.detonate
      ? stats.getValue(StatsObjectKeys.ON_TURN_DOT_DEF_PEN)
      : 0)

  const defMult =
    calculatorStore.getDefMult(level, isPure ? 0 : defPen, stats.getValue(StatsObjectKeys.DEF_REDUCTION)) || 1
  const vulMult =
    1 +
    stats.getValue(StatsObjectKeys.VULNERABILITY) +
    (scaling.isFua ? stats.getValue(StatsObjectKeys.FUA_VUL) || 0 : 0) +
    (stats.getValue(`${TalentPropertyMap[scaling.property]}_VUL`) || 0) +
    (scaling.type !== TalentType.SERVANT ? stats.getValue(`${TalentTypeMap[scaling.type]}_VUL`) || 0 : 0) +
    (stats.getValue(`${scaling.element.toUpperCase()}_VUL`) || 0) +
    (scaling.vul || 0) +
    (isContra ? stats.getValue(StatsObjectKeys.CONTRA_TIME_VUL) : 0)
  const resMult = _.max([
    _.min([
      calculatorStore.getResMult(
        element as Element,
        (stats.getValue(`${element.toUpperCase()}_RES_RED`) || 0) +
          (stats.getValue(StatsObjectKeys.ALL_TYPE_RES_RED) || 0) +
          (isPure
            ? 0
            : (stats.getValue(`${TalentTypeMap[scaling.type]}_RES_PEN`) || 0) +
              (stats.getValue(`${element.toUpperCase()}_RES_PEN`) || 0) +
              (stats.getValue(StatsObjectKeys.ALL_TYPE_RES_PEN) || 0) +
              (scaling.res_pen || 0)), // Counted as Elemental RES PEN
        _.find(debuffs, (d) => d.type === DebuffTypes.ABSOLUTE)?.count > 0,
      ),
      2,
    ]),
    0.1,
  ])
  const brokenMult = globalMod.broken ? 1 : 0.9
  const isDamage = !_.includes([TalentProperty.SHIELD, TalentProperty.HEAL], scaling.property) && !scaling.trueRaw
  const enemyMod = isDamage ? defMult * resMult * vulMult * brokenMult : 1

  const statForScale = {
    [Stats.ATK]: stats.getAtk(false, scaling.atkBonus),
    [Stats.DEF]: stats.getDef(),
    [Stats.HP]: isServant && scaling.useOwnerStats ? ownerStats.getHP() : stats.getHP(),
    [Stats.EHP]: calculatorStore.hp,
    [Stats.ELATION]: BreakBaseLevel[level - 1] * 2,
  }

  const dmgReduction = stats.getEnemyDmgRed() || 0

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

  const elation = _.max([stats.getTotalElation() + (scaling.bonus || 0), scaling.elation || 0])
  const punchline = (scaling.punchline || +globalMod.punchline) + (scaling.punchlineBonus || 0)
  const punchlineMultiplier = (5 * punchline) / (+punchline + 240)

  const globalBonus = _.sum(_.map(scaling.bonusSplit, (item, i) => item * scaling.hitSplit?.[i])) + bonusDMG()
  const globalAtk = stats.getAtk(
    false,
    (scaling.atkBonus || 0) + _.sum(_.map(scaling.atkSplit, (item, i) => item * scaling.hitSplit?.[i])),
  )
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
    ) +
    (scaling.flat || 0) +
    elementFlat +
    talentFlat
  const breakElementMult = BreakElementMult[scaling.element]
  const breakLevel = BreakBaseLevel[level - 1]
  const toughnessMult = 0.5 + _.min([calculatorStore.toughness, scaling.toughCap || calculatorStore.toughness]) / 40
  const breakRaw = (split: number) => breakElementMult * breakLevel * toughnessMult * split
  const cap = scaling.cap ? scaling.cap?.scaling * statForScale[scaling.cap?.multiplier] : 0
  const capped = scaling.cap ? cap < raw(1, 0) : false

  const contraBoost = isContra
    ? (stats.getValue(StatsObjectKeys.CONTRA_TIME_BOOST) || 0) +
      (breakScale ? stats.getValue(StatsObjectKeys.CONTRA_BREAK_BOOST) || 0 : 0)
    : 0
  const finalAmp = isContra ? stats.getValue(StatsObjectKeys.CONTRA_AMP) || 0 : 0
  const baseContra = isContra
    ? (stats.getValue(StatsObjectKeys.BASE_CONTRA_TIME) || 0) +
      (breakScale ? stats.getValue(StatsObjectKeys.BASE_CONTRA_BREAK) || 0 : 0)
    : 0

  const breakEffect = breakScale ? stats.getValue(Stats.BE) + (scaling.breakEffect || 0) : 0
  const breakMult = breakScale
    ? (stats.getValue(StatsObjectKeys.BREAK_MULT) || 0) +
      (isContra ? stats.getValue(StatsObjectKeys.CONTRA_BREAK_MULT) || 0 : 0)
    : 0
  const breakDmg = breakScale ? (stats.getValue(StatsObjectKeys.BREAK_DMG) || 0) + (scaling.bonus || 0) : 0

  const elationTotal =
    (1 + elation) *
    (1 + (stats.getValue(StatsObjectKeys.ELATION_MERRYMAKE) || 0) + (scaling.merrymake || 0)) *
    (1 + punchlineMultiplier)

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
      (globalMultiplier || 1) *
      enemyMod *
      (1 - dmgReduction),
  )
  const dmg = _.max([_.sum(dmgSplit), 1])

  const totalCr =
    scaling.overrideCr ||
    _.max([_.min([stats.getValue(Stats.CRIT_RATE) + (scaling.cr || 0) + talentCr + propertyCr, 1]), 0])
  const totalCd = (splitCd?: number) =>
    scaling.overrideCd ||
    stats.getValue(Stats.CRIT_DMG) +
      stats.getValue(StatsObjectKeys.X_CRIT_DMG) +
      (splitCd || 0) +
      (scaling.cd || 0) +
      talentCd +
      elementCd +
      propertyCd +
      (isContra ? stats.getValue(StatsObjectKeys.CONTRA_TIME_CD) : 0 || 0)
  const globalCd = _.size(scaling.cdSplit)
    ? _.sum(_.map(scaling.cdSplit, (item, i) => item * scaling.hitSplit?.[i])) + totalCd()
    : totalCd()
  const totalFlat = (scaling.flat || 0) + elementFlat + talentFlat

  const splitCrit = _.map(dmgSplit, (split, i) => (1 + totalCd(scaling.cdSplit?.[i])) * split)
  const totalCrit = _.sum(splitCrit)

  const splitAvg = _.map(dmgSplit, (split, i) => (1 + totalCd(scaling.cdSplit?.[i]) * totalCr) * split)
  const totalAvg = _.sum(splitAvg)

  // String Construct
  const scalingArray = _.map(
    capped ? [scaling.cap] : scaling.value,
    (item) =>
      `(<b>${_.floor(item.override || (item.multiplier === Stats.ATK ? globalAtk : statForScale[item.multiplier])).toLocaleString()}</b> <i class="text-[10px]">${item.multiplier === Stats.EHP ? 'Enemy HP' : StatAbbr[item.multiplier]}</i><span class="mx-0.5"> \u{00d7} </span><b>${toPercentage(item.scaling, 2, true)}</b>${item.hits ? ` \u{00d7} </span><b class="text-desc">${item.hits}</b>` : ''})`,
  )
  const baseScaling = _.join(scalingArray, ' + ')
  const baseBreakScaling = `(<b class="${
    ElementColor[scaling.element]
  }">${breakElementMult}</b> <i class="text-[10px]">ELEMENT</i> \u{00d7} <b>${_.round(
    breakLevel,
  ).toLocaleString()}</b> <i class="text-[10px]">BASE</i> \u{00d7} <b>${toughnessMult}</b> <i class="text-[10px]">TOUGHNESS</i>)`
  const shouldWrap = (!!totalFlat || scaling.value.length > 1) && !!_.size(scaling.value)
  const baseWithFlat = totalFlat
    ? baseScaling
      ? _.join([baseScaling, _.round(totalFlat).toLocaleString()], ' + ')
      : _.round(totalFlat).toLocaleString()
    : baseScaling

  const formulaString = `<b class="${propertyColor[scaling.property] || 'text-red'}">${_.floor(
    dmg,
  ).toLocaleString()}</b> = ${breakScale ? baseBreakScaling : shouldWrap ? `(${baseWithFlat})` : baseWithFlat}${
    breakScale && stats.getValue(Stats.BE) + (scaling.breakEffect || 0) > 0
      ? ` \u{00d7} (1 + <b>${toPercentage(stats.getValue(Stats.BE) + (scaling.breakEffect || 0))}</b> <i class="text-[10px]">BREAK</i>)`
      : elation && isElation
        ? ` \u{00d7} (1 + <b class="${ElementColor[scaling.element]}">${toPercentage(
            elation,
          )}</b> <i class="text-[10px]">ELATION</i>)`
        : globalBonus > 0 && !isPure
          ? ` \u{00d7} (1 + <b class="${ElementColor[scaling.element]}">${toPercentage(
              breakScale ? stats.getValue(Stats.BE) : globalBonus,
            )}</b> <i class="text-[10px]">BONUS</i>)`
          : ''
  }${
    breakDmg
      ? ` \u{00d7} (1 + <b class="${ElementColor[scaling.element]}">${toPercentage(breakDmg, 2)}</b> <i class="text-[10px]">BONUS</i>)`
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
  }${globalMultiplier !== 1 ? ` \u{00d7} <b class="text-indigo-300">${toPercentage(globalMultiplier, 2)}</b>` : ''}${
    breakScale && stats.getValue(StatsObjectKeys.BREAK_MULT) + stats.getValue(StatsObjectKeys.CONTRA_BREAK_MULT) > 0
      ? ` \u{00d7} <b class="text-amber-400">${toPercentage(1 + stats.getValue(StatsObjectKeys.BREAK_MULT) + stats.getValue(StatsObjectKeys.CONTRA_BREAK_MULT), 2)}</b>`
      : ''
  }${
    punchline && isElation
      ? ` \u{00d7} (1 + <b class="text-orange-400">${toPercentage(punchlineMultiplier, 2)}</b> <i class="text-[10px]">${
          scaling.punchline ? 'BANGER' : 'PUNCHLINE'
        }</i>)`
      : ''
  }${
    stats.getValue(StatsObjectKeys.ELATION_MERRYMAKE) + (scaling.merrymake || 0) && isElation
      ? ` \u{00d7} (1 + <b class="text-desc">${toPercentage(
          stats.getValue(StatsObjectKeys.ELATION_MERRYMAKE) + (scaling.merrymake || 0),
          2,
        )}</b> <i class="text-[10px]">MERRYMAKE</i>)`
      : ''
  }${
    isDamage
      ? ` \u{00d7} <b class="text-orange-300">${toPercentage(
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
          dmgReduction > 0
            ? ` \u{00d7} (1 - <b class="text-violet-300">${toPercentage(dmgReduction)}</b> <i class="text-[10px]">DMG Reduction</i>)`
            : ''
        }`
      : ''
  }`

  const critString = `<b class="${propertyColor[scaling.property] || 'text-red'}">${_.floor(
    totalCrit,
  ).toLocaleString()}</b> = <b>${_.floor(dmg).toLocaleString()}</b> \u{00d7} (1 + <b>${toPercentage(
    globalCd,
  )}</b> <i class="text-[10px]">CDMG</i> )`

  const avgString = `<b class="${propertyColor[scaling.property] || 'text-red'}">${_.floor(
    totalAvg,
  ).toLocaleString()}</b> = <b>${_.floor(dmg).toLocaleString()}</b> \u{00d7} (1 + <b>${toPercentage(
    globalCd,
  )}</b> <i class="text-[10px]">CDMG</i> \u{00d7} </span><b>${toPercentage(totalCr)}</b> <i class="text-[10px]">CR</i> )`

  const DmgBody = (
    <div className="space-y-1">
      <p dangerouslySetInnerHTML={{ __html: formulaString }} />
      {!!scaling.bonus && (
        <p className="text-xs">
          Exclusive Bonus: <span className="text-desc">{toPercentage(scaling.bonus)}</span>
        </p>
      )}
      {!!scaling.breakEffect && (
        <p className="text-xs">
          Exclusive Break Effect: <span className="text-desc">{toPercentage(scaling.breakEffect)}</span>
        </p>
      )}
      {!!stats.getValue(`${element} DMG%`) && !isElation && (
        <p className="text-xs">
          {element} DMG Bonus: <span className="text-desc">{toPercentage(stats.getValue(`${element} DMG%`))}</span>
        </p>
      )}
      {!!talentDmg && (
        <p className="text-xs">
          {scaling.property} Bonus: <span className="text-desc">{toPercentage(talentDmg)}</span>
        </p>
      )}
      {!!typeDmg && (
        <p className="text-xs">
          {scaling.type} Bonus: <span className="text-desc">{toPercentage(typeDmg)}</span>
        </p>
      )}
      {!!assistDmg && (
        <p className="text-xs">
          Assist Skill Bonus: <span className="text-desc">{toPercentage(assistDmg)}</span>
        </p>
      )}
      {!!scaling.atkBonus && (
        <p className="text-xs">
          ATK Bonus: <span className="text-desc">{toPercentage(scaling.atkBonus)}</span>
        </p>
      )}
      {!!scaling.merrymake && (
        <p className="text-xs">
          Exclusive Merrymake: <span className="text-desc">{toPercentage(scaling.merrymake)}</span>
        </p>
      )}
      {isSplit && showSplit && (
        <HitSplit
          split={scaling.hitSplit}
          dmgSplit={dmgSplit}
          bonusSplit={scaling.bonusSplit}
          atkSplit={scaling.atkSplit}
        />
      )}
    </div>
  )

  const CritBody = (
    <div className="space-y-1">
      <p dangerouslySetInnerHTML={{ __html: critString }} />
      {!!scaling.cd && (
        <p className="text-xs">
          Component CRIT DMG: <span className="text-desc">{toPercentage(scaling.cd)}</span>
        </p>
      )}
      {!!elementCd && (
        <p className="text-xs">
          {element} CRIT DMG: <span className="text-desc">{toPercentage(elementCd)}</span>
        </p>
      )}
      {!!talentCd && (
        <p className="text-xs">
          {scaling.type} CRIT DMG: <span className="text-desc">{toPercentage(talentCd)}</span>
        </p>
      )}
      {!!propertyCd && (
        <p className="text-xs">
          {scaling.property} CRIT DMG: <span className="text-desc">{toPercentage(propertyCd)}</span>
        </p>
      )}
      {isSplit && showSplit && (
        <HitSplit
          split={scaling.hitSplit}
          dmgSplit={splitCrit}
          cdSplit={scaling.cdSplit}
          bonusSplit={scaling.bonusSplit}
        />
      )}
    </div>
  )

  const AvgBody = (
    <div className="space-y-1">
      <p dangerouslySetInnerHTML={{ __html: avgString }} />
      {!!scaling.cr && (
        <p className="text-xs">
          Component CRIT Rate: <span className="text-desc">{toPercentage(scaling.cr)}</span>
        </p>
      )}
      {!!talentCr && (
        <p className="text-xs">
          {scaling.type} CRIT Rate: <span className="text-desc">{toPercentage(talentCr)}</span>
        </p>
      )}
      {!!propertyCr && (
        <p className="text-xs">
          {scaling.property} CRIT Rate: <span className="text-desc">{toPercentage(propertyCr)}</span>
        </p>
      )}
      {isSplit && showSplit && (
        <HitSplit split={scaling.hitSplit} dmgSplit={splitAvg} bonusSplit={scaling.bonusSplit} />
      )}
    </div>
  )

  return {
    string: { formulaString, critString, avgString },
    component: {
      DmgBody: breakDoT ? <div dangerouslySetInnerHTML={{ __html: debuffString }} /> : DmgBody,
      CritBody,
      AvgBody,
    },
    number: { dmg: breakDoT ? finalDebuff : dmg, totalCrit, totalAvg },
  }
}

export type StringConstructor = ReturnType<typeof damageStringConstruct>
