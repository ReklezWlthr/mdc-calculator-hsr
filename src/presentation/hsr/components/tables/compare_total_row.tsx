import { TalentType } from '@src/domain/constant'
import classNames from 'classnames'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { toPercentage } from '@src/core/utils/data_format'
import { useStore } from '@src/data/providers/app_store_provider'
import { COMPARE_GRID } from './grid'

interface CompareTotalRowsProps {
  type: TalentType
}

export const CompareTotalRows = observer(({ type }: CompareTotalRowsProps) => {
  const { setupStore } = useStore()

  const mode = setupStore.mode

  const renderSubDmgBlock = (i: number) => {
    const target = setupStore.getTotal(type, i)
    const main = setupStore.getTotal(type, 0)
    const compare = target - main
    const p = (target - main) / main
    const percent = main ? (compare >= 0 ? '+' : '') + toPercentage(p) : 'NEW'
    const abs = (compare >= 0 ? '+' : '') + _.floor(target - main).toLocaleString()
    const diff = _.includes(['percent', 'abs'], mode)
    return target ? (
      <p
        className={classNames(
          'text-xs text-right tabular-nums whitespace-nowrap',
          diff
            ? {
                'text-lime-300': compare > 0 && main,
                'text-desc': compare > 0 && !main,
                'text-red': compare < 0,
                'text-blue': compare === 0,
              }
            : 'text-gray'
        )}
      >
        {mode === 'percent' ? percent : mode === 'abs' ? abs : _.floor(target).toLocaleString()}
        {compare > 0 && !diff && <i className="ml-0.5 text-[10px] fa-solid fa-caret-up text-lime-400" />}
        {compare < 0 && !diff && <i className="ml-0.5 text-[10px] fa-solid fa-caret-down text-red" />}
        {compare === 0 && !diff && <i className="ml-0.5 text-[10px] fa-solid fa-minus text-blue" />}
      </p>
    ) : (
      <p className="text-right text-gray">-</p>
    )
  }

  return (
    <div className={classNames(COMPARE_GRID, 'items-center')}>
      <div className="col-span-2 border-t-2 border-dashed border-primary-border" />
      <p className="text-center">Total</p>
      <p className="text-xs text-right tabular-nums text-gray">
        {setupStore.getTotal(type, 0) ? _.floor(setupStore.getTotal(type, 0)).toLocaleString() : '-'}
      </p>
      {renderSubDmgBlock(1)}
      {renderSubDmgBlock(2)}
      {renderSubDmgBlock(3)}
      <div />
    </div>
  )
})
