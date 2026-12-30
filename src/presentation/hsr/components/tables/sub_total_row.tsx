import { TalentType } from '@src/domain/constant'
import classNames from 'classnames'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { useStore } from '@src/data/providers/app_store_provider'
import { CALC_GRID } from './grid'

interface CompareTotalRowsProps {
  type: TalentType
}

export const SubTotalRow = observer(({ type }: CompareTotalRowsProps) => {
  const { calculatorStore } = useStore()

  return (
    <div className={classNames(CALC_GRID, 'items-center')}>
      <div className="col-span-2 border-t-2 border-dashed border-primary-border" />
      <p className="text-center">Total</p>
      <p className="text-right tabular-nums text-gray">
        {calculatorStore.getTotal(type, 0) ? _.floor(calculatorStore.getTotal(type, 0)).toLocaleString() : '-'}
      </p>
      <p className="text-right tabular-nums text-gray">
        {calculatorStore.getTotal(type, 1) ? _.floor(calculatorStore.getTotal(type, 1)).toLocaleString() : '-'}
      </p>
      <p className="font-bold text-right tabular-nums text-red">
        {calculatorStore.getTotal(type, 2) ? _.floor(calculatorStore.getTotal(type, 2)).toLocaleString() : '-'}
      </p>
    </div>
  )
})
