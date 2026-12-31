import { atBattleStart } from '@src/core/engine/battleStart'
import { superBreakStringConstruct } from '@src/core/utils/constructor/superBreakStringConstruct'
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { useStore } from '@src/data/providers/app_store_provider'
import { IScaling } from '@src/domain/conditional'
import { DebuffTypes, TalentType } from '@src/domain/constant'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { CompareRow } from './compare_row'
import { compareSuperBreakCells } from './compare_super_break_cells'
import { superBreakLabel } from './labels'

interface CompareSuperBreakSubRowsProps {
  scaling: IScaling[]
  stats: StatsObject[]
  allStats: StatsObject[][]
  level: { level: number[]; selected: number }[]
  setupNames: string[]
  debuffs: { type: DebuffTypes; count: number }[][]
  name: string
  totalKey: string
  type: TalentType
  element: string
}

export const CompareSuperBreakSubRows = observer(
  ({
    scaling,
    stats,
    allStats,
    level,
    name,
    totalKey,
    element,
    type,
    setupNames,
    debuffs,
  }: CompareSuperBreakSubRowsProps) => {
    const { setupStore } = useStore()

    // each row is worked out with these, battle-start ones for a Technique
    const at = _.map(Array(4), (_v, index) =>
      atBattleStart(
        type,
        scaling[index]?.overrideIndex >= 0 ? allStats[index]?.[scaling[index]?.overrideIndex] : stats[index],
        scaling[index],
        debuffs[index],
      ),
    )
    const rows = _.map(
      Array(4),
      (_v, index) =>
        // a setup without this row has nothing to build, so it shows a dash
        scaling[index] &&
        superBreakStringConstruct(
          setupStore,
          setupStore.globalMod[index],
          scaling[index],
          at[index].stats,
          level[index].level[scaling[index]?.overrideIndex ?? level[index].selected],
          at[index].debuffs,
        ),
    )
    const cells = compareSuperBreakCells(
      rows,
      _.map(at, (item) => !!item.stats?.CONTRA_BREAK_STATE),
      setupStore.mode,
    )
    const isContra = _.some(stats, (item) => atBattleStart(type, item, _.find(scaling)).stats?.CONTRA_BREAK_STATE)

    return (
      <CompareRow
        type={type}
        name={name}
        totalKeys={_.map(Array(4), (_v, i) => (scaling[i] ? totalKey : undefined))}
        source={scaling[0]}
        defaultSum={_.some(scaling, (item) => item?.sum)}
        property={superBreakLabel(element, isContra)}
        element={element}
        setupNames={setupNames}
        cells={cells}
        hidden={!_.sum(_.map(cells, (cell) => cell?.value || 0))}
      />
    )
  },
)
