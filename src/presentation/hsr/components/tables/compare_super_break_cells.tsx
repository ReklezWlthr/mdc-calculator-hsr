import { SuperBreakStringConstructor } from '@src/core/utils/constructor/superBreakStringConstruct'
import _ from 'lodash'
import { CompareCell } from './compare_row'

const Section = ({ label, formula }: { label: string; formula: string }) => (
  <div className="pt-1.5 border-t-2 border-primary-border">
    <p className="font-bold text-white">{label}</p>
    <div dangerouslySetInnerHTML={{ __html: formula }} />
  </div>
)

/**
 * A Super Break row's figures per setup. It only CRITs once converted to Contra-Break, as in the Calculator.
 * `contra` is by setup, and `mode` is which figure the table shows.
 */
export const compareSuperBreakCells = (
  rows: (SuperBreakStringConstructor | undefined)[],
  contra: boolean[],
  mode: string,
): (CompareCell | undefined)[] =>
  _.map(rows, (row, i) => {
    if (!row) return undefined
    const crits = contra[i] && mode !== 'base'
    return {
      value: (!crits ? row.dmg : mode === 'crit' ? row.totalCrit : row.totalAvg) || 0,
      body: (
        <div className="space-y-1.5">
          <div>
            {contra[i] && <p className="font-bold text-white">Base</p>}
            <div dangerouslySetInnerHTML={{ __html: row.formulaString }} />
          </div>
          {contra[i] && (
            <>
              <Section label="CRIT" formula={row.critString} />
              <Section label="Average" formula={row.avgString} />
            </>
          )}
        </div>
      ),
    }
  })
