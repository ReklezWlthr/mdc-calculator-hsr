import {
  closestCenter,
  DndContext,
  DragEndEvent,
  KeyboardSensor,
  PointerSensor,
  useSensor,
  useSensors,
} from '@dnd-kit/core'
import {
  arrayMove,
  SortableContext,
  sortableKeyboardCoordinates,
  useSortable,
  verticalListSortingStrategy,
} from '@dnd-kit/sortable'
import { CSS } from '@dnd-kit/utilities'
import { LineResult } from '@src/core/engine/rotation/calculate'
import { ActiveSnapshot } from '@src/core/engine/snapshots'
import { TalentType } from '@src/domain/constant'
import { RotationLine, RotationState } from '@src/domain/rotation'
import { CheckboxInput } from '@src/presentation/components/inputs/checkbox'
import { SelectInput } from '@src/presentation/components/inputs/select_input'
import { TextInput } from '@src/presentation/components/inputs/text_input'
import classNames from 'classnames'
import _ from 'lodash'
import { useState } from 'react'
import { Damage } from './damage'
import { GROUP_LABELS, snapshotName } from './labels'

interface LineProps {
  line: RotationLine
  position: number
  result: LineResult
  states: RotationState[]
  groups: TalentType[]
  casts: ActiveSnapshot[] // what a cast line can name
  selected: boolean
  marked: boolean
  onSelect: () => void
  onMark: (value: boolean) => void
  onChange: (line: Partial<RotationLine>) => void
  onDuplicate: () => void
  onRemove: () => void
}

const ActionButton = ({
  icon,
  text,
  label,
  active,
  onClick,
}: {
  icon: string
  text: string
  label: string
  active?: boolean
  onClick: () => void
}) => (
  <button
    type="button"
    aria-label={label}
    aria-pressed={active}
    onClick={onClick}
    className={classNames(
      'px-2 py-0.5 rounded-md duration-200 shrink-0 whitespace-nowrap',
      active ? 'bg-primary-lighter text-white' : 'text-gray hover:bg-primary-light hover:text-white',
    )}
  >
    <i className={classNames('mr-1.5', icon)} />
    {text}
  </button>
)

const Line = ({
  line,
  position,
  result,
  states,
  groups,
  casts,
  selected,
  marked,
  onSelect,
  onMark,
  onChange,
  onDuplicate,
  onRemove,
}: LineProps) => {
  const [open, setOpen] = useState(false)
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: line.id,
  })
  const name = `line ${position}`
  const changes = _.size(line.changes)
  const lostState = !!line.state && !_.find(states, ['id', line.state])
  const isCast = line.type === 'cast'
  const recast = line.recast || []
  const castOn = !!_.find(result?.snapshots, ['id', line.effect])

  return (
    <div
      ref={setNodeRef}
      style={{ transform: CSS.Translate.toString(transform), transition }}
      className={classNames(
        'px-2 py-2 space-y-1.5 rounded-lg bg-primary-dark',
        selected && 'ring-2 ring-primary-lighter',
        isDragging && 'relative z-10',
      )}
    >
      <div className="flex items-center gap-2">
        <CheckboxInput checked={marked} onClick={onMark} />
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
        <p className="w-6 text-right text-gray shrink-0">{position}</p>
        {isCast ? (
          <>
            <p className="font-bold shrink-0">Cast</p>
            <SelectInput
              value={line.effect || ''}
              placeholder="Choose a buff"
              options={_.map(casts, (effect) => ({ value: effect.id, name: snapshotName(effect) }))}
              onChange={(effect) => onChange({ effect })}
              style="w-60"
              small
            />
          </>
        ) : (
          <>
            <SelectInput
              value={line.group}
              options={_.map(_.uniq([...groups, line.group]), (value) => ({ value, name: GROUP_LABELS[value] }))}
              onChange={(value) => onChange({ group: value as TalentType, rows: {} })}
              style="w-36"
              small
            />
            <p className="text-gray">&times;</p>
            <TextInput
              type="number"
              value={String(line.count)}
              onChange={(value) => onChange({ count: _.clamp(parseInt(value) || 0, 0, 999) })}
              max={999}
              style="!w-14"
              small
            />
          </>
        )}
        <SelectInput
          value={lostState ? 'lost' : line.state || 'normal'}
          options={[
            { value: 'normal', name: 'Normal' },
            ..._.map(states, (state) => ({ value: state.id, name: state.name })),
            ...(lostState ? [{ value: 'lost', name: 'Deleted state' }] : []),
          ]}
          onChange={(value) => value !== 'lost' && onChange({ state: value === 'normal' ? null : value })}
          style="w-32"
          small
        />
        {isCast ? (
          <p className="ml-auto text-xs text-gray">No damage</p>
        ) : (
          <div className="grid grid-cols-3 gap-2 ml-auto text-sm text-right w-72 shrink-0 tabular-nums">
            <p>
              <Damage value={result?.total[0]} />
            </p>
            <p>
              <Damage value={result?.total[1]} />
            </p>
            <p className="font-bold text-desc">
              <Damage value={result?.total[2]} />
            </p>
          </div>
        )}
      </div>
      <div className="flex items-center gap-1 text-xs pl-14">
        {isCast ? (
          <p className="px-2 mr-auto text-gray">Casts the buff again, so later lines hold its new values.</p>
        ) : (
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            className="px-2 py-0.5 mr-auto rounded-md text-gray hover:bg-primary-light hover:text-white"
          >
            {_.filter(result?.rows, 'ticked').length} of {_.size(result?.rows)} hits counted
            <i className={classNames('ml-1 fa-solid fa-caret-down duration-200', open && '-rotate-180')} />
          </button>
        )}
        <ActionButton
          icon={selected ? 'fa-solid fa-check' : 'fa-solid fa-sliders'}
          text={selected ? 'Done' : changes ? `Modifiers (${changes} changed)` : 'Modifiers'}
          label={selected ? `Stop editing ${name}` : `Edit modifiers of ${name}`}
          active={selected}
          onClick={onSelect}
        />
        <ActionButton icon="fa-solid fa-copy" text="Duplicate" label={`Duplicate ${name}`} onClick={onDuplicate} />
        <ActionButton icon="fa-solid fa-trash" text="Remove" label={`Remove ${name}`} onClick={onRemove} />
      </div>
      {lostState && <p className="text-xs text-orange-300 pl-14">Its state was deleted, so it uses Normal.</p>}
      {!isCast && !_.isEmpty(result?.snapshots) && (
        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 text-xs pl-16">
          <p className="text-gray">Held buffs</p>
          {_.map(result.snapshots, (effect) => {
            const marked = _.includes(recast, effect.id)
            // the line that first casts it has nothing to cast again
            const first = effect.since === position - 1 && !marked
            return (
              <div className="flex items-center gap-1.5" key={effect.id} title={effect.label}>
                {!first && (
                  <CheckboxInput
                    small
                    checked={marked}
                    onClick={(v) => onChange({ recast: v ? [...recast, effect.id] : _.without(recast, effect.id) })}
                  />
                )}
                <p>{snapshotName(effect)}</p>
                <p className="text-gray">
                  {marked ? 'recast here' : first ? 'cast here' : `from line ${effect.since + 1}`}
                </p>
              </div>
            )
          })}
        </div>
      )}
      {isCast && line.effect && !castOn && (
        <p className="text-xs text-orange-300 pl-14">This buff is off on this line, so nothing is cast.</p>
      )}
      {!isCast && !_.size(result?.rows) && (
        <p className="text-xs text-orange-300 pl-14">Nothing to count for this ability right now.</p>
      )}
      {open && (
        <div className="space-y-1 text-xs pl-14">
          {_.map(result?.rows, ({ row, ticked, totals }, index) => (
            <div className="flex items-center gap-3" key={`${row.key}_${index}`}>
              <CheckboxInput checked={ticked} onClick={(v) => onChange({ rows: { ...line.rows, [row.key]: v } })} />
              <p className={classNames('truncate', !ticked && 'text-gray')}>
                {row.scaling.name}
                {row.kind !== 'hit' && ' (Super Break)'}
              </p>
              <div className="grid grid-cols-3 gap-2 ml-auto text-right w-72 shrink-0 tabular-nums">
                <p>
                  <Damage value={totals[0]} />
                </p>
                <p>
                  <Damage value={totals[1]} />
                </p>
                <p>
                  <Damage value={totals[2]} />
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

export const LineList = ({
  lines,
  results,
  states,
  groups,
  casts,
  selected,
  marked,
  onSelect,
  onMark,
  onReorder,
  onChange,
  onDuplicate,
  onRemove,
}: {
  lines: RotationLine[]
  results: LineResult[]
  states: RotationState[]
  groups: TalentType[]
  casts: ActiveSnapshot[]
  selected: string
  marked: string[]
  onSelect: (id: string) => void
  onMark: (id: string, value: boolean) => void
  onReorder: (lines: RotationLine[]) => void
  onChange: (id: string, line: Partial<RotationLine>) => void
  onDuplicate: (id: string) => void
  onRemove: (id: string) => void
}) => {
  const sensors = useSensors(
    useSensor(PointerSensor, { activationConstraint: { distance: 4 } }),
    useSensor(KeyboardSensor, { coordinateGetter: sortableKeyboardCoordinates }),
  )
  const onDragEnd = ({ active, over }: DragEndEvent) => {
    if (!over || active.id === over.id) return
    const from = _.findIndex(lines, ['id', active.id])
    const to = _.findIndex(lines, ['id', over.id])
    onReorder(arrayMove(lines, from, to))
  }

  return (
    <DndContext sensors={sensors} collisionDetection={closestCenter} onDragEnd={onDragEnd}>
      <SortableContext items={_.map(lines, 'id')} strategy={verticalListSortingStrategy}>
        <div className="space-y-2">
          {_.map(lines, (line, i) => (
            <Line
              key={line.id}
              line={line}
              position={i + 1}
              result={results[i]}
              states={states}
              groups={groups}
              casts={casts}
              selected={selected === line.id}
              marked={_.includes(marked, line.id)}
              onSelect={() => onSelect(line.id)}
              onMark={(value) => onMark(line.id, value)}
              onChange={(next) => onChange(line.id, next)}
              onDuplicate={() => onDuplicate(line.id)}
              onRemove={() => onRemove(line.id)}
            />
          ))}
        </div>
      </SortableContext>
    </DndContext>
  )
}
