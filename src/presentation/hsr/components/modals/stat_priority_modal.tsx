import {
  hostRelic,
  mainChoices,
  ROLL_STATS,
  rollSize,
  totalWithMain,
  totalWithRoll,
  MainOption,
} from '@src/core/engine/rotation/statValue'
import { SetupRef, useRotationSource } from '@src/core/hooks/useRotationSource'
import { findCharacter } from '@src/core/utils/finder'
import { useStore } from '@src/data/providers/app_store_provider'
import { IArtifactEquip, RelicPiece, StatIcons, Stats, YATTA } from '@src/domain/constant'
import { SelectInput } from '@src/presentation/components/inputs/select_input'
import { PrimaryButton } from '@src/presentation/components/primary.button'
import classNames from 'classnames'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { useEffect, useState } from 'react'

const TABS = [
  { id: 'sub', name: 'Substats', about: 'One medium roll on top of their relics' },
  { id: 'main', name: 'Main Stats', about: 'Another main stat on a relic, with the same substats' },
] as const

type Tab = (typeof TABS)[number]['id']

/** One thing to try. Without `total` it is not one the rotation can speak for. */
interface Job {
  key: string
  stat: Stats
  total?: () => number
}

interface Run {
  result: unknown
  cId: string
  tab: Tab
  gains: Record<string, number>
}

const isFlat = (stat: Stats) => _.includes([Stats.ATK, Stats.HP, Stats.DEF, Stats.SPD], stat)

const signed = (value: number, text: string) => (value > 0 ? `+${text}` : value < 0 ? `-${text}` : text)

interface RowProps {
  stat: Stats
  detail?: string
  note?: string
  gain: number
  total: number
  /** The largest change shown beside it, which fills the bar. */
  scale: number
}

const Row = ({ stat, detail, note, gain, total, scale }: RowProps) => (
  <div className="py-1 space-y-1">
    <div className="flex items-center gap-2">
      <img className="w-4 h-4" src={`${YATTA}/status/${StatIcons[stat]}`} alt="" />
      <p className="whitespace-nowrap">
        {stat} {detail && <span className="text-gray">{detail}</span>}
      </p>
      {note && <p className="text-xs text-desc">{note}</p>}
      <p className={classNames('ml-auto font-bold text-right', gain > 0 && 'text-red', gain < 0 && 'text-blue')}>
        {signed(gain, _.floor(Math.abs(gain)).toLocaleString())}
      </p>
      <p className="w-16 text-right text-gray">{signed(gain, `${_.round((Math.abs(gain) / total) * 100, 2)}%`)}</p>
    </div>
    <div className="h-1 rounded-full bg-primary-darker">
      {!!gain && (
        <div
          className={classNames('h-full rounded-full', gain > 0 ? 'bg-red' : 'bg-blue')}
          style={{ width: `${(Math.abs(gain) / scale) * 100}%` }}
        />
      )}
    </div>
  </div>
)

interface PieceProps {
  relic: IArtifactEquip
  options: MainOption[]
  gains: Record<string, number>
  total: number
  scale: number
}

/** The other main stats of one relic, best first. Those that come to the same share a line. */
const MainPiece = ({ relic, options, gains, total, scale }: PieceProps) => {
  const [compared, uncompared] = _.partition(options, 'compared')
  const ties = _.groupBy(compared, (option) => _.round(gains[`${relic.type}:${option.stat}`]))
  const groups = _.orderBy(_.values(ties), (group) => gains[`${relic.type}:${group[0].stat}`], 'desc')

  return (
    <section className="pb-2 space-y-1">
      <p className="text-xs font-bold text-gray">
        {RelicPiece[relic.type]} <span className="font-normal">now {relic.main}</span>
      </p>
      {_.map(groups, (group) => {
        const gain = gains[`${relic.type}:${group[0].stat}`]
        if (group.length === 1)
          return <Row key={group[0].stat} stat={group[0].stat} gain={gain} total={total} scale={scale} />
        return (
          <div key={group[0].stat} className="flex gap-2 text-xs">
            <p className="text-gray">{_.map(group, 'stat').join(', ')}</p>
            <p className="ml-auto text-right whitespace-nowrap">
              {signed(gain, _.floor(Math.abs(gain)).toLocaleString())}
              <span className="inline-block w-16 text-gray">
                {signed(gain, `${_.round((Math.abs(gain) / total) * 100, 2)}%`)}
              </span>
            </p>
          </div>
        )
      })}
      {!!uncompared.length && (
        <p className="text-xs text-desc">Not compared: {_.map(uncompared, 'stat').join(', ')}</p>
      )}
    </section>
  )
}

/** What a substat roll or another main stat on a character would change in the total of a setup's rotation. */
export const StatPriorityModal = observer(({ setup }: { setup: SetupRef }) => {
  const { modalStore } = useStore()
  const { input, rotation, result } = useRotationSource(setup)
  const members = _.compact(_.map(input.team, 'cId'))
  const [picked, setPicked] = useState('')
  const [tab, setTab] = useState<Tab>('sub')
  const [run, setRun] = useState<Run>(null)

  // everyone can be picked, as a support's stats count through what they give the others
  const cId = _.includes(members, picked)
    ? picked
    : _.maxBy(members, (id) => result.byCharacter[id]?.[2] || 0) || members[0]
  const slot = _.findIndex(input.team, (member) => member?.cId === cId)
  const host = hostRelic(input.team, input.artifacts, slot)
  const pieces = mainChoices(input.team, input.artifacts, slot)

  const jobs: Job[] =
    tab === 'sub'
      ? host
        ? _.map(ROLL_STATS, (stat) => ({ key: stat, stat, total: () => totalWithRoll(input, rotation, slot, stat) }))
        : []
      : _.flatMap(pieces, ({ relic, options }) =>
          _.map(options, ({ stat, compared }) => ({
            key: `${relic.type}:${stat}`,
            stat,
            total: compared ? () => totalWithMain(input, rotation, slot, relic, stat) : undefined,
          })),
        )

  const gains = run?.result === result && run?.cId === cId && run?.tab === tab ? run.gains : {}
  const tries = _.filter(jobs, 'total')
  const next = _.find(tries, (job) => !_.has(gains, job.key))
  const done = _.size(gains)

  // one at a time, so that the dialog stays responsive
  useEffect(() => {
    if (!next) return
    const timer = window.setTimeout(() => {
      const change = next.total() - result.total[2]
      // under one DMG is only rounding
      setRun({ result, cId, tab, gains: { ...gains, [next.key]: Math.abs(change) < 1 ? 0 : change } })
    })
    return () => window.clearTimeout(timer)
  }, [result, cId, tab, done, !!next])

  // SPD stays listed, as its zero does not mean that it is worth nothing
  const [ranked, none] = _.partition(
    _.orderBy(
      _.map(jobs, (job) => ({ stat: job.stat, gain: gains[job.key] })),
      'gain',
      'desc',
    ),
    (item) => item.gain || item.stat === Stats.SPD,
  )
  const scale = _.max(_.map(_.values(gains), Math.abs)) || 1

  const empty = !host
    ? `Equip a relic on ${findCharacter(cId)?.name} to rank their stats.`
    : !jobs.length
      ? `${findCharacter(cId)?.name} has no Body, Feet, Sphere or Rope equipped.`
      : ''

  return (
    <div className="px-5 py-4 space-y-3 text-sm text-white rounded-lg bg-primary-dark w-[480px] max-w-[95vw] tabular-nums">
      <div>
        <p className="text-lg font-bold">Stat Priority</p>
        <p className="text-xs text-gray">{_.find(TABS, ['id', tab]).about}, as the change in the team’s Average total.</p>
      </div>
      <div className="flex gap-1 border-b border-primary-light">
        {_.map(TABS, (item) => (
          <button
            key={item.id}
            type="button"
            aria-pressed={tab === item.id}
            onClick={() => setTab(item.id)}
            className={classNames(
              'px-3 py-1 rounded-t-md font-bold',
              tab === item.id ? 'bg-primary-lighter' : 'text-gray hover:text-white',
            )}
          >
            {item.name}
          </button>
        ))}
      </div>
      <SelectInput
        value={cId}
        options={_.map(members, (id) => ({ value: id, name: findCharacter(id)?.name }))}
        onChange={setPicked}
      />
      <div className="space-y-1 min-h-[144px] max-h-[55vh] overflow-y-auto pr-2 dropdownScrollbar" role="status">
        {empty ? (
          <p className="py-4 text-center text-gray">{empty}</p>
        ) : next ? (
          <p className="py-4 text-center text-gray">
            <i className="mr-2 fa-solid fa-spinner fa-spin" />
            Ranking {done + 1} of {tries.length}
          </p>
        ) : tab === 'sub' ? (
          <>
            {_.map(ranked, ({ stat, gain }) => (
              <Row
                key={stat}
                stat={stat}
                detail={`+${rollSize(stat, host.quality)}${isFlat(stat) ? '' : '%'}`}
                note={stat === Stats.SPD ? 'extra turns not counted' : ''}
                gain={gain}
                total={result.total[2]}
                scale={scale}
              />
            ))}
            {!!none.length && <p className="pt-1 text-xs text-gray">No change: {_.map(none, 'stat').join(', ')}</p>}
          </>
        ) : (
          _.map(pieces, ({ relic, options }) => (
            <MainPiece key={relic.type} relic={relic} options={options} gains={gains} total={result.total[2]} scale={scale} />
          ))
        )}
      </div>
      <div className="flex justify-end">
        <PrimaryButton title="Close" onClick={() => modalStore.closeModal()} />
      </div>
    </div>
  )
})
