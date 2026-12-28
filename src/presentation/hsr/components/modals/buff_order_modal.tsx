import {
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  Modifier,
  PointerSensor,
  closestCenter,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  SortableContext,
  arrayMove,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import classNames from 'classnames'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { useStore } from '@src/data/providers/app_store_provider'
import { EffectSummary } from '@src/core/engine/effectQueue'
import { findCharacter } from '@src/core/utils/finder'
import { GhostButton } from '@src/presentation/components/ghost.button'
import { PrimaryButton } from '@src/presentation/components/primary.button'
import { mergeOrder } from '@src/core/utils/effectOrder'

const KIND_COLOR = { snapshot: 'text-desc', aura: 'text-blue' }
const KIND_HELP = {
  snapshot: "Calculated once, at its place in the list. Later changes don't update it.",
  aura: 'Starts at its place in the list, then keeps updating while its skill or state is active.',
}

// a dragged row stays in its column and inside the visible part of the list
const keepInList: Modifier = ({ transform, draggingNodeRect: row, containerNodeRect: list }) => ({
  ...transform,
  x: 0,
  y: row && list ? _.clamp(transform.y, list.top - row.top, list.top + list.height - row.bottom) : transform.y,
})

interface RowProps {
  effect: EffectSummary
  from: string
  position: number
  was?: number // the default position, where it differs
  onUp?: () => void
  onDown?: () => void
}

const Row = ({ effect, from, position, was, onUp, onDown }: RowProps) => {
  const name = `${from}: ${effect.label}`
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: effect.id,
  })
  const arrow = (icon: string, title: string, onClick: () => void) => (
    <button
      type="button"
      title={title}
      aria-label={`${title}: ${name}`}
      disabled={!onClick}
      onClick={onClick}
      className="w-6 h-6 rounded-sm bg-primary disabled:opacity-30"
    >
      <i className={icon} />
    </button>
  )

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={classNames(
        'flex items-center gap-2 px-2 py-1.5 text-sm rounded-md bg-primary-darker',
        isDragging && 'relative z-10 ring-2 ring-primary-light',
      )}
    >
      <button
        type="button"
        ref={setActivatorNodeRef}
        {...attributes}
        {...listeners}
        aria-label={`Drag ${name}`}
        className="px-1 cursor-grab text-gray touch-none"
      >
        <i className="fa-solid fa-grip-vertical" />
      </button>
      <p className="w-8 text-right shrink-0 text-gray">#{position}</p>
      <div className="min-w-0 grow">
        <p className="text-xs truncate text-gray" title={from}>
          {from}
        </p>
        <p className="font-bold leading-snug">{effect.label}</p>
      </div>
      {!!was && <p className="text-xs shrink-0 text-orange-300">was #{was}</p>}
      <p className={classNames('w-20 text-xs text-center capitalize shrink-0', KIND_COLOR[effect.kind])}>
        {effect.kind}
      </p>
      <div className="flex gap-1 text-xs shrink-0">
        {arrow('fa-solid fa-chevron-up', 'Move up', onUp)}
        {arrow('fa-solid fa-chevron-down', 'Move down', onDown)}
      </div>
    </div>
  )
}

/** The order of snapshots and auras, for the current team or for one Compare setup (0 is the main one). */
export const BuffOrderModal = observer(({ setup, note }: { setup?: number; note?: string }) => {
  const { modalStore, teamStore, calculatorStore, setupStore } = useStore()

  const isCompare = _.isNumber(setup)
  const target = isCompare ? (setup === 0 ? setupStore.main : setupStore.comparing[setup - 1]) : null
  const effects = (isCompare ? setupStore.effects[setup]?.list : calculatorStore.effects?.list) || []
  const defaults = (isCompare ? setupStore.effects[setup]?.defaults : calculatorStore.effects?.defaults) || []
  const saved = (isCompare ? target?.effectOrder : teamStore.effectOrder) || []

  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )

  // a new array every time: the calculation only notices a new one, and Compare may share it with a saved team
  const save = (next: string[]) => {
    if (!isCompare) return teamStore.setValue('effectOrder', next)
    if (setup === 0) return setupStore.setValue('main', { ...setupStore.main, effectOrder: next })
    const comparing = [...setupStore.comparing]
    comparing[setup - 1] = { ...comparing[setup - 1], effectOrder: next }
    setupStore.setValue('comparing', comparing)
  }

  const ids = _.map(effects, 'id')
  const move = (from: number, to: number) => save(mergeOrder([...saved], arrayMove(ids, from, to)))
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (over && active.id !== over.id) move(_.indexOf(ids, active.id), _.indexOf(ids, over.id))
  }

  // "Firefly • Ascension 6 Passive"; a relic or Light Cone is named by its wearer and what it is
  const fromOf = ({ id, source }: EffectSummary) => {
    const [owner, type, key] = id.split(':')
    const gear = type === 'lc' ? 'Light Cone' : +key >= 300 ? 'Planar Ornament' : 'Relic Set'
    return `${findCharacter(owner)?.name} • ${type === 'kit' ? source : gear}`
  }

  return (
    <div className="px-5 py-4 space-y-3 text-white rounded-lg bg-primary-dark w-[560px] max-w-[95vw]">
      <div>
        <p className="text-lg font-bold">Buff Order{target ? `: ${target.name}` : ''}</p>
        <p className="text-xs text-gray">
          Effects run from top to bottom. Passives that are always on are not listed: they keep updating, so every entry
          counts them.
        </p>
        {note && <p className="mt-1 text-xs text-desc">{note}</p>}
        <dl className="mt-2 space-y-0.5 text-xs">
          {_.map(KIND_HELP, (help, kind: keyof typeof KIND_HELP) => (
            <div key={kind} className="flex gap-2">
              <dt className={classNames('w-16 shrink-0 capitalize', KIND_COLOR[kind])}>{kind}</dt>
              <dd className="text-gray">{help}</dd>
            </div>
          ))}
        </dl>
      </div>
      {effects.length ? (
        <DndContext sensors={sensors} collisionDetection={closestCenter} modifiers={[keepInList]} onDragEnd={onDragEnd}>
          <SortableContext items={ids} strategy={verticalListSortingStrategy}>
            <div className="space-y-1 max-h-[60vh] overflow-y-auto">
              {_.map(effects, (effect, i) => (
                <Row
                  key={effect.id}
                  effect={effect}
                  from={fromOf(effect)}
                  position={i + 1}
                  was={defaults[i] === effect.id ? undefined : _.indexOf(defaults, effect.id) + 1}
                  onUp={i > 0 ? () => move(i, i - 1) : undefined}
                  onDown={i < effects.length - 1 ? () => move(i, i + 1) : undefined}
                />
              ))}
            </div>
          </SortableContext>
        </DndContext>
      ) : (
        <p className="py-4 text-sm text-center text-gray">This team has no Snapshot or Aura effects.</p>
      )}
      <div className="flex justify-end gap-2">
        <GhostButton title="Reset to Default" onClick={() => save([])} disabled={!saved.length} />
        <PrimaryButton title="Close" onClick={() => modalStore.closeModal()} />
      </div>
    </div>
  )
})
