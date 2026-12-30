import { missingCharacters } from '@src/core/engine/rotation/saved'
import { useAfterPaint } from '@src/core/hooks/useAfterPaint'
import { compareSetup, readRotation, useRotationSource } from '@src/core/hooks/useRotationSource'
import { toPercentage } from '@src/core/utils/data_format'
import { findCharacter } from '@src/core/utils/finder'
import { useStore } from '@src/data/providers/app_store_provider'
import { Tooltip } from '@src/presentation/components/tooltip'
import { RotationEditor } from '@src/presentation/hsr/pages/rotation'
import classNames from 'classnames'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { Damage } from '../rotation/damage'

// the Compare Mode picks the figure; its two difference modes are of the average
const FIGURE = { base: 0, crit: 1 }
const FIGURE_NAME = ['Base', 'CRIT', 'Average']

/** How far a figure is from the Main setup's. */
const Change = ({ value, main, mode }: { value: number; main: number; mode: string }) => {
  const change = _.floor(value) - _.floor(main)
  const sign = change > 0 ? '+' : ''
  return (
    <span className={change > 0 ? 'text-lime-300' : change < 0 ? 'text-red' : 'text-gray'}>
      {!main
        ? value
          ? 'NEW'
          : ''
        : mode === 'abs'
          ? `${sign}${change.toLocaleString()}`
          : `${sign}${toPercentage(change / _.floor(main))}`}
    </span>
  )
}

/** Each setup's rotation total on a card, and under them the rotation of the card picked. */
export const RotationCompare = observer(() => {
  const store = useStore()
  const { setupStore } = store
  const ready = useAfterPaint()

  const has = (i: number) => !!compareSetup(store, i)?.char
  const lines = (i: number) => (has(i) ? readRotation(store, i).lines.length : 0)
  const main = useRotationSource(0, ready && lines(0) > 0)
  const sub1 = useRotationSource(1, ready && lines(1) > 0)
  const sub2 = useRotationSource(2, ready && lines(2) > 0)
  const sub3 = useRotationSource(3, ready && lines(3) > 0)
  const sources = [main, sub1, sub2, sub3]

  if (!has(0)) return null

  const figure = FIGURE[setupStore.mode] ?? 2
  // in the difference modes a Sub card leads with the difference, as the Per Hit table does
  const byChange = setupStore.mode === 'percent' || setupStore.mode === 'abs'
  // a setup that has since been removed cannot stay picked
  const picked = has(setupStore.rotationSetup) ? setupStore.rotationSetup : 0
  const mainResult = lines(0) ? main.result : null

  return (
    <div className="w-full max-w-[1200px] mx-auto px-5 space-y-3 text-white">
      <div className="grid grid-cols-4 gap-3">
        {_.map(_.filter([0, 1, 2, 3], has), (i) => {
          const setup = compareSetup(store, i)
          const members = _.compact(_.map(setup.char, 'cId'))
          const count = lines(i)
          const result = count ? sources[i].result : null
          const missing = count ? missingCharacters(readRotation(store, i), members) : []
          const compared = i && mainResult ? mainResult : null
          return (
            <Tooltip
              key={i}
              title={`${setup.name || (i ? `Sub ${i}` : 'Main')}: ${FIGURE_NAME[figure]} DMG`}
              body={
                result ? (
                  <div className="space-y-0.5 font-normal">
                    {_.map(members, (cId) => (
                      <div key={cId} className="flex gap-3">
                        <p className="mr-auto">{findCharacter(cId)?.name}</p>
                        <p className="text-white">
                          <Damage value={result.byCharacter[cId]?.[figure]} />
                        </p>
                        {compared && (
                          <p className="w-16 text-right">
                            <Change
                              value={result.byCharacter[cId]?.[figure] || 0}
                              main={compared.byCharacter[cId]?.[figure] || 0}
                              mode={setupStore.mode}
                            />
                          </p>
                        )}
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="font-normal">Add lines below to see each character&apos;s share.</p>
                )
              }
              position="bottom"
              style="w-[320px]"
            >
              <button
                type="button"
                aria-pressed={picked === i}
                onClick={() => setupStore.setValue('rotationSetup', i)}
                className={classNames(
                  'w-full h-full px-3 py-2 text-left rounded-lg !cursor-pointer duration-200 ring-inset',
                  picked === i ? 'bg-primary ring-2 ring-primary-lighter' : 'bg-primary-darker hover:bg-primary-dark',
                )}
              >
                <span className="flex items-center justify-between gap-2 text-xs">
                  <span className="font-bold truncate">{i ? `Sub ${i}` : 'Main'}</span>
                  <span className="text-gray shrink-0">
                    {count} {count === 1 ? 'line' : 'lines'}
                  </span>
                </span>
                <span className="flex items-baseline gap-2 tabular-nums">
                  {result && compared && byChange ? (
                    <>
                      <span className="text-lg font-bold">
                        <Change value={result.total[figure]} main={compared.total[figure]} mode={setupStore.mode} />
                      </span>
                      <span className="text-xs text-gray">
                        <Damage value={result.total[figure]} />
                      </span>
                    </>
                  ) : result ? (
                    <>
                      <span className="text-lg font-bold text-red">
                        <Damage value={result.total[figure]} />
                      </span>
                      {compared && (
                        <span className="text-xs">
                          <Change value={result.total[figure]} main={compared.total[figure]} mode={setupStore.mode} />
                        </span>
                      )}
                    </>
                  ) : (
                    <span className="text-sm leading-7 text-gray">
                      {count ? <i className="fa-solid fa-spinner fa-spin" /> : 'No lines yet'}
                    </span>
                  )}
                </span>
                {!!missing.length && (
                  <span className="block text-xs text-desc">
                    Skips lines that need {_.map(missing, (cId) => findCharacter(cId)?.name).join(', ')}
                  </span>
                )}
              </button>
            </Tooltip>
          )
        })}
      </div>
      {/* a setup of its own: nothing stays selected from the last one */}
      <RotationEditor key={picked} setup={picked} />
    </div>
  )
})
