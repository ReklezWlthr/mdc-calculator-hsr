import { atBattleStart } from '@src/core/engine/battleStart'
import { DebuffTypes, Element, TalentProperty, TalentType } from '@src/domain/constant'
import { IScaling } from '@src/domain/conditional'
import classNames from 'classnames'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { Tooltip } from '@src/presentation/components/tooltip'
import { toPercentage } from '@src/core/utils/data_format'
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { useStore } from '@src/data/providers/app_store_provider'
import {
  SuperBreakStringConstructor,
  superBreakStringConstruct,
} from '@src/core/utils/constructor/superBreakStringConstruct'
import { CheckboxInput } from '@src/presentation/components/inputs/checkbox'
import { useEffect, useState } from 'react'

interface ScalingSubRowsProps {
  scaling: IScaling[]
  stats: StatsObject[]
  allStats: StatsObject[][]
  level: { level: number[]; selected: number }[]
  setupNames: string[]
  debuffs: { type: DebuffTypes; count: number }[][]
  name: string
  type: TalentType
  element: string
}

export const propertyColor = {
  [TalentProperty.HEAL]: 'text-heal',
  [TalentProperty.SHIELD]: 'text-indigo-300',
}

export const BaseElementColor = {
  [Element.PHYSICAL]: 'text-hsr-physical',
  [Element.FIRE]: 'text-hsr-fire',
  [Element.ICE]: 'text-hsr-ice',
  [Element.LIGHTNING]: 'text-hsr-lightning',
  [Element.WIND]: 'text-hsr-wind',
  [Element.QUANTUM]: 'text-hsr-quantum',
  [Element.IMAGINARY]: 'text-hsr-imaginary',
  [Element.NONE]: 'text-true',
}

export const ElementColor = {
  ...BaseElementColor,
  ...propertyColor,
}

export const CompareSuperBreakSubRows = observer(
  ({ scaling, stats, allStats, level, name, element, type, setupNames, debuffs }: ScalingSubRowsProps) => {
    const { setupStore } = useStore()
    const [sum, setSum] = useState(_.some(scaling, (item) => item?.sum))

    const mode = setupStore.mode

    // each row is worked out with these, battle-start ones for a Technique
    const at = _.map(Array(4), (_v, index) =>
      atBattleStart(
        type,
        scaling[index]?.overrideIndex >= 0 ? allStats[index]?.[scaling[index]?.overrideIndex] : stats[index],
        scaling[index]?.property,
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

    // Super Break only CRITs once converted to Contra-Break, as in the Calculator
    const [main, sub1, sub2, sub3] = _.map(rows, (row, index) => {
      if (!row) return undefined
      const crits = !!at[index].stats?.CONTRA_BREAK_STATE && mode !== 'base'
      return { ...row, value: !crits ? row.dmg : mode === 'crit' ? row.totalCrit : row.totalAvg }
    })

    const getDmg = (obj: SuperBreakStringConstructor & { value?: number }) => {
      return obj?.value || 0
    }

    useEffect(() => {
      const arr = [main, sub1, sub2, sub3]
      _.forEach(scaling, (item, i) => {
        item && setupStore.setTotal(type, i, item?.name + '_SB', sum ? getDmg(arr[i]) : 0)
      })
      return () => {
        _.forEach(scaling, (item, i) => {
          item && setupStore.setTotal(type, i, item?.name + '_SB', undefined)
        })
      }
    }, [main, sub1, sub2, sub3, scaling, sum])

    useEffect(() => {
      setSum(_.some(scaling, (item) => item?.sum))
    }, [scaling[0]])

    const SubDmgBlock = ({ title, obj }: { title: string; obj: SuperBreakStringConstructor }) => {
      const compare = getDmg(obj) - getDmg(main)
      const p = (getDmg(obj) - getDmg(main)) / getDmg(main)
      const percent = (compare >= 0 ? '+' : '') + (getDmg(main) ? toPercentage(p) : 'NEW')
      const abs = (compare >= 0 ? '+' : '') + _.floor(getDmg(obj) - getDmg(main)).toLocaleString()
      const diff = _.includes(['percent', 'abs'], mode)
      return obj ? (
        <Tooltip
          title={
            <div className="flex items-center justify-between gap-2">
              <div className="w-1/2">
                <p className="w-full text-xs font-normal truncate text-gray">{title}</p>
                <p>{name}</p>
              </div>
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
                    {toPercentage(compare / getDmg(main))}
                  </p>
                  <p className="text-xs font-normal">from Main</p>
                </div>
              ) : (
                <p className="text-xs text-desc">NEW</p>
              )}
            </div>
          }
          body={<div dangerouslySetInnerHTML={{ __html: obj.formulaString }} />}
          style="w-[450px]"
        >
          <p
            className={classNames(
              'col-span-1 text-xs text-center',
              diff
                ? {
                    'text-lime-300': compare > 0 && getDmg(main),
                    'text-desc': compare > 0 && !getDmg(main),
                    'text-red': compare < 0,
                    'text-blue': compare === 0,
                  }
                : '',
            )}
          >
            {mode === 'percent' ? percent : mode === 'abs' ? abs : _.floor(getDmg(obj)).toLocaleString()}
            {compare > 0 && !diff && <i className="ml-1 text-[10px] fa-solid fa-caret-up text-lime-400" />}
            {compare < 0 && !diff && <i className="ml-1 text-[10px] fa-solid fa-caret-down text-red" />}
            {compare === 0 && !diff && <i className="ml-1 text-[10px] fa-solid fa-minus text-blue" />}
          </p>
        </Tooltip>
      ) : (
        <p className="col-span-1 text-center text-gray">-</p>
      )
    }

    const isContra = _.some(stats, (item) => atBattleStart(type, item).stats?.CONTRA_BREAK_STATE)

    return (
      !!_.sum(_.map([main, sub1, sub2, sub3], (item) => getDmg(item))) && (
        <div className="grid items-center grid-cols-9 gap-2 pr-2">
          <p className="col-span-2 text-center">
            {element === Element.NONE ? 'True DMG' : isContra ? 'Contra-Break DMG' : 'Super Break DMG'}
          </p>
          <p className={classNames('col-span-1 text-center', ElementColor[element])}>{element}</p>
          {main ? (
            <Tooltip
              title={
                <div className="w-1/2">
                  <p className="w-full text-xs font-normal truncate text-gray">{setupNames[0]}</p>
                  <p>{name}</p>
                </div>
              }
              body={
                <div className="space-y-1.5">
                  <div>
                    {isContra && <p className="font-bold text-white">Base</p>}
                    <div dangerouslySetInnerHTML={{ __html: main.formulaString }} />
                  </div>
                  {isContra && (
                    <>
                      <div className="pt-1.5 border-t-2 border-primary-border">
                        <p className="font-bold text-white">CRIT</p>
                        <div dangerouslySetInnerHTML={{ __html: main.critString }} />
                      </div>
                      <div className="pt-1.5 border-t-2 border-primary-border">
                        <p className="font-bold text-white">Average</p>
                        <div dangerouslySetInnerHTML={{ __html: main.avgString }} />
                      </div>
                    </>
                  )}
                </div>
              }
              style="w-[450px]"
            >
              <p className="col-span-1 text-xs text-center">{_.floor(getDmg(main)).toLocaleString()}</p>
            </Tooltip>
          ) : (
            <p className="col-span-1 text-center text-gray">-</p>
          )}
          <SubDmgBlock obj={sub1} title={setupNames[1]} />
          <SubDmgBlock obj={sub2} title={setupNames[2]} />
          <SubDmgBlock obj={sub3} title={setupNames[3]} />
          <div className="flex col-span-2 gap-1 text-xs" title={name}>
            <p className="w-full truncate">{name}</p>
            <CheckboxInput checked={sum} onClick={setSum} />
          </div>
        </div>
      )
    )
  },
)
