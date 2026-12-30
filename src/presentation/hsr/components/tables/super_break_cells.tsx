import { SuperBreakStringConstructor } from '@src/core/utils/constructor/superBreakStringConstruct'
import { HitSplit } from '@src/core/utils/constructor/damageStringConstruct'
import _ from 'lodash'
import { CalcCell } from './calc_row'

/** Non-CRIT, CRIT and average of a Super Break row. It only CRITs once converted to Contra-Break. */
export const superBreakCells = (
  name: string,
  { dmg, totalCrit, totalAvg, formulaString, critString, avgString }: SuperBreakStringConstructor,
  isContra: boolean,
  hitSplit?: number[],
): CalcCell[] =>
  _.map(
    [
      [dmg, formulaString],
      isContra ? [totalCrit, critString] : [dmg, formulaString],
      isContra ? [totalAvg, avgString] : [dmg, formulaString],
    ] as [number, string][],
    ([value, formula]) => ({
      value,
      title: name,
      body: (
        <div className="space-y-1">
          <p dangerouslySetInnerHTML={{ __html: formula }} />
          {!!_.size(hitSplit) && <HitSplit split={hitSplit} dmgSplit={_.map(hitSplit, (item) => dmg * item)} />}
        </div>
      ),
    }),
  )
