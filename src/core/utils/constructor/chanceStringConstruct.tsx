import classNames from 'classnames'
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { ElementColor } from '@src/domain/constant'
import { CalculatorStore } from '@src/data/stores/calculator_store'
import { SetupStore } from '@src/data/stores/setup_store'
import { computeDebuffChance } from '@src/core/engine/damageFormula'
import { toPercentage } from '../data_format'

export const chanceColor = (prob: number) => (prob <= 0.6 ? 'text-red' : prob <= 0.8 ? 'text-desc' : 'text-heal')

export const chanceStringConstruct = (
  calculatorStore: CalculatorStore | SetupStore,
  stats: StatsObject,
  base: number,
  fixed: boolean,
  element?: string,
  bonus?: number,
) => {
  const { prob, ehr, effRes, debuffRes } = computeDebuffChance(calculatorStore, stats, base, fixed, element, bonus)

  const ProbComponent = () => (
    <div>
      <b className={chanceColor(prob)}>{toPercentage(prob)}</b> = <b>{toPercentage(base)}</b>
      {fixed && <i className="ml-1 text-desc text-[10px]">Fixed</i>}
      {!!ehr && !fixed && (
        <span>
          {` \u{00d7} (1 + `}
          <b>
            {toPercentage(ehr)}
            <i className="text-[10px] mx-0.5 font-normal">EHR</i>
          </b>
          {`)`}
        </span>
      )}
      {!!effRes && !fixed && (
        <>
          <span>
            {` \u{00d7} (1 - `}
            <b>
              <span className="text-fuchsia-300">{toPercentage(effRes)}</span>
              <i className="text-[10px] mx-0.5 font-normal">RES</i>
            </b>
            {`)`}
          </span>
          <i className="text-[10px] ml-0.5">Enemy</i>
        </>
      )}
      {!!debuffRes && !fixed && (
        <span>
          {` \u{00d7} `}(1 - <b className={classNames(ElementColor[element])}>{toPercentage(debuffRes)}</b>)
          <i className="text-[10px] ml-0.5">DEBUFF RES</i>
        </span>
      )}
    </div>
  )
  return { prob, ProbComponent }
}
