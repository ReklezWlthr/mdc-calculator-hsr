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
import { TalentType } from '@src/domain/constant'
import { RotationLine, RotationState } from '@src/domain/rotation'
import { CheckboxInput } from '@src/presentation/components/inputs/checkbox'
import { SelectInput } from '@src/presentation/components/inputs/select_input'
import { TextInput } from '@src/presentation/components/inputs/text_input'
import classNames from 'classnames'
import _ from 'lodash'
import { useState } from 'react'
import { damage, GROUP_LABELS } from './labels'

interface LineProps {
  line: RotationLine
  position: number
  result: LineResult
  states: RotationState[]
  groups: TalentType[]
  selected: boolean
  marked: boolean
  onSelect: () => void
  onMark: (value: boolean) => void
  onChange: (line: Partial<RotationLine>) => void
  onDuplicate: () => void
  onRemove: () => void
}

const IconButton = ({ icon, label, onClick }: { icon: string; label: string; onClick: () => void }) => (
  <button
    type="button"
    title={label}
    aria-label={label}
    onClick={onClick}
    className="w-7 h-7 rounded-md duration-200 bg-primary hover:bg-primary-light shrink-0"
  >
    <i className={icon} />
  </button>
)

const Line = ({
  line,
  position,
  result,
  states,
  groups,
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
        <SelectInput
          value={line.group}
          options={_.map(_.uniq([...groups, line.group]), (value) => ({ value, name: GROUP_LABELS[value] }))}
          onChange={(value) => onChange({ group: value as TalentType, rows: {} })}
          style="w-40"
          small
        />
        <p className="text-gray">&times;</p>
        <TextInput
          type="number"
          value={String(line.count)}
          onChange={(value) => onChange({ count: _.max([parseInt(value) || 0, 0]) })}
          style="!w-14"
          small
        />
        <SelectInput
          value={lostState ? 'lost' : line.state || 'normal'}
          options={[
            { value: 'normal', name: 'Normal' },
            ..._.map(states, (state) => ({ value: state.id, name: state.name })),
            ...(lostState ? [{ value: 'lost', name: 'Deleted state' }] : []),
          ]}
          onChange={(value) => value !== 'lost' && onChange({ state: value === 'normal' ? null : value })}
          style="w-36"
          small
        />
        <div className="flex justify-end gap-1 ml-auto text-xs">
          <button
            type="button"
            onClick={onSelect}
            aria-pressed={selected}
            className={classNames(
              'px-2 h-7 rounded-md duration-200 shrink-0 whitespace-nowrap',
              selected ? 'bg-primary-lighter' : 'bg-primary hover:bg-primary-light',
            )}
          >
            <i className="mr-1 fa-solid fa-sliders" />
            {changes ? `${changes} changed` : 'Modifiers'}
          </button>
          <IconButton icon="fa-solid fa-copy" label={`Duplicate ${name}`} onClick={onDuplicate} />
          <IconButton icon="fa-solid fa-trash" label={`Remove ${name}`} onClick={onRemove} />
        </div>
      </div>
      <div className="flex items-center gap-3 pl-14 text-xs">
        <button
          type="button"
          onClick={() => setOpen((prev) => !prev)}
          aria-expanded={open}
          className="text-gray hover:text-white"
        >
          {_.filter(result?.rows, 'ticked').length} of {_.size(result?.rows)} rows
          <i className={classNames('ml-1 fa-solid fa-caret-down duration-200', open && '-rotate-180')} />
        </button>
        {lostState && <p className="text-orange-300">Its state was deleted, so it uses Normal.</p>}
        {!_.size(result?.rows) && <p className="text-orange-300">Nothing to count for this ability right now.</p>}
        <div className="grid grid-cols-3 gap-2 ml-auto text-right w-72 tabular-nums">
          <p>{damage(result?.total[0])}</p>
          <p>{damage(result?.total[1])}</p>
          <p className="font-bold text-desc">{damage(result?.total[2])}</p>
        </div>
      </div>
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
                <p>{damage(totals[0])}</p>
                <p>{damage(totals[1])}</p>
                <p>{damage(totals[2])}</p>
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
