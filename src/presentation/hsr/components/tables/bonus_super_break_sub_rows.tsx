import { atBattleStart } from '@src/core/engine/battleStart'
import { bonusSuperBreakStringConstruct } from '@src/core/utils/constructor/bonusSuperBreakStringConstruct'
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { useStore } from '@src/data/providers/app_store_provider'
import { ISuperBreakScaling } from '@src/domain/conditional'
import { Element, TalentProperty, TalentType } from '@src/domain/constant'
import { observer } from 'mobx-react-lite'
import { CalcRow } from './calc_row'
import { ElementColor } from './colors'
import { superBreakLabel } from './labels'
import { superBreakCells } from './super_break_cells'

interface BonusSuperBreakSubRowsProps {
  scaling: ISuperBreakScaling
  statsOverride?: StatsObject
  type: TalentType
  totalKey: string
}

export const BonusSuperBreakSubRows = observer(
  ({ scaling, statsOverride, type, totalKey }: BonusSuperBreakSubRowsProps) => {
    const { calculatorStore, teamStore } = useStore()
    const index = calculatorStore.selected
    const { stats } = atBattleStart(type, statsOverride || calculatorStore.computedStats[index], scaling.property)
    const element = scaling.property === TalentProperty.TRUE ? Element.NONE : scaling.element

    const result = bonusSuperBreakStringConstruct(
      calculatorStore,
      scaling,
      stats,
      teamStore.characters[index]?.level,
      type,
    )
    const isContra = !!stats.CONTRA_BREAK_STATE

    return (
      <CalcRow
        type={type}
        name={scaling.name}
        totalKey={totalKey}
        source={scaling}
        defaultSum
        property={superBreakLabel(element, isContra)}
        element={element}
        elementColor={ElementColor[element]}
        figures={result}
        noCrit={!isContra}
        cells={superBreakCells(scaling.name, result, isContra)}
      />
    )
  },
)
