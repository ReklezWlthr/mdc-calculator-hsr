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
import { findCharacter } from '@src/core/utils/finder'
import { globalKey } from '@src/core/engine/rotation/settings'
import { TALLY_KEY } from '@src/core/engine/rotation/tally'
import { LineResult, LineSnapshot } from '@src/core/engine/rotation/calculate'
import { ActiveSnapshot } from '@src/core/engine/snapshots'
import { SummonName, TalentType } from '@src/domain/constant'
import { RotationLine, RotationState } from '@src/domain/rotation'
import { CheckboxInput } from '@src/presentation/components/inputs/checkbox'
import { SelectInput } from '@src/presentation/components/inputs/select_input'
import { TextInput } from '@src/presentation/components/inputs/text_input'
import { Tooltip } from '@src/presentation/components/tooltip'
import classNames from 'classnames'
import _ from 'lodash'
import { Fragment, useState } from 'react'
import { ActorSelect } from './actor_select'
import { Damage } from './damage'
import { groupLabel, holderName, REASON_LABELS, snapshotName, statTexts } from './labels'

interface LineProps {
  line: RotationLine
  position: number
  result: LineResult
  states: RotationState[]
  groups: TalentType[] // the abilities of who acts
  members: string[] // the team's character IDs
  locked: boolean // only some lines are shown, so their order cannot be changed
  casts: ActiveSnapshot[] // what a buff trigger line can name
  off: ActiveSnapshot[] // had by an earlier line or by Normal, and off here
  changed: string[] // the line's own changes, in words
  selected: boolean
  marked: boolean
  onSelect: () => void
  onMark: (value: boolean) => void
  onChange: (line: Partial<RotationLine>) => void
  onCounter: (key: string, value: number) => void
  onTrigger: () => void
  onDuplicate: () => void
  onRemove: () => void
}

// the buttons that unfold something on a line
const FOLD_BUTTON = 'px-2 py-0.5 rounded-md text-gray hover:bg-primary-light hover:text-white'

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

/** One held buff: whose, how much, and where it comes from. The tooltip lists everything it gives. */
const HeldBuff = ({
  effect,
  character,
  position,
  named,
}: {
  effect: LineSnapshot
  character?: string // who acts; left out, the holder is always named
  position: number
  named: boolean
}) => {
  const texts = statTexts(effect.values)
  const [holder] = effect.values
  // only said when someone other than who acts has it
  const who = holder && (holder.cId !== character || holder.memo) ? `${holderName(holder)} gets ` : ''
  const full = _.map(
    _.groupBy([...effect.values, ...effect.others], holderName),
    (values, name) => `${name}: ${statTexts(values).join(', ')}`,
  )
  const source = effect.since === position - 1 ? REASON_LABELS[effect.reason] : `from line ${effect.since + 1}`

  return (
    <div className="flex items-baseline gap-2" title={[effect.label, ...full].join('\n')}>
      {named && <p className="shrink-0">{snapshotName(effect)}</p>}
      <p className="truncate text-desc tabular-nums">
        {who}
        {_.take(texts, 2).join(', ')}
        {texts.length > 2 && ` +${texts.length - 2} more`}
      </p>
      {source && <p className="ml-auto text-gray shrink-0">{source}</p>}
    </div>
  )
}

/** How a rule of one character's kit plays out in a rotation, kept behind an icon. */
const Rule = ({ title, children }: { title: string; children: string }) => (
  <Tooltip title={title} body={<p className="font-normal w-72">{children}</p>} position="top" containerStyle="shrink-0">
    <i className="text-xs fa-solid fa-circle-info" aria-label={`${title}: ${children}`} />
  </Tooltip>
)

const ODE_RULE =
  "Demiurge attacks with Minuet unless you pick an ally. A lone Chrysos Heir with a one-time Ode gets it unasked. A whole-battle Ode needs one line on that Heir, or its switch in Normal. One-time Odes stay on until End buff. Dan Heng's and Hyacine's Odes come with any use."
const TALLY_RULE =
  "The tally starts at 0 and counts what Hyacine and Little Ica heal on these lines, overhealing included. Little Ica's Memosprite Skill deals damage from it, then clears half (12% at Eidolon 6). Add a Memosprite Talent line for each heal of Little Ica's Talent. A tally you type replaces the running one from that line on. A memosprite is healed only while the lines have it on the field: Evey leaves after an enhanced Memosprite Skill, Netherwing after its Talent line."

const RECORDS: Record<string, { label: string; rule: string }> = {
  '1406': {
    label: 'Patron tally',
    rule: 'The tally starts at 0 and takes a share of the non-True DMG on these lines, raised by her SPD and Eidolons. The Ultimate deals True DMG from what it held as the line began, then clears it. The figure shown is the Average one. A tally you type replaces the running one from that line on.',
  },
  '1512': {
    label: 'E1 tally',
    rule: "The tally starts at 0 and takes all non-True DMG on these lines. The Songbirds' Memosprite Skill deals True DMG from what it held as the line began, then clears half. The figure shown is the Average one. A tally you type replaces the running one from that line on.",
  },
}

const Line = ({
  line,
  position,
  result,
  states,
  groups,
  members,
  locked,
  casts,
  off,
  changed,
  selected,
  marked,
  onSelect,
  onMark,
  onChange,
  onCounter,
  onTrigger,
  onDuplicate,
  onRemove,
}: LineProps) => {
  const [open, setOpen] = useState(false)
  const [earlier, setEarlier] = useState(false)
  const [ending, setEnding] = useState(false)
  const { attributes, listeners, setNodeRef, setActivatorNodeRef, transform, transition, isDragging } = useSortable({
    id: line.id,
    disabled: locked,
  })
  const name = `line ${position}`
  const lostState = !!line.state && !_.find(states, ['id', line.state])
  const isCast = line.type === 'cast'
  const isBreak = line.type === 'break'
  const isAha = line.type === 'aha'
  const absent = !isCast && !isAha && !_.includes(members, line.character)
  const count = (
    <>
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
  )
  const cast = isCast ? _.find(result?.snapshots, ['id', line.effect]) : undefined
  // a buff that only a teammate has, and no hit here reads, would only be noise, unless this line triggers it
  const held = _.filter(result?.snapshots, (effect) => effect.matters || effect.castHere)
  // buffs carried over from a line above are folded away until asked for
  const fresh = _.filter(held, (effect) => effect.since === position - 1)
  const older = _.size(held) - _.size(fresh)
  const tally = result?.tally
  const aimed = _.filter(result?.casts.cast, (item) => !!item.targets.length)
  const switched = _.filter(result?.casts.cast, (item) => !item.targets.length && item.fresh)
  const canEnd = result?.casts.on || []
  const ended = _.filter(canEnd, (item) => _.includes(line.ended, item.id))

  const hasNumbers = !isCast && (isBreak || !!_.size(result?.rows) || line.type === 'dot')
  const pickers = _.map(aimed, (item) => (
    <div className={classNames('flex items-center gap-2 text-xs', !hasNumbers && 'justify-end')} key={item.id}>
      <p className="truncate text-gray" title={item.idle ? item.text : `${item.text} on`}>
        {item.idle ? item.text : `${item.text} on`}
      </p>
      {item.idle && <Rule title="Demiurge's Odes">{ODE_RULE}</Rule>}
      <div className="shrink-0">
        <SelectInput
          value={item.target || ''}
          placeholder={item.idle || 'Nobody'}
          options={[
            ...(item.idle ? [{ value: '', name: item.idle }] : []),
            ..._.map(item.targets, (cId) => ({ value: cId, name: findCharacter(cId)?.name })),
          ]}
          onChange={(target) => onChange({ target })}
          style={item.idle ? 'w-40' : 'w-32'}
          small
        />
      </div>
    </div>
  ))

  const hitRow = ({ row, ticked, totals, cId }: LineResult['rows'][number], index: number) => (
    <div className="flex items-center gap-3" key={`${row.key}_${index}`}>
      <CheckboxInput
        checked={ticked}
        onClick={(v) => onChange({ rows: { ...line.rows, [cId ? `${cId}:${row.key}` : row.key]: v } })}
      />
      <p className={classNames('truncate', !ticked && 'text-gray')}>
        {row.scaling.name}
        {row.kind !== 'hit' && ' (Super Break)'}
      </p>
      <div className="grid grid-cols-3 gap-2 ml-auto text-right w-72 shrink-0 tabular-nums">
        {_.map(totals, (value, i) => (
          <p key={i}>
            <Damage value={value} />
          </p>
        ))}
      </div>
    </div>
  )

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
          disabled={locked}
          aria-label={`Drag ${name}`}
          title={locked ? 'Show everyone to reorder' : undefined}
          className="px-1 cursor-grab text-gray touch-none disabled:opacity-30 disabled:cursor-not-allowed"
        >
          <i className="fa-solid fa-grip-vertical" />
        </button>
        <p className="w-6 text-right text-gray shrink-0">{position}</p>
        {isCast ? (
          <>
            <p className="font-bold shrink-0">Trigger</p>
            <SelectInput
              value={line.effect || ''}
              placeholder="Choose a buff"
              options={[
                ..._.map(casts, (effect) => ({ value: effect.id, name: snapshotName(effect) })),
                // a rotation from another team can name a buff that nobody here gives
                ...(line.effect && !_.find(casts, ['id', line.effect])
                  ? [{ value: line.effect, name: `${findCharacter(line.effect.split(':')[0])?.name}: not available` }]
                  : []),
              ]}
              onChange={(effect) => onChange({ effect })}
              style="w-60"
              small
            />
          </>
        ) : isAha ? (
          <>
            <p className="font-bold shrink-0">Aha Instant</p>
            <p className="text-xs text-gray">Punchline</p>
            <TextInput
              type="number"
              value={String(result?.punchline ?? 0)}
              onChange={(value) =>
                onChange({ changes: { ...line.changes, [globalKey('punchline')]: Math.max(0, parseInt(value) || 0) } })
              }
              style="!w-16"
              small
            />
            {count}
          </>
        ) : (
          <>
            <ActorSelect
              value={line.character}
              members={members}
              label={`Who acts on ${name}`}
              onChange={(character) => onChange({ character })}
            />
            <SelectInput
              value={line.type || line.group}
              options={[
                ..._.map(_.uniq(line.type ? groups : [...groups, line.group]), (value) => ({
                  value: value as string,
                  name: groupLabel(value as TalentType, line.character),
                })),
                { value: 'dot', name: 'DoT tick' },
                { value: 'break', name: 'Weakness Break' },
              ]}
              onChange={(value) =>
                onChange(
                  value === 'dot' || value === 'break'
                    ? { type: value, rows: {}, target: undefined }
                    : { type: undefined, group: value as TalentType, rows: {}, target: undefined },
                )
              }
              style="w-32"
              small
            />
            {count}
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
          style="w-28"
          small
        />
        {/* a line with nothing to hit, like a support's Skill, only holds its place in the order */}
        {/* one with no damage has that space free for whom its buff goes to */}
        {!hasNumbers && !!aimed.length && <div className="min-w-0 ml-auto w-72">{pickers}</div>}
        {hasNumbers && (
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
          <div className="min-w-0 px-2 mr-auto">
            {cast && <HeldBuff effect={cast} position={position} named={false} />}
          </div>
        ) : isBreak ? (
          <p className="px-2 mr-auto text-gray">One Weakness Break hit</p>
        ) : !_.size(result?.rows) ? (
          <span className="mr-auto" />
        ) : (
          <button
            type="button"
            onClick={() => setOpen((prev) => !prev)}
            aria-expanded={open}
            className={classNames(FOLD_BUTTON, 'mr-auto')}
          >
            {_.filter(result?.rows, 'ticked').length} of {_.size(result?.rows)} {line.type === 'dot' ? 'DoTs' : 'hits'}{' '}
            counted
            <i className={classNames('ml-1 fa-solid fa-caret-down duration-200', open && '-rotate-180')} />
          </button>
        )}
        {!isCast && _.some(held, 'matters') && (
          <ActionButton
            icon="fa-solid fa-bolt"
            text="Trigger above"
            label={`Add a buff trigger above ${name}`}
            onClick={onTrigger}
          />
        )}
        {!!canEnd.length && (
          <ActionButton
            icon="fa-solid fa-hourglass-end"
            text="End buff"
            label={`Mark a buff as run out at ${name}`}
            active={ending}
            onClick={() => setEnding((prev) => !prev)}
          />
        )}
        <ActionButton
          icon={selected ? 'fa-solid fa-check' : 'fa-solid fa-sliders'}
          text={selected ? 'Done' : 'Modifiers'}
          label={selected ? `Stop editing ${name}` : `Edit modifiers of ${name}`}
          active={selected}
          onClick={onSelect}
        />
        <ActionButton icon="fa-solid fa-copy" text="Duplicate" label={`Duplicate ${name}`} onClick={onDuplicate} />
        <ActionButton icon="fa-solid fa-trash" text="Remove" label={`Remove ${name}`} onClick={onRemove} />
      </div>
      {/* what this line assumes of its character's stacks, two of them; the rest are under Modifiers */}
      {hasNumbers && !!_.size(result?.counters) && (
        <div className="flex items-center gap-4 text-xs pl-16">
          {_.map(_.take(result.counters, 2), (item) => (
            <div className="flex items-center min-w-0 gap-2" key={item.key}>
              <p className="truncate text-gray" title={item.text}>
                {item.text}
              </p>
              <div className="shrink-0">
                <TextInput
                  type="number"
                  value={String(item.value)}
                  onChange={(value) => onCounter(item.key, _.clamp(Number(value) || 0, 0, item.max ?? 1e9))}
                  style={item.value > 999 ? '!w-24' : '!w-14'}
                  small
                />
              </div>
            </div>
          ))}
          {result.counters.length > 2 && (
            <button
              type="button"
              onClick={() => !selected && onSelect()}
              className={classNames(FOLD_BUTTON, 'shrink-0')}
            >
              +{result.counters.length - 2} more
            </button>
          )}
        </div>
      )}
      {tally && (
        <div className="flex items-center gap-2 text-xs pl-16">
          {tally.own ? (
            <>
              <p className="text-gray">Healing tally</p>
              <TextInput
                type="number"
                value={String(Math.round(tally.before))}
                onChange={(value) => onCounter(TALLY_KEY, Math.max(Number(value) || 0, 0))}
                style="!w-24"
                small
              />
              <p className="truncate text-gray">
                {!!tally.healed && (
                  <>
                    heals <span className="text-desc">+{Math.round(tally.healed).toLocaleString()}</span>
                    {!!tally.sprites.length && (
                      <span title={_.map(tally.sprites, (cId) => SummonName[cId]).join(', ')}>
                        {' '}
                        with {tally.sprites.length} {tally.sprites.length === 1 ? 'memosprite' : 'memosprites'}
                      </span>
                    )}
                    {tally.boosted && ' and Ode to Sky'},{' '}
                  </>
                )}
                leaves <span className="text-white">{Math.round(tally.after).toLocaleString()}</span>
              </p>
            </>
          ) : (
            <p className="truncate text-gray">
              Adds <span className="text-desc">{Math.round(tally.healed).toLocaleString()}</span> to Little Ica&apos;s
              healing tally{tally.boosted && ' with Ode to Sky'}
            </p>
          )}
          <Rule title="Little Ica's healing tally">{TALLY_RULE}</Rule>
        </div>
      )}
      {_.map(result?.records, (record) => (
        <div className="flex items-center gap-2 text-xs pl-16" key={record.cId}>
          <p className="text-gray">{RECORDS[record.cId].label}</p>
          <TextInput
            type="number"
            value={String(Math.round(record.before[2]))}
            onChange={(value) => onCounter(record.key, Math.max(Number(value) || 0, 0))}
            style="!w-24"
            small
          />
          <p className="truncate text-gray">
            leaves <span className="text-white">{Math.round(record.after[2]).toLocaleString()}</span>
          </p>
          <Rule title={RECORDS[record.cId].label}>{RECORDS[record.cId].rule}</Rule>
        </div>
      ))}
      {!!result?.sky && (
        <p className="text-xs truncate text-gray pl-16">
          Gives Hyacine <span className="text-white">{result.sky} stacks of Ode to Sky</span>
        </p>
      )}
      {ending && !!canEnd.length && (
        <div className="space-y-1 text-xs pl-14">
          <p className="text-gray">Ran out as of this line, until it is cast again:</p>
          {_.map(canEnd, (item) => (
            <div className="flex items-center gap-3" key={item.id}>
              <CheckboxInput
                checked={_.includes(line.ended, item.id)}
                onClick={(value) =>
                  onChange({ ended: value ? [...(line.ended || []), item.id] : _.without(line.ended, item.id) })
                }
              />
              <p>
                {findCharacter(item.id.split(':')[0])?.name}: {item.text}
              </p>
            </div>
          ))}
        </div>
      )}
      {!ending && !!ended.length && (
        <p className="text-xs truncate text-gray pl-16">Ran out here: {_.map(ended, 'text').join(', ')}</p>
      )}
      {!!switched.length && (
        <p className="text-xs truncate text-gray pl-16" title={_.map(switched, 'text').join('\n')}>
          Switches on: <span className="text-white">{_.map(switched, 'text').join(', ')}</span>
        </p>
      )}
      {hasNumbers && <div className="pl-16">{pickers}</div>}
      {!!changed.length && (
        <p className="text-xs truncate text-gray pl-16" title={changed.join('\n')}>
          Changed: <span className="text-white">{_.take(changed, 2).join(', ')}</span>
          {changed.length > 2 && ` +${changed.length - 2} more`}
        </p>
      )}
      {lostState && <p className="text-xs text-orange-300 pl-14">Its state was deleted, so it uses Normal.</p>}
      {!isCast && !(_.isEmpty(held) && _.isEmpty(off)) && (
        <div className="space-y-0.5 text-xs pl-16 pr-2" aria-label="Held buffs">
          {!!older && (
            <button
              type="button"
              aria-expanded={earlier}
              onClick={() => setEarlier((prev) => !prev)}
              className={classNames(FOLD_BUTTON, 'block w-fit -ml-2')}
            >
              {older} {older === 1 ? 'buff' : 'buffs'} held from earlier
              <i className={classNames('ml-1 fa-solid fa-caret-down duration-200', earlier && '-rotate-180')} />
            </button>
          )}
          {_.map(earlier ? held : fresh, (effect) => (
            <HeldBuff key={effect.id} effect={effect} character={line.character} position={position} named />
          ))}
          {_.map(off, (effect) => (
            <p key={effect.id} className="text-gray">
              {snapshotName(effect)} <span className="italic">off</span>
            </p>
          ))}
        </div>
      )}
      {isCast && line.effect && !cast && (
        <p className="text-xs text-orange-300 pl-14">
          This buff is not available on this line, so nothing is triggered.
        </p>
      )}
      {absent && (
        <p className="text-xs text-orange-300 pl-14">
          {findCharacter(line.character)?.name || 'Its character'} is not in this team, so this line counts nothing.
        </p>
      )}
      {isAha && !result?.members && (
        <p className="text-xs text-orange-300 pl-14">
          No one in this team has an Elation Skill, so this line counts nothing.
        </p>
      )}
      {!absent && line.type === 'dot' && !_.size(result?.rows) && (
        <p className="text-xs text-orange-300 pl-14">
          This character has no DoT on the enemy here. Switch one on under Modifiers.
        </p>
      )}
      {open && (
        <div className="space-y-1 text-xs pl-14">
          {/* an Aha Instant lists everyone in it, in the order they act, with their Elation Skill's hits */}
          {result?.members
            ? _.map(result.members, ({ cId, total }) => (
                <Fragment key={cId}>
                  <div className="flex items-center gap-3 pt-1 font-bold">
                    <p className="truncate">{findCharacter(cId)?.name}</p>
                    <div className="grid grid-cols-3 gap-2 ml-auto text-right w-72 shrink-0 tabular-nums">
                      {_.map(total, (value, i) => (
                        <p key={i}>
                          <Damage value={value} />
                        </p>
                      ))}
                    </div>
                  </div>
                  {_.map(_.filter(result.rows, { cId }), hitRow)}
                </Fragment>
              ))
            : _.map(result?.rows, hitRow)}
        </div>
      )}
    </div>
  )
}

export const LineList = ({
  lines,
  results,
  states,
  groupsOf,
  members,
  only,
  casts,
  off,
  describeChanges,
  selected,
  marked,
  onSelect,
  onMark,
  onReorder,
  onChange,
  onCounter,
  onTrigger,
  onDuplicate,
  onRemove,
}: {
  lines: RotationLine[]
  results: LineResult[]
  states: RotationState[]
  groupsOf: Record<string, TalentType[]> // by character ID
  members: string[]
  only: string // show this character's lines and the buff triggers, or everything
  casts: ActiveSnapshot[]
  off: ActiveSnapshot[][] // by line
  describeChanges: (line: RotationLine) => string[]
  selected: string
  marked: string[]
  onSelect: (id: string) => void
  onMark: (id: string, value: boolean) => void
  onReorder: (lines: RotationLine[]) => void
  onChange: (id: string, line: Partial<RotationLine>) => void
  onCounter: (id: string, key: string, value: number) => void
  onTrigger: (id: string) => void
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
          {_.map(lines, (line, i) =>
            only &&
            line.type !== 'cast' &&
            line.character !== only &&
            !_.find(results[i]?.members, ['cId', only]) ? null : (
              <Line
                key={line.id}
                line={line}
                position={i + 1}
                result={results[i]}
                states={states}
                groups={groupsOf[line.character] || []}
                members={members}
                locked={!!only}
                casts={casts}
                off={off[i]}
                changed={describeChanges(line)}
                selected={selected === line.id}
                marked={_.includes(marked, line.id)}
                onSelect={() => onSelect(line.id)}
                onMark={(value) => onMark(line.id, value)}
                onChange={(next) => onChange(line.id, next)}
                onCounter={(key, value) => onCounter(line.id, key, value)}
                onTrigger={() => onTrigger(line.id)}
                onDuplicate={() => onDuplicate(line.id)}
                onRemove={() => onRemove(line.id)}
              />
            ),
          )}
        </div>
      </SortableContext>
    </DndContext>
  )
}
