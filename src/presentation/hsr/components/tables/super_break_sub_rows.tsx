import { atBattleStart } from '@src/core/engine/battleStart'
import { superBreakStringConstruct } from '@src/core/utils/constructor/superBreakStringConstruct'
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { useStore } from '@src/data/providers/app_store_provider'
import { IScaling } from '@src/domain/conditional'
import { Element, TalentProperty, TalentType } from '@src/domain/constant'
import { observer } from 'mobx-react-lite'
import { CalcRow } from './calc_row'
import { ElementColor } from './colors'
import { superBreakLabel } from './labels'
import { superBreakCells } from './super_break_cells'

interface SuperBreakSubRowsProps {
  scaling: IScaling
  statsOverride?: StatsObject
  type: TalentType
  totalKey: string
}

export const SuperBreakSubRows = observer(({ scaling, statsOverride, type, totalKey }: SuperBreakSubRowsProps) => {
  const { calculatorStore, teamStore } = useStore()
  const index = scaling.overrideIndex ?? calculatorStore.selected
  const { stats } = atBattleStart(type, statsOverride || calculatorStore.computedStats[index], scaling.property)
  const element = scaling.property === TalentProperty.TRUE ? Element.NONE : scaling.element

  const result = superBreakStringConstruct(
    calculatorStore,
    calculatorStore.globalMod,
    scaling,
    stats,
    teamStore.characters[index]?.level,
  )
  const isContra = !!stats?.CONTRA_BREAK_STATE

  return (
    <CalcRow
      type={type}
      name={scaling.name}
      totalKey={totalKey}
      source={scaling}
      defaultSum={scaling.sum}
      property={superBreakLabel(element, isContra)}
      element={element}
      elementColor={ElementColor[element]}
      figures={result}
      noCrit={!isContra}
      cells={superBreakCells(scaling.name, result, isContra, scaling.hitSplit)}
      hidden={!result.dmg}
    />
  )
})
