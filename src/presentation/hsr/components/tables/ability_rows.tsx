import { atBattleStart } from '@src/core/engine/battleStart'
import { abilityRows } from '@src/core/engine/rowDamage'
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { TalentType } from '@src/domain/constant'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { BonusSuperBreakSubRows } from './bonus_super_break_sub_rows'
import { ScalingSubRows } from './scaling_sub_rows'
import { SuperBreakSubRows } from './super_break_sub_rows'

/** One ability's damage rows on the calculator, Super Break below the hits. */
export const AbilityRows = observer(({ stats, type }: { stats: StatsObject; type: TalentType }) => {
  const [hits, breaks] = _.partition(abilityRows(stats, type), (row) => row.kind === 'hit')
  return (
    <>
      {_.map(
        hits,
        (row) => row.kind === 'hit' && <ScalingSubRows key={row.scaling.name} scaling={row.scaling} type={type} />,
      )}
      {atBattleStart(type, stats).stats?.SUPER_BREAK && (
        <div className="pt-2 space-y-0.5">
          {_.map(breaks, (row) =>
            row.kind === 'bonusSuperBreak' ? (
              <BonusSuperBreakSubRows key={row.scaling.name} scaling={row.scaling} type={type} />
            ) : (
              <SuperBreakSubRows key={row.scaling.name} scaling={row.scaling} type={type} />
            ),
          )}
        </div>
      )}
    </>
  )
})
