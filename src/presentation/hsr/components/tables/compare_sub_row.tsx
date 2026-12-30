import { atBattleStart } from '@src/core/engine/battleStart'
import { IScaling } from '@src/domain/conditional'
import { TalentProperty, TalentType, DebuffTypes } from '@src/domain/constant'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { breakEfficiencyMult } from '@src/core/engine/damageFormula'
import { contraOverride } from '@src/core/engine/rowDamage'
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { useStore } from '@src/data/providers/app_store_provider'
import { StringConstructor, damageStringConstruct } from '@src/core/utils/constructor/damageStringConstruct'
import { CompareRow } from './compare_row'
import { contraLabel } from './labels'

interface ScalingSubRowsProps {
  scaling: IScaling[]
  stats: StatsObject[]
  allStats: StatsObject[][]
  level: { level: number[]; selected: number }[]
  name: string
  totalKey: string
  setupNames: string[]
  property: string
  type: TalentType
  element: string
  debuffs: {
    type: DebuffTypes
    count: number
  }[][]
}

const Body = ({ obj, noCrit }: { obj: StringConstructor; noCrit: boolean }) => (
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

export const CompareSubRows = observer(
  ({
    scaling,
    stats,
    allStats,
    level,
    name,
    totalKey,
    property,
    type,
    element,
    setupNames,
    debuffs,
  }: ScalingSubRowsProps) => {
    const { setupStore } = useStore()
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

    const objs = _.map(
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
      _.some(scaling, (item) => item?.contra) || _.some(rowStats, (item) => contraOverride(item, critProperty))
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

    const getDmg = (obj: StringConstructor) =>
      (noCrit || mode === 'base'
        ? obj.number.dmg
        : mode === 'crit'
          ? obj.number.totalCrit
          : obj.number.totalAvg) || 0

    return (
      <CompareRow
        type={type}
        name={name}
        totalKeys={_.map(Array(4), (_v, i) => (scaling[i] ? totalKey : undefined))}
        source={scaling[0]}
        defaultSum={_.some(scaling, (item) => item?.sum)}
        property={isContra ? contraLabel(property) : property}
        element={element}
        setupNames={setupNames}
        cells={_.map(
          objs,
          (obj, i) =>
            obj && { value: getDmg(obj), toughness: toughness[i], body: <Body obj={obj} noCrit={noCrit} /> },
        )}
      />
    )
  },
)
