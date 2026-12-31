import { hostRelic, ROLL_STATS, rollSize, totalWithRoll } from '@src/core/engine/rotation/rollValue'
import { SetupRef, useRotationSource } from '@src/core/hooks/useRotationSource'
import { findCharacter } from '@src/core/utils/finder'
import { useStore } from '@src/data/providers/app_store_provider'
import { StatIcons, Stats, YATTA } from '@src/domain/constant'
import { SelectInput } from '@src/presentation/components/inputs/select_input'
import { PrimaryButton } from '@src/presentation/components/primary.button'
import classNames from 'classnames'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { useEffect, useState } from 'react'

interface Run {
  result: unknown
  cId: string
  gains: { stat: Stats; gain: number }[]
}

const isFlat = (stat: Stats) => _.includes([Stats.ATK, Stats.HP, Stats.DEF, Stats.SPD], stat)

const signed = (value: number, text: string) => (value > 0 ? `+${text}` : value < 0 ? `-${text}` : text)

/** What one more substat roll on a character would add to the total of a setup's rotation. */
export const SubstatPriorityModal = observer(({ setup }: { setup: SetupRef }) => {
  const { modalStore } = useStore()
  const { input, rotation, result } = useRotationSource(setup)
  const members = _.compact(_.map(input.team, 'cId'))
  const [picked, setPicked] = useState('')
  const [run, setRun] = useState<Run>(null)

  // everyone can be picked, as a support's roll counts through what it gives the others
  const cId = _.includes(members, picked)
    ? picked
    : _.maxBy(members, (id) => result.byCharacter[id]?.[2] || 0) || members[0]
  const slot = _.findIndex(input.team, (member) => member?.cId === cId)
  const host = hostRelic(input.team, input.artifacts, slot)
  const done = run?.result === result && run?.cId === cId ? run.gains : []
  const working = !!host && done.length < ROLL_STATS.length

  // one stat to a task, so that the dialog stays responsive
  useEffect(() => {
    if (!working) return
    const timer = window.setTimeout(() => {
      const stat = ROLL_STATS[done.length]
      const change = totalWithRoll(input, rotation, slot, stat) - result.total[2]
      // under one DMG is only rounding
      const gain = Math.abs(change) < 1 ? 0 : change
      setRun({ result, cId, gains: [...done, { stat, gain }] })
    })
    return () => window.clearTimeout(timer)
  }, [result, cId, done.length, working])

  // SPD stays listed, as its zero does not mean that it is worth nothing
  const [ranked, none] = _.partition(
    working ? [] : _.orderBy(done, 'gain', 'desc'),
    (item) => item.gain || item.stat === Stats.SPD,
  )

  const top = _.max(_.map(ranked, 'gain'))

  return (
    <div className="px-5 py-4 space-y-3 text-sm text-white rounded-lg bg-primary-dark w-[480px] max-w-[95vw] tabular-nums">
      <div>
        <p className="text-lg font-bold">Substat Priority</p>
        <p className="text-xs text-gray">
          One medium roll on top of their relics, as the change in the team’s Average total.
        </p>
      </div>
      <SelectInput
        value={cId}
        options={_.map(members, (id) => ({ value: id, name: findCharacter(id)?.name }))}
        onChange={setPicked}
      />
      <div className="space-y-1 min-h-[144px]" role="status">
        {!host && (
          <p className="py-4 text-center text-gray">
            Equip a relic on {findCharacter(cId)?.name} to rank their rolls.
          </p>
        )}
        {working && (
          <p className="py-4 text-center text-gray">
            <i className="mr-2 fa-solid fa-spinner fa-spin" />
            Ranking {done.length + 1} of {ROLL_STATS.length}
          </p>
        )}
        {!!host &&
          _.map(ranked, ({ stat, gain }) => (
            <div key={stat} className="py-1 space-y-1">
              <div className="flex items-center gap-2">
                <img className="w-4 h-4" src={`${YATTA}/status/${StatIcons[stat]}`} alt="" />
                <p className="whitespace-nowrap">
                  {stat}{' '}
                  <span className="text-gray">
                    +{rollSize(stat, host.quality)}
                    {!isFlat(stat) && '%'}
                  </span>
                </p>
                {stat === Stats.SPD && <p className="text-xs text-desc">extra turns not counted</p>}
                <p
                  className={classNames('ml-auto font-bold text-right', gain > 0 && 'text-red', gain < 0 && 'text-blue')}
                >
                  {signed(gain, _.floor(Math.abs(gain)).toLocaleString())}
                </p>
                <p className="w-16 text-right text-gray">
                  {signed(gain, `${_.round((Math.abs(gain) / result.total[2]) * 100, 2)}%`)}
                </p>
              </div>
              {/* how it stands against the best roll */}
              <div className="h-1 rounded-full bg-primary-darker">
                {gain > 0 && <div className="h-full rounded-full bg-red" style={{ width: `${(gain / top) * 100}%` }} />}
              </div>
            </div>
          ))}
        {!!host && !!none.length && <p className="px-2 pt-1 text-xs text-gray">No change: {_.map(none, 'stat').join(', ')}</p>}
      </div>
      <div className="flex justify-end">
        <PrimaryButton title="Close" onClick={() => modalStore.closeModal()} />
      </div>
    </div>
  )
})
