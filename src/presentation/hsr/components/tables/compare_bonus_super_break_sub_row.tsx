import { atBattleStart } from '@src/core/engine/battleStart'
import { bonusSuperBreakStringConstruct } from '@src/core/utils/constructor/bonusSuperBreakStringConstruct'
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { useStore } from '@src/data/providers/app_store_provider'
import { ISuperBreakScaling } from '@src/domain/conditional'
import { DebuffTypes, TalentType } from '@src/domain/constant'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { CompareRow } from './compare_row'
import { compareSuperBreakCells } from './compare_super_break_cells'
import { superBreakLabel } from './labels'

interface CompareBonusSuperBreakSubRowsProps {
  scaling: ISuperBreakScaling[]
  stats: StatsObject[]
  level: { level: number[]; selected: number }[]
  setupNames: string[]
  debuffs: { type: DebuffTypes; count: number }[][]
  name: string
  type: TalentType
  element: string
}

export const CompareBonusSuperBreakSubRows = observer(
  ({ scaling, stats, level, name, element, type, setupNames, debuffs }: CompareBonusSuperBreakSubRowsProps) => {
    const { setupStore } = useStore()

    const at = _.map(Array(4), (_v, index) =>
      atBattleStart(type, stats[index], scaling[index]?.property, debuffs[index]),
    )
    const rows = _.map(
      Array(4),
      (_v, index) =>
        // a setup without this row has nothing to build, so it shows a dash
        scaling[index] &&
        bonusSuperBreakStringConstruct(
          setupStore,
          scaling[index],
          at[index].stats,
          level[index].level[level[index].selected],
          type,
          at[index].debuffs,
        ),
    )
    const isContra = _.some(stats, (item) => atBattleStart(type, item).stats?.CONTRA_BREAK_STATE)

    return (
      <CompareRow
        type={type}
        name={name}
        totalKeys={_.map(Array(4), (_v, i) => (scaling[i] ? `${name}_SB` : undefined))}
        source={scaling[0]}
        defaultSum
        property={superBreakLabel(element, isContra)}
        element={element}
        setupNames={setupNames}
        cells={compareSuperBreakCells(
          rows,
          _.map(at, (item) => !!item.stats?.CONTRA_BREAK_STATE),
          setupStore.mode,
        )}
      />
    )
  },
)
