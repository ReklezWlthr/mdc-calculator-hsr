import { toPercentage } from '@src/core/utils/data_format'
import { useStore } from '@src/data/providers/app_store_provider'
import { Element, TalentType } from '@src/domain/constant'
import { CheckboxInput } from '@src/presentation/components/inputs/checkbox'
import { Tooltip } from '@src/presentation/components/tooltip'
import classNames from 'classnames'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import React, { useEffect, useState } from 'react'
import { ElementColor } from './colors'

export interface CompareCell {
  value: number
  body: React.ReactNode
  toughness?: number
}
import { COMPARE_GRID, ROW_SHADE } from './grid'

interface CompareRowProps {
  type: TalentType
  name: string
  /** What the row is counted under in each setup's total, for the setups that have it */
  totalKeys: (string | undefined)[]
  /** The row's source: a new one puts the tick back to `defaultSum` */
  source: object
  defaultSum: boolean
  property: string
  element: string
  setupNames: string[]
  /** Main then the three sub setups; a setup without this row has none */
  cells: (CompareCell | undefined)[]
  hidden?: boolean
}

const Toughness = ({ value, element }: { value: number; element: string }) =>
  !!value && element !== Element.NONE ? (
    <p className="text-xs font-normal">
      Toughness Damage: <span className="text-desc">{_.round(value, 1).toLocaleString()}</span>
    </p>
  ) : null

const Heading = ({ setup, name }: { setup: string; name: string }) => (
  <div className="w-1/2">
    <p className="w-full text-xs font-normal truncate text-gray">{setup}</p>
    <p>{name}</p>
  </div>
)

const SubCell = observer(
  ({
    cell,
    main,
    setup,
    name,
    element,
  }: {
    cell?: CompareCell
    main?: CompareCell
    setup: string
    name: string
    element: string
  }) => {
    const { setupStore } = useStore()
    const mode = setupStore.mode
    if (!cell) return <p className="text-right text-gray">-</p>

    const base = main?.value || 0
    const compare = cell.value - base
    const percent = base ? (compare >= 0 ? '+' : '') + toPercentage(compare / base) : 'NEW'
    const abs = (compare >= 0 ? '+' : '') + _.floor(compare).toLocaleString()
    const diff = _.includes(['percent', 'abs'], mode)

    return (
      <Tooltip
        title={
          <div className="flex items-center justify-between gap-2">
            <Heading setup={setup} name={name} />
            <div className="flex flex-col items-end gap-y-1 shrink-0">
              <Toughness value={cell.toughness} element={element} />
              {main ? (
                <div className="flex items-center gap-1 whitespace-nowrap">
                  <p
                    className={classNames('text-xs', {
                      'text-lime-300': compare > 0,
                      'text-red': compare < 0,
                      'text-blue': compare === 0,
                    })}
                  >
                    {compare >= 0 && '+'}
                    {toPercentage(compare / base)}
                  </p>
                  <p className="text-xs font-normal">from Main</p>
                </div>
              ) : (
                <p className="text-xs text-desc">NEW</p>
              )}
            </div>
          </div>
        }
        body={cell.body}
        style="w-[450px]"
      >
        <p
          className={classNames(
            'text-xs text-right tabular-nums whitespace-nowrap',
            diff
              ? {
                  'text-lime-300': compare > 0 && base,
                  'text-desc': compare > 0 && !base,
                  'text-red': compare < 0,
                  'text-blue': compare === 0,
                }
              : '',
          )}
        >
          {mode === 'percent' ? percent : mode === 'abs' ? abs : _.floor(cell.value).toLocaleString()}
          {compare > 0 && !diff && <i className="ml-0.5 text-[10px] fa-solid fa-caret-up text-lime-400" />}
          {compare < 0 && !diff && <i className="ml-0.5 text-[10px] fa-solid fa-caret-down text-red" />}
          {compare === 0 && !diff && <i className="ml-0.5 text-[10px] fa-solid fa-minus text-blue" />}
        </p>
      </Tooltip>
    )
  },
)

/** One damage row across the setups. It adds itself to their ability totals while ticked. */
export const CompareRow = observer(
  ({
    type,
    name,
    totalKeys,
    source,
    defaultSum,
    property,
    element,
    setupNames,
    cells,
    hidden,
  }: CompareRowProps) => {
    const { setupStore } = useStore()
    const [sum, setSum] = useState(defaultSum)
    const [main, ...subs] = cells

    // the cells are new on every render, so the totals follow every render
    useEffect(() => {
      _.forEach(totalKeys, (key, i) => {
        key && setupStore.setTotal(type, i, key, sum ? cells[i]?.value || 0 : 0)
      })
      return () => {
        _.forEach(totalKeys, (key, i) => {
          key && setupStore.setTotal(type, i, key, undefined)
        })
      }
    })

    useEffect(() => {
      setSum(defaultSum)
    }, [source])

    if (hidden) return null

    return (
      <div className={classNames(COMPARE_GRID, ROW_SHADE, 'items-center')}>
        <p className="text-xs truncate" title={name}>
          {name}
        </p>
        <p className="text-xs text-center whitespace-nowrap">{property}</p>
        <p className={classNames('text-[13px] text-center', ElementColor[element])}>{element}</p>
        {main ? (
          <Tooltip
            title={
              <div className="flex items-center justify-between">
                <Heading setup={setupNames[0]} name={name} />
                <Toughness value={main.toughness} element={element} />
              </div>
            }
            body={main.body}
            style="w-[450px]"
          >
            <p className="text-xs text-right tabular-nums">{_.floor(main.value).toLocaleString()}</p>
          </Tooltip>
        ) : (
          <p className="text-right text-gray">-</p>
        )}
        {_.map(subs, (cell, i) => (
          <SubCell key={i} cell={cell} main={main} setup={setupNames[i + 1]} name={name} element={element} />
        ))}
        <CheckboxInput checked={sum} onClick={setSum} />
      </div>
    )
  },
)
