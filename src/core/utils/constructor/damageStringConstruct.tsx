import _ from 'lodash'
import { StatsObject, StatsObjectKeys } from '@src/data/lib/stats/baseConstant'
import { IScaling } from '@src/domain/conditional'
import { DebuffTypes, ElementColor, GlobalModifiers, propertyColor, StatAbbr, Stats } from '@src/domain/constant'
import { CalculatorStore } from '@src/data/stores/calculator_store'
import { SetupStore } from '@src/data/stores/setup_store'
import { computeStandardDamage } from '@src/core/engine/damageFormula'
import { standardFigures } from '@src/core/engine/rowDamage'
import { toPercentage } from '../data_format'
import { contraBreakLevel } from '@src/domain/scaling'
import { breakDamageStringConstruct } from './breakDamageStringConstruct'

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
  if (!scaling || !stats || !level) {
    return {
      string: { formulaString: '', critString: '', avgString: '' },
      component: { DmgBody: null, CritBody: null, AvgBody: null },
      number: { dmg: 0, totalCrit: 0, totalAvg: 0 },
    }
  }

  const d = computeStandardDamage(calculatorStore, globalMod, scaling, stats, level, debuffs)
  // a True DMG copy shows the formula of the hit it copies
  const hit = scaling.trueOf?.hit || scaling
  const typeLabel = _.compact([hit.type, hit.alsoType]).join(' / ')

  const {
    string: { debuffString },
    number: { finalDebuff },
  } = breakDamageStringConstruct(
    calculatorStore,
    globalMod,
    d.stats,
    level,
    // a Break DoT row shows the debuff's damage, so a True DMG copy takes its share here
    d.globalMultiplier * (d.trueShare ?? 1),
    debuffs,
  )

  // String Construct
  const scalingArray = _.map(
    d.capped ? [hit.cap] : hit.value,
    (item) =>
      `(<b>${_.floor(
        item.override || (item.multiplier === Stats.ATK ? d.globalAtk : d.statForScale[item.multiplier]),
      ).toLocaleString()}</b> <i class="text-[10px]">${
        ('label' in item && item.label) || (item.multiplier === Stats.EHP ? 'Enemy HP' : StatAbbr[item.multiplier])
      }</i><span class="mx-0.5"> \u{00d7} </span><b>${toPercentage(item.scaling, 2, true)}</b>${
        item.hits ? ` \u{00d7} </span><b class="text-desc">${item.hits}</b>` : ''
      })`,
  )
  const baseScaling = _.join(scalingArray, ' + ')
  const baseBreakScaling = `(${
    d.contraBreak
      ? `<b class="text-violet-400">${_.round(contraBreakLevel(level)).toLocaleString()}</b> <i class="text-[10px]">BASE</i>`
      : `<b class="${ElementColor[hit.element]}">${d.breakElementMult}</b> <i class="text-[10px]">ELEMENT</i> \u{00d7} <b>${_.round(
          d.breakLevel,
        ).toLocaleString()}</b> <i class="text-[10px]">BASE</i>`
  } \u{00d7} <b>${_.round(d.toughnessMult, 3)}</b> <i class="text-[10px]">TOUGHNESS</i>)`
  const shouldWrap = (!!d.totalFlat || hit.value.length > 1) && !!_.size(hit.value)
  const baseWithFlat = d.totalFlat
    ? baseScaling
      ? _.join([baseScaling, _.round(d.totalFlat).toLocaleString()], ' + ')
      : _.round(d.totalFlat).toLocaleString()
    : baseScaling

  const propColor = propertyColor[scaling.property] || 'text-red'
  const elemColor = ElementColor[hit.element]

  const formulaString = `<b class="${propColor}">${_.floor(d.dmg).toLocaleString()}</b> = ${
    d.breakScale ? baseBreakScaling : shouldWrap ? `(${baseWithFlat})` : baseWithFlat
  }${
    d.breakScale && d.stats.getValue(Stats.BE) + (hit.breakEffect || 0) > 0
      ? ` \u{00d7} (1 + <b>${toPercentage(d.stats.getValue(Stats.BE) + (hit.breakEffect || 0))}</b> <i class="text-[10px]">BREAK</i>)`
      : d.elation && d.isElation
        ? ` \u{00d7} (1 + <b class="${elemColor}">${toPercentage(d.elation)}</b> <i class="text-[10px]">ELATION</i>)`
        : d.globalBonus > 0 && !d.isPure
          ? ` \u{00d7} (1 + <b class="${elemColor}">${toPercentage(
              d.breakScale ? d.stats.getValue(Stats.BE) : d.globalBonus,
            )}</b> <i class="text-[10px]">BONUS</i>)`
          : ''
  }${
    d.breakDmg
      ? ` \u{00d7} (1 + <b class="${elemColor}">${toPercentage(d.breakDmg, 2)}</b> <i class="text-[10px]">BONUS</i>)`
      : ''
  }${
    d.contraBoost
      ? ` \u{00d7} (1 + <b class="text-violet-400">${toPercentage(
          d.contraBoost,
          2,
        )}</b> <i class="text-[10px]">C-TIME BOOST</i>)`
      : ''
  }${
    d.baseContra
      ? ` \u{00d7} (1 + <b class="text-violet-400">${toPercentage(d.baseContra, 2)}</b> <i class="text-[10px]">CONTRA BASE</i>)`
      : ''
  }${
    d.finalAmp
      ? ` \u{00d7} (1 + <b class="text-desc">${toPercentage(d.finalAmp, 2)}</b> <i class="text-[10px]">FINAL AMP</i>)`
      : ''
  }${d.globalMultiplier !== 1 ? ` \u{00d7} <b class="text-indigo-300">${toPercentage(d.globalMultiplier, 2)}</b>` : ''}${
    d.breakScale &&
    d.stats.getValue(StatsObjectKeys.BREAK_MULT) + d.stats.getValue(StatsObjectKeys.CONTRA_BREAK_MULT) > 0
      ? ` \u{00d7} <b class="text-amber-400">${toPercentage(
          1 + d.stats.getValue(StatsObjectKeys.BREAK_MULT) + d.stats.getValue(StatsObjectKeys.CONTRA_BREAK_MULT),
          2,
        )}</b>`
      : ''
  }${
    d.punchline && d.isElation
      ? ` \u{00d7} (1 + <b class="text-orange-400">${toPercentage(d.punchlineMultiplier, 2)}</b> <i class="text-[10px]">${
          hit.punchline ? 'BANGER' : 'PUNCHLINE'
        }</i>)`
      : ''
  }${
    d.stats.getValue(StatsObjectKeys.ELATION_MERRYMAKE) + (hit.merrymake || 0) && d.isElation
      ? ` \u{00d7} (1 + <b class="text-desc">${toPercentage(
          d.stats.getValue(StatsObjectKeys.ELATION_MERRYMAKE) + (hit.merrymake || 0),
          2,
        )}</b> <i class="text-[10px]">MERRYMAKE</i>)`
      : ''
  }${
    d.isDamage
      ? ` \u{00d7} <b class="text-orange-300">${toPercentage(
          d.defMult,
          2,
        )}</b> <i class="text-[10px]">DEF</i> \u{00d7} <b class="text-teal-200">${toPercentage(
          d.resMult,
          2,
        )}</b> <i class="text-[10px]">RES</i> \u{00d7} <b class="text-rose-300">${toPercentage(
          d.vulMult,
          2,
        )}</b> <i class="text-[10px]">VUL</i> \u{00d7} <b class="text-violet-300">${toPercentage(
          d.brokenMult,
        )}</b> <i class="text-[10px]">BROKEN</i>${
          d.dmgReduction > 0
            ? ` \u{00d7} (1 - <b class="text-violet-300">${toPercentage(d.dmgReduction)}</b> <i class="text-[10px]">DMG Reduction</i>)`
            : ''
        }`
      : ''
  }${
    d.trueShare
      ? ` \u{00d7} <b class="true">${toPercentage(d.trueShare, 2)}</b> <i class="text-[10px]">TRUE DMG</i>`
      : ''
  }`

  const critString = `<b class="${propColor}">${_.floor(
    d.totalCrit,
  ).toLocaleString()}</b> = <b>${_.floor(d.dmg).toLocaleString()}</b> \u{00d7} (1 + <b>${toPercentage(
    d.globalCd,
  )}</b> <i class="text-[10px]">CDMG</i> )`

  const avgString = `<b class="${propColor}">${_.floor(
    d.totalAvg,
  ).toLocaleString()}</b> = <b>${_.floor(d.dmg).toLocaleString()}</b> \u{00d7} (1 + <b>${toPercentage(
    d.globalCd,
  )}</b> <i class="text-[10px]">CDMG</i> \u{00d7} </span><b>${toPercentage(d.totalCr)}</b> <i class="text-[10px]">CR</i> )`

  const DmgBody = (
    <div className="space-y-1">
      <p dangerouslySetInnerHTML={{ __html: formulaString }} />
      {!!hit.bonus && (
        <p className="text-xs">
          Exclusive Bonus: <span className="text-desc">{toPercentage(hit.bonus)}</span>
        </p>
      )}
      {!!hit.breakEffect && (
        <p className="text-xs">
          Exclusive Break Effect: <span className="text-desc">{toPercentage(hit.breakEffect)}</span>
        </p>
      )}
      {!!d.stats.getValue(`${d.element} DMG%`) && !d.isElation && (
        <p className="text-xs">
          {d.element} DMG Bonus:{' '}
          <span className="text-desc">{toPercentage(d.stats.getValue(`${d.element} DMG%`))}</span>
        </p>
      )}
      {!!d.talentDmg && (
        <p className="text-xs">
          {hit.property} Bonus: <span className="text-desc">{toPercentage(d.talentDmg)}</span>
        </p>
      )}
      {!!d.typeDmg && (
        <p className="text-xs">
          {typeLabel} Bonus: <span className="text-desc">{toPercentage(d.typeDmg)}</span>
        </p>
      )}
      {!!d.assistDmg && (
        <p className="text-xs">
          Assist Skill Bonus: <span className="text-desc">{toPercentage(d.assistDmg)}</span>
        </p>
      )}
      {!!hit.atkBonus && (
        <p className="text-xs">
          ATK Bonus: <span className="text-desc">{toPercentage(hit.atkBonus)}</span>
        </p>
      )}
      {!!hit.merrymake && (
        <p className="text-xs">
          Exclusive Merrymake: <span className="text-desc">{toPercentage(hit.merrymake)}</span>
        </p>
      )}
      {d.isSplit && showSplit && (
        <HitSplit split={hit.hitSplit} dmgSplit={d.dmgSplit} bonusSplit={hit.bonusSplit} atkSplit={hit.atkSplit} />
      )}
    </div>
  )

  const CritBody = (
    <div className="space-y-1">
      <p dangerouslySetInnerHTML={{ __html: critString }} />
      {!!hit.cd && (
        <p className="text-xs">
          Component CRIT DMG: <span className="text-desc">{toPercentage(hit.cd)}</span>
        </p>
      )}
      {!!d.elementCd && (
        <p className="text-xs">
          {d.element} CRIT DMG: <span className="text-desc">{toPercentage(d.elementCd)}</span>
        </p>
      )}
      {!!d.talentCd && (
        <p className="text-xs">
          {typeLabel} CRIT DMG: <span className="text-desc">{toPercentage(d.talentCd)}</span>
        </p>
      )}
      {!!d.propertyCd && (
        <p className="text-xs">
          {hit.property} CRIT DMG: <span className="text-desc">{toPercentage(d.propertyCd)}</span>
        </p>
      )}
      {d.isSplit && showSplit && (
        <HitSplit split={hit.hitSplit} dmgSplit={d.splitCrit} cdSplit={hit.cdSplit} bonusSplit={hit.bonusSplit} />
      )}
    </div>
  )

  const AvgBody = (
    <div className="space-y-1">
      <p dangerouslySetInnerHTML={{ __html: avgString }} />
      {!!hit.cr && (
        <p className="text-xs">
          Component CRIT Rate: <span className="text-desc">{toPercentage(hit.cr)}</span>
        </p>
      )}
      {!!d.talentCr && (
        <p className="text-xs">
          {typeLabel} CRIT Rate: <span className="text-desc">{toPercentage(d.talentCr)}</span>
        </p>
      )}
      {!!d.propertyCr && (
        <p className="text-xs">
          {hit.property} CRIT Rate: <span className="text-desc">{toPercentage(d.propertyCr)}</span>
        </p>
      )}
      {d.isSplit && showSplit && <HitSplit split={hit.hitSplit} dmgSplit={d.splitAvg} bonusSplit={hit.bonusSplit} />}
    </div>
  )

  return {
    string: { formulaString, critString, avgString },
    component: {
      DmgBody: d.breakDoT ? <div dangerouslySetInnerHTML={{ __html: debuffString }} /> : DmgBody,
      CritBody,
      AvgBody,
    },
    number: standardFigures(d, finalDebuff),
  }
}

export type StringConstructor = ReturnType<typeof damageStringConstruct>
