import { toTotals } from '@src/core/engine/rowDamage'
import { useStore } from '@src/data/providers/app_store_provider'
import { TalentType } from '@src/domain/constant'
import { CheckboxInput } from '@src/presentation/components/inputs/checkbox'
import { Tooltip } from '@src/presentation/components/tooltip'
import classNames from 'classnames'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import React, { useEffect, useState } from 'react'

export interface CalcCell {
  value: number
  title: React.ReactNode
  body: React.ReactNode
}
import { CALC_GRID, ROW_SHADE } from './grid'

interface CalcRowProps {
  type: TalentType
  name: string
  /** What the row is counted under in the ability's total */
  totalKey: string
  /** The row's source: a new one puts the tick back to `defaultSum` */
  source: object
  defaultSum: boolean
  property: string
  element: string
  elementColor: string
  figures: { dmg: number; totalCrit: number; totalAvg: number }
  noCrit: boolean
  /** Non-CRIT, CRIT and average */
  cells: CalcCell[]
  averageColor?: string
  /** Sits beside the name, on the same line */
  marker?: React.ReactNode
  hidden?: boolean
}

/** One damage row of the calculator. It adds itself to the ability's totals while ticked. */
export const CalcRow = observer(
  ({
    type,
    name,
    totalKey,
    source,
    defaultSum,
    property,
    element,
    elementColor,
    figures: { dmg, totalCrit, totalAvg },
    noCrit,
    cells,
    averageColor,
    marker,
    hidden,
  }: CalcRowProps) => {
    const { calculatorStore } = useStore()
    const [sum, setSum] = useState(defaultSum)

    useEffect(() => {
      const arr = toTotals({ dmg, totalCrit, totalAvg }, noCrit)
      _.forEach(arr, (item, i) => {
        item && calculatorStore.setTotal(type, i, totalKey, sum ? item : 0)
      })
      return () => {
        _.forEach(arr, (item, i) => {
          item && calculatorStore.setTotal(type, i, totalKey, undefined)
        })
      }
    }, [dmg, totalCrit, totalAvg, noCrit, source, sum, totalKey])

    useEffect(() => {
      setSum(defaultSum)
    }, [source])

    if (hidden) return null

    const figure = (cell: CalcCell, className: string) => (
      <Tooltip title={cell.title} body={cell.body} style="w-[400px]">
        <p className={classNames('text-right tabular-nums', className)}>{_.floor(cell.value).toLocaleString()}</p>
      </Tooltip>
    )

    return (
      <div className={classNames(CALC_GRID, ROW_SHADE, 'items-center')}>
        <div className="flex items-center gap-1 min-w-0">
          <p className="text-xs truncate" title={name}>
            {name}
          </p>
          {marker}
        </div>
        <p className="text-[13px] text-center whitespace-nowrap">{property}</p>
        <p className={classNames('text-[13px] text-center', elementColor)}>{element}</p>
        {figure(cells[0], 'text-gray')}
        {figure(cells[1], 'text-gray')}
        {figure(cells[2], classNames('font-bold', averageColor || 'text-red'))}
        <CheckboxInput checked={sum} onClick={setSum} />
      </div>
    )
  },
)
