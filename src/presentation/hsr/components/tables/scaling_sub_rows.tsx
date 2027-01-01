import { atBattleStart } from '@src/core/engine/battleStart'
import { IScaling } from '@src/domain/conditional'
import { Element, TalentProperty, TalentType } from '@src/domain/constant'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { Tooltip } from '@src/presentation/components/tooltip'
import { toPercentage } from '@src/core/utils/data_format'
import { breakEfficiencyMult } from '@src/core/engine/damageFormula'
import { StatsObject, StatsObjectKeys } from '@src/data/lib/stats/baseConstant'
import { useStore } from '@src/data/providers/app_store_provider'
import { contraOverride, hasNoCrit } from '@src/core/engine/rowDamage'
import { damageStringConstruct } from '@src/core/utils/constructor/damageStringConstruct'
import { chanceColor, chanceStringConstruct } from '@src/core/utils/constructor/chanceStringConstruct'
import { findCharacter } from '@src/core/utils/finder'
import { CalcRow } from './calc_row'
import { ElementColor, propertyColor } from './colors'
import { contraLabel } from './labels'

interface ScalingSubRowsProps {
  scaling: IScaling
  statsOverride?: StatsObject
  type: TalentType
  totalKey: string
}

export const ScalingSubRows = observer(({ scaling, statsOverride, type, totalKey }: ScalingSubRowsProps) => {
  const { calculatorStore, teamStore } = useStore()
  const index = scaling.overrideIndex ?? calculatorStore.selected
  const { stats } = atBattleStart(type, statsOverride || calculatorStore.computedStats[index], scaling)
  const element = scaling.property === TalentProperty.TRUE ? Element.NONE : scaling.element

  const {
    component: { DmgBody, AvgBody, CritBody },
    number: { dmg, totalCrit, totalAvg },
  } = damageStringConstruct(
    calculatorStore,
    calculatorStore.globalMod,
    scaling,
    stats,
    teamStore.characters[index]?.level,
    true,
  )

  const isContra = scaling.contra || contraOverride(stats, scaling.property)

  const { prob, ProbComponent } = chanceStringConstruct(
    calculatorStore,
    stats,
    scaling.chance?.base,
    scaling.chance?.fixed,
    scaling.debuffElement || scaling.element,
    scaling.ehrBonus,
  )
  const noCrit = hasNoCrit(scaling, stats)
  const toughness =
    scaling.break * breakEfficiencyMult(stats) +
    _.min([
      _.max([calculatorStore.toughness * scaling.pBreak?.percantage || 0, scaling.pBreak?.min || 0]),
      scaling.pBreak?.max || 0,
    ])

  const property = isContra ? contraLabel(scaling.property) : scaling.property

  // the figures assume the effect lands, so a row that can miss says how likely it is in each of its hover boxes
  const withChance = (body: React.ReactNode) =>
    scaling.chance ? (
      <>
        {body}
        <div className="pt-1 mt-1 border-t border-primary-lighter">
          <p className="font-bold text-white">Real Effect Hit Chance</p>
          <ProbComponent />
        </div>
      </>
    ) : (
      body
    )

  const dmgCell = {
    value: dmg,
    title: (
      <div className="flex items-center justify-between gap-3">
        <p>{scaling.name}</p>
        <div className="flex flex-col items-end shrink-0">
          <p className="text-xs font-normal text-gray">
            {property} • <span className="text-desc">{_.compact([scaling.type, scaling.alsoType]).join(' / ')}</span>
          </p>
          {!!toughness && element !== Element.NONE && (
            <p className="text-xs font-normal text-gray">
              Toughness Damage: <span className="text-desc">{_.round(toughness, 1).toLocaleString()}</span>
            </p>
          )}
          {_.isNumber(scaling.overrideIndex) && (
            <p className="text-xs font-normal text-gray">
              Source:{' '}
              <span className="text-desc">
                {findCharacter(teamStore.characters[scaling.overrideIndex]?.cId)?.name}
              </span>
            </p>
          )}
        </div>
      </div>
    ),
    body: withChance(DmgBody),
  }
  // without CRIT, all three columns are the same hit
  const cells = noCrit
    ? [dmgCell, dmgCell, dmgCell]
    : [
        dmgCell,
        { value: totalCrit, title: 'CRIT: ' + scaling.name, body: withChance(CritBody) },
        { value: totalAvg, title: 'Average: ' + scaling.name, body: withChance(AvgBody) },
      ]

  return (
    <CalcRow
      type={type}
      name={scaling.name}
      totalKey={totalKey}
      source={scaling}
      defaultSum={scaling.sum}
      property={property}
      element={element}
      elementColor={ElementColor[element]}
      figures={{ dmg, totalCrit, totalAvg }}
      noCrit={noCrit}
      cells={cells}
      averageColor={propertyColor[scaling.property]}
      marker={
        scaling.chance && (
          <Tooltip
            title="Real Effect Hit Chance"
            containerStyle="shrink-0"
            body={<ProbComponent />}
            style={scaling.chance.fixed ? 'w-[200px]' : 'w-[400px]'}
          >
            <span
              data-chance
              className={`block px-1 py-0.5 rounded border border-current text-[10px] leading-none ${chanceColor(prob)}`}
            >
              {toPercentage(prob, 1)}
            </span>
          </Tooltip>
        )
      }
    />
  )
})
