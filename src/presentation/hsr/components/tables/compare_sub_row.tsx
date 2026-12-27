import { atBattleStart } from '@src/core/engine/battleStart'
import { IScaling } from '@src/domain/conditional'
import { Element, StatIcons, Stats, TalentProperty, PathType, TalentType, DebuffTypes } from '@src/domain/constant'
import classNames from 'classnames'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { Tooltip } from '@src/presentation/components/tooltip'
import { toPercentage } from '@src/core/utils/data_format'
import { breakEfficiencyMult } from '@src/core/engine/damageFormula'
import { StatsObject, StatsObjectKeys, TalentPropertyMap } from '@src/data/lib/stats/baseConstant'
import { TalentTypeMap } from '../../../../data/lib/stats/baseConstant'
import { useStore } from '@src/data/providers/app_store_provider'
import { findCharacter } from '@src/core/utils/finder'
import { BreakBaseLevel, BreakElementMult } from '@src/domain/scaling'
import { StringConstructor, damageStringConstruct } from '@src/core/utils/constructor/damageStringConstruct'
import { CheckboxInput } from '@src/presentation/components/inputs/checkbox'
import { useEffect, useState } from 'react'

interface ScalingSubRowsProps {
  scaling: IScaling[]
  stats: StatsObject[]
  allStats: StatsObject[][]
  level: { level: number[]; selected: number }[]
  name: string
  setupNames: string[]
  property: string
  type: TalentType
  element: string
  debuffs: {
    type: DebuffTypes
    count: number
  }[][]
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

export const CompareSubRows = observer(
  ({ scaling, stats, allStats, level, name, property, type, element, setupNames, debuffs }: ScalingSubRowsProps) => {
    const { setupStore } = useStore()
    const [sum, setSum] = useState(_.some(scaling, (item) => item?.sum))

    const mode = setupStore.mode
    const at = (index: number, owner: number) =>
      atBattleStart(
        type,
        owner >= 0 ? allStats[index]?.[owner] : stats[index],
        scaling[index]?.property,
        debuffs[index],
      )
    // the flags read below come from the stats each row is worked out with
    const rowStats = _.map(stats, (item, i) => atBattleStart(type, item, property).stats)

    const [main, sub1, sub2, sub3] = _.map(
      Array(4),
      (_v, index) =>
        // a setup without this row has nothing to build, so it shows a dash
        scaling[index] &&
        damageStringConstruct(
          setupStore,
          setupStore.globalMod[index],
          scaling[index],
          at(index, scaling[index]?.overrideIndex).stats,
          level[index].level[scaling[index]?.overrideIndex ?? level[index].selected],
          false,
          at(index, scaling[index]?.overrideIndex).debuffs,
        ),
    )

    // a True DMG copy CRITs when the hit it copies does
    const critProperty: string = _.find(scaling, (item) => !!item?.trueOf)?.trueOf.hit.property || property
    const isContra =
      _.some(scaling, (item) => item?.contra) ||
      (_.some(rowStats, (item) => item?.CONTRA_TIME_OVERRIDE) &&
        _.includes([TalentProperty.NORMAL, TalentProperty.FUA], critProperty)) ||
      (_.some(rowStats, (item) => item?.CONTRA_BREAK_OVERRIDE) && critProperty === TalentProperty.BREAK)
    const noCrit =
      (_.includes(
        [
          TalentProperty.HEAL,
          TalentProperty.SHIELD,
          TalentProperty.DOT,
          TalentProperty.BREAK,
          TalentProperty.BREAK_DOT,
          TalentProperty.SUPER_BREAK,
        ],
        critProperty,
      ) &&
        !isContra) ||
      _.some(scaling, (item) => item?.trueRaw)
    const toughness = _.map(
      scaling,
      (item, i) =>
        item?.break * breakEfficiencyMult(rowStats[i]) +
        _.min([
          _.max([setupStore.toughness * item?.pBreak?.percantage || 0, item?.pBreak?.min || 0]),
          item?.pBreak?.max || 0,
        ]),
    )

    const getDmg = (obj: StringConstructor) => {
      return (
        (noCrit || mode === 'base'
          ? obj?.number.dmg
          : mode === 'crit'
            ? obj?.number.totalCrit
            : obj?.number.totalAvg) || 0
      )
    }

    useEffect(() => {
      const arr = [main, sub1, sub2, sub3]
      _.forEach(scaling, (item, i) => {
        item && setupStore.setTotal(type, i, item?.name, sum ? getDmg(arr[i]) : 0)
      })
      return () => {
        _.forEach(scaling, (item, i) => {
          item && setupStore.setTotal(type, i, item?.name, undefined)
        })
      }
    }, [main, sub1, sub2, sub3, scaling, sum])

    useEffect(() => {
      setSum(_.some(scaling, (item) => item?.sum))
    }, [scaling[0]])

    const Body = ({ obj }: { obj: StringConstructor }) => (
      <div className="space-y-1.5">
        <div>
          {!noCrit && <p className="font-bold text-white">Base</p>}
          {obj.component.DmgBody}
        </div>
        {!noCrit && (
          <>
            <div className="pt-1.5 border-t-2 border-primary-border">
              <p className="font-bold text-white">CRIT</p>
              {obj.component.CritBody}
            </div>
            <div className="pt-1.5 border-t-2 border-primary-border">
              <p className="font-bold text-white">Average</p>
              {obj.component.AvgBody}
            </div>
          </>
        )}
      </div>
    )

    const SubDmgBlock = ({ title, obj, toughness }: { title: string; obj: StringConstructor; toughness: number }) => {
      const compare = getDmg(obj) - getDmg(main)
      const p = (getDmg(obj) - getDmg(main)) / getDmg(main)
      const percent = getDmg(main) ? (compare >= 0 ? '+' : '') + toPercentage(p) : 'NEW'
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
              <div className="flex flex-col items-end gap-y-1 shrink-0">
                {!!toughness && element !== Element.NONE && (
                  <p className="text-xs font-normal">
                    Toughness Damage: <span className="text-desc">{_.round(toughness, 1).toLocaleString()}</span>
                  </p>
                )}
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
            </div>
          }
          body={<Body obj={obj} />}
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

    const propertyModded = isContra
      ? {
          [TalentProperty.NORMAL]: 'Contra-Time DMG',
          [TalentProperty.BREAK]: 'Contra-Break DMG',
          [TalentProperty.TRUE]: 'True DMG',
          [TalentProperty.FUA]: 'C-Time FUA DMG',
        }[property]
      : property

    return (
      <div className="grid items-center grid-cols-9 gap-2 pr-2">
        <p className="col-span-2 text-center">{propertyModded}</p>
        <p className={classNames('col-span-1 text-center', ElementColor[element])}>{element}</p>
        {main ? (
          <Tooltip
            title={
              <div className="flex items-center justify-between">
                <div className="w-1/2">
                  <p className="w-full text-xs font-normal truncate text-gray">{setupNames[0]}</p>
                  <p>{name}</p>
                </div>
                {!!toughness[0] && (
                  <p className="text-xs font-normal">
                    Toughness Damage: <span className="text-desc">{_.round(toughness[0], 1).toLocaleString()}</span>
                  </p>
                )}
              </div>
            }
            body={<Body obj={main} />}
            style="w-[450px]"
          >
            <p className="col-span-1 text-xs text-center">{_.floor(getDmg(main)).toLocaleString()}</p>
          </Tooltip>
        ) : (
          <p className="col-span-1 text-center text-gray">-</p>
        )}
        <SubDmgBlock obj={sub1} title={setupNames[1]} toughness={toughness[1]} />
        <SubDmgBlock obj={sub2} title={setupNames[2]} toughness={toughness[2]} />
        <SubDmgBlock obj={sub3} title={setupNames[3]} toughness={toughness[3]} />
        <div className="flex col-span-2 gap-1 text-xs" title={name}>
          <p className="w-full truncate">{name}</p>
          <CheckboxInput checked={sum} onClick={setSum} />
        </div>
      </div>
    )
  },
)
