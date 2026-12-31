import { CAST_BY } from '@src/core/engine/rotation/castBy'
import { markRows } from '@src/core/utils/modifierName'
import { techniqueKey, techniques } from '@src/core/engine/rotation/casts'
import { HYACINE } from '@src/core/engine/rotation/characters/hyacine'
import { TALLY_KEYS } from '@src/core/engine/rotation/characters/tallyFields'
import { ABILITY_GROUPS, isDamageRow, isFrozenRow, runSettings } from '@src/core/engine/rotation/calculate'
import {
  realChanges,
  captureSettings,
  defaultTargets,
  resolveSettings,
  globalKey,
  storeSetting,
  hasMemosprite,
} from '@src/core/engine/rotation/settings'
import { abilityRows } from '@src/core/engine/rowDamage'
import { useAfterPaint } from '@src/core/hooks/useAfterPaint'
import { readRotation, SetupRef, teamTargets, useRotationSource } from '@src/core/hooks/useRotationSource'
import { findCharacter } from '@src/core/utils/finder'
import { useStore } from '@src/data/providers/app_store_provider'
import { TalentType } from '@src/domain/constant'
import { Rotation, RotationLine, SettingChanges } from '@src/domain/rotation'
import { CommonModal } from '@src/presentation/components/common_modal'
import { GhostButton } from '@src/presentation/components/ghost.button'
import { SelectInput } from '@src/presentation/components/inputs/select_input'
import { PrimaryButton } from '@src/presentation/components/primary.button'
import { BuffOrderModal } from '../components/modals/buff_order_modal'
import { EnemyModal } from '../components/modals/enemy_modal'
import { FilledLine, QuickFillModal } from '../components/modals/quick_fill_modal'
import { SavedRotationsModal } from '../components/modals/saved_rotations_modal'
import { StatPriorityModal } from '../components/modals/stat_priority_modal'
import { actorsOf, loadRotation } from '@src/core/engine/rotation/saved'
import { AddStrip } from '../components/rotation/add_strip'
import { Damage } from '../components/rotation/damage'
import { newId } from '../components/rotation/labels'
import { NameInput } from '../components/rotation/name_input'
import { LineList } from '../components/rotation/line_list'
import { describe, SettingsPanel } from '../components/rotation/settings_panel'
import classNames from 'classnames'
import _ from 'lodash'
import { toJS } from 'mobx'
import { observer } from 'mobx-react-lite'
import { useMemo, useState } from 'react'

type Selection = { type: 'normal' } | { type: 'state' | 'line'; id: string }

const NORMAL: Selection = { type: 'normal' }

// offered to everyone, so that an action with no damage still has a place in the order
const ALWAYS = [TalentType.BA, TalentType.SKILL, TalentType.ULT]

const RotationContent = observer(({ setup }: { setup: SetupRef }) => {
  const store = useStore()
  const { calculatorStore, modalStore } = store
  const source = useRotationSource(setup)
  const { team, rotation, schema, input, enemyKey, effectOrder } = source
  const result = source.result

  const [selection, setSelection] = useState<Selection>(NORMAL)
  const [marked, setMarked] = useState<string[]>([])
  const [filter, setFilter] = useState('')

  // every change makes a new rotation, so a callback held by an open modal reads the latest one
  const update = (next: (prev: Rotation) => Partial<Rotation>) => {
    const prev = toJS(source.read())
    source.write({ ...prev, ...next(prev) })
  }
  const updateLine = (id: string, line: Partial<RotationLine>) =>
    update((prev) => ({ lines: _.map(prev.lines, (item) => (item.id === id ? { ...item, ...line } : item)) }))

  const members = _.compact(_.map(team, 'cId'))
  const nameOf = (cId: string) => findCharacter(cId)?.name

  // everyone's stats under Normal, for the ability lists and the enemy preview
  const normalStats = useMemo(
    () => runSettings(input, resolveSettings(schema, rotation.base, [rotation.normal])).finalStats,
    [rotation.base, rotation.normal, schema, enemyKey, effectOrder],
  )

  const groupsOf = _.fromPairs(
    _.map(members, (cId) => {
      const stats = normalStats[_.findIndex(team, ['cId', cId])]
      return [
        cId,
        _.filter(
          ABILITY_GROUPS,
          // one that only freezes is still an action, though its DMG is counted on the enemy's turn
          (type) =>
            _.includes(ALWAYS, type) ||
            // these two only heal, which Little Ica's tally counts
            (cId === HYACINE && (type === TalentType.SERVANT_T || type === TalentType.TECH)) ||
            (!!stats && _.some(abilityRows(stats, type), (row) => isDamageRow(row) || isFrozenRow(row))),
        ),
      ]
    }),
  )

  const used = techniques(schema, rotation.base, toJS(rotation.normal))

  // only someone with a line can be picked out, so a filter that has nobody left shows everything
  const actors = _.intersection(members, [
    ...actorsOf(rotation.lines),
    ..._.flatMap(result.lines, (item) => _.map(item.members, 'cId')),
  ])
  const only = _.includes(actors, filter) ? filter : ''
  // those with damage of their own, which can include someone without a line
  const dealers = _.filter(members, (cId) => result.byCharacter[cId]?.[2] > 0)

  // a Sub takes Main's lines and settings, with targets for its own team
  const copyMain = () => {
    const copy = () => {
      const { buffed, exEidolon } = source
      const targets = teamTargets(toJS(team), input.artifacts, {
        liveOnly: store.settingStore.settings.liveOnly,
        buffed,
        exEidolon,
      })
      source.write(loadRotation(toJS(readRotation(store, 0)), targets))
      setSelection(NORMAL)
      setMarked([])
      setFilter('')
    }
    if (!rotation.lines.length) return copy()
    confirm("Copy Main's Rotation", 'This replaces the lines of this setup. Its team and modifiers stay.', copy)
  }

  // every snapshot some line or Normal has on
  const { casts, onNormal } = useMemo(() => {
    const normal = resolveSettings(schema, rotation.base, [rotation.normal])
    const onNormal = runSettings(input, normal, { held: {}, recast: [] }).snapshots.on
    return { casts: _.uniqBy([...onNormal, ..._.flatMap(result.lines, 'snapshots')], 'id'), onNormal }
  }, [result])

  // buffs some earlier line or Normal has on, which a line has lost
  const off = _.map(rotation.lines, (item, i) => {
    if (item.type === 'cast' || item.type === 'aha' || item.type === 'dot') return []
    // what a line further down casts was never on to begin with
    const toCome = (id: string) =>
      _.some(
        rotation.lines,
        (other) => !other.type && other.character === id.split(':')[0] && _.includes(CAST_BY[id], other.group),
      ) ||
      // everyone in an Aha Instant uses their Elation Skill
      (_.includes(CAST_BY[id], TalentType.SERVANT) &&
        _.includes(result.participants, id.split(':')[0]) &&
        _.some(rotation.lines, { type: 'aha' }))
    const had = _.reject(onNormal, (effect) => toCome(effect.id))
    const known = _.uniqBy([...had, ..._.flatMap(_.take(result.lines, i), 'snapshots')], 'id')
    // only those that some line of the same character shows as counting
    const own = _.filter(result.lines, (_line, at) => rotation.lines[at]?.character === item.character)
    const counted = _.filter(_.flatMap(own, 'snapshots'), 'matters')
    return _.filter(
      _.differenceBy(known, result.lines[i]?.snapshots || [], 'id'),
      (effect) => !!_.find(counted, ['id', effect.id]),
    )
  })
  // the layers under a line's own changes, or under a state's
  // a line's Normal includes what has been cast by then
  const normalFor = (id?: string) => result.lines[_.findIndex(rotation.lines, ['id', id])]?.normal || rotation.normal
  const below = (stateId?: string | null, lineId?: string) => [
    normalFor(lineId),
    _.find(rotation.states, ['id', stateId])?.changes || {},
  ]
  // a counter typed on a line is that line's own change, like one made under its Modifiers
  const setCounter = (id: string, key: string, value: number) => {
    const item = _.find(rotation.lines, ['id', id])
    const slot = _.findIndex(team, ['cId', item.character])
    const written: SettingChanges = {}
    _.forEach([false, true], (memo) => {
      if (memo && !(hasMemosprite(team[slot]) && key in (schema.forms[slot].memo || {}))) return
      const stored = storeSetting(schema, slot, key, value, memo)
      written[stored.key] = stored.value
    })
    const real = realChanges(schema, rotation.base, below(item.state, id), written)
    updateLine(id, {
      changes: { ..._.omit(toJS(item.changes), _.keys(written)), ...real },
    })
  }
  // a change in words: the name and the value apart, as the line colors the value
  const inWords = (key: string, value: any, verb: string) => {
    const { who, what, note, tag, value: shown } = describe(schema, key, value)
    // `verb` stays apart until the list is built, so a note can go between it and the name
    const entry = { key, who, what, tag, note, verb: '', value: String(shown), raw: value }
    if (key.startsWith('c|')) return { ...entry, value: value.toggled ? `+${shown}`.replace('+-', '-') : 'off' }
    if (_.isBoolean(value)) return { ...entry, verb, value: shown.toLowerCase() }
    // a number or a choice is a setting, so it must not read as an amount of damage or stats
    return { ...entry, verb }
  }
  const changesOf = (item: RotationLine) =>
    _.map(
      // an Aha Instant shows its Punchline on the line itself
      _.omit(
        realChanges(schema, rotation.base, below(item.state, item.id), item.changes),
        item.type === 'aha' ? [globalKey('punchline')] : [],
      ) as SettingChanges,
      (value, key) => inWords(key, value, ''),
    )
  /** What a line has from the layers under its own changes. */
  const inEffect = (item: RotationLine, key: string) => {
    if (key in item.changes) return item.changes[key]
    const layers = below(item.state, item.id)
    const stored = Object.assign({}, ...layers)
    if (key in stored) return stored[key]
    const under = resolveSettings(schema, rotation.base, layers)
    const [kind, cId, memo, form] = key.split('|')
    if (kind === 'g') return under.globalMod[cId]
    // a modifier that no layer under this line has is not there at all
    if (kind === 'c') return undefined
    const slot = _.findIndex(team, ['cId', cId])
    return (+memo ? under.forms[slot]?.memo : under.forms[slot])?.[form]
  }
  /**
   * A line's changes, with those the line above already had set apart. One that the line above had and this line has
   * dropped is a change of its own, or it would look as if it still held.
   */
  const describeChanges = (item: RotationLine) => {
    const at = _.findIndex(rotation.lines, ['id', item.id])
    const own = changesOf(item)
    const above = at > 0 ? changesOf(rotation.lines[at - 1]) : []
    const [repeated, changed] = _.partition(own, (change) =>
      _.some(above, (other) => other.key === change.key && _.isEqual(other.raw, change.raw)),
    )
    const dropped = _.compact(
      _.map(above, ({ key, raw }) => {
        // a tally is worked out on each line, not carried down
        if (_.some(own, ['key', key]) || _.includes(TALLY_KEYS, key)) return null
        const value = inEffect(item, key)
        if (key.startsWith('c|'))
          return _.isEqual(value, raw) ? null : inWords(key, value || { ...raw, toggled: false }, '')
        if (value === undefined || String(value) === String(raw)) return null
        return inWords(key, value, 'back to')
      }),
    )
    const named = (list: typeof own) =>
      _.map(markRows(list), (change) => ({
        ...change,
        name: _.compact([change.what, change.mark && `(${change.mark})`, change.verb]).join(' '),
      }))
    return { changed: named([...changed, ...dropped]), repeated: named(repeated) }
  }

  const confirm = (title: string, desc: string, onConfirm: () => void) =>
    modalStore.openModal(
      <CommonModal icon="fa-solid fa-question-circle text-yellow" title={title} desc={desc} onConfirm={onConfirm} />,
    )

  const reset = (label: string, base: Rotation['base'], normal: () => SettingChanges) =>
    confirm(label, 'This replaces every Baseline setting. States and lines keep their own changes.', () =>
      update(() => ({ base, normal: normal() })),
    )

  // a new line starts under the state and changes of the line above
  const fillLines = (filled: FilledLine[]) => {
    setSelection(NORMAL)
    setMarked([])
    setFilter('')
    update((prev) => ({
      normal: { ...defaultTargets(schema), ...prev.normal },
      lines: _.map(filled, (item) => ({ ...item, id: newId(), state: null, changes: {}, rows: {} })),
    }))
  }

  const addLine = (character: string, group: TalentType) => {
    const above = _.last(rotation.lines)
    // a filter must not hide the line just added
    if (only && character !== only) setFilter('')
    const next: RotationLine = {
      id: newId(),
      character,
      group,
      count: 1,
      state: above?.state || null,
      // an Instant's Punchline is its own, not the next attack's
      changes: _.omit(_.cloneDeep(toJS(above?.changes) || {}), [
        ...TALLY_KEYS,
        ...(above?.type === 'aha' ? [globalKey('punchline')] : []),
      ]),
      rows: {},
    }
    update((prev) => ({
      normal: { ...defaultTargets(schema), ...prev.normal },
      lines: [...prev.lines, next],
    }))
  }

  // a line the whole team takes part in
  const addTeamLine = (type: 'aha' | 'dot') => {
    const above = _.last(rotation.lines)
    const next: RotationLine = {
      id: newId(),
      type,
      group: TalentType.NONE,
      count: 1,
      state: above?.state || null,
      changes: _.omit(_.cloneDeep(toJS(above?.changes) || {}), [
        ...TALLY_KEYS,
        // an Instant after an Instant keeps its Punchline
        ...(type === 'dot' && above?.type === 'aha' ? [globalKey('punchline')] : []),
      ]),
      rows: {},
    }
    update((prev) => ({
      normal: { ...defaultTargets(schema), ...prev.normal },
      lines: [...prev.lines, next],
    }))
  }

  // A buff trigger goes at the end, with the settings of the last line that has the buff on, so that a line which
  // switched it off is passed over. Normal stands in if no line has it.
  const addTrigger = (effect: string) => {
    const has = (_line: RotationLine, i: number) => !!_.find(result.lines[i]?.snapshots, ['id', effect])
    const source = _.findLast(rotation.lines, has)
    const next: RotationLine = {
      id: newId(),
      type: 'cast',
      effect,
      group: TalentType.NONE,
      count: 1,
      state: source?.state || null,
      changes: _.omit(_.cloneDeep(toJS(source?.changes) || {}), [
        ...TALLY_KEYS,
        ...(source?.type === 'aha' ? [globalKey('punchline')] : []),
      ]),
      rows: {},
    }
    update((prev) => ({
      normal: { ...defaultTargets(schema), ...prev.normal },
      lines: [...prev.lines, next],
    }))
  }

  // another character keeps the ability only if they have it, and never the choice of hits
  const changeLine = (id: string, next: Partial<RotationLine>) => {
    const item = _.find(rotation.lines, ['id', id])
    if (!next.character) return updateLine(id, next)
    // picking who already acts must not clear the chosen hits
    if (next.character === item.character) return
    const groups = groupsOf[next.character]
    const group = _.includes(groups, item.group) ? item.group : groups[0]
    updateLine(id, { ...next, group, rows: {}, target: undefined })
  }

  const addState = () => {
    const state = { id: newId(), name: `State ${rotation.states.length + 1}`, changes: {} }
    update((prev) => ({ states: [...prev.states, state] }))
    setSelection({ type: 'state', id: state.id })
  }

  const line = selection.type === 'line' ? _.find(rotation.lines, ['id', selection.id]) : undefined
  const state = selection.type === 'state' ? _.find(rotation.states, ['id', selection.id]) : undefined
  // what was selected may have been removed
  const current: Selection = line || state ? selection : NORMAL

  // whose modifiers and enemy preview to show
  const focus =
    (line?.type !== 'cast' && _.includes(members, line?.character) && line.character) || only || actors[0] || members[0]

  const onChanges = (next: (prev: SettingChanges) => SettingChanges) => {
    // a setting put back to what the layers below give is not kept as a change
    const tidy = (prev: SettingChanges, stateId?: string, lineId?: string) => {
      const result = next(prev)
      const written = _.pickBy(result, (value, key) => value !== prev[key])
      const real = realChanges(
        schema,
        rotation.base,
        stateId || lineId ? below(stateId, lineId) : [rotation.normal],
        written,
      )
      return _.omit(result, _.difference(_.keys(written), _.keys(real)))
    }
    if (line)
      return updateLine(line.id, {
        changes: tidy(toJS(_.find(source.read().lines, ['id', line.id]).changes), line.state, line.id),
      })
    if (state)
      return update((prev) => ({
        states: _.map(prev.states, (item) => (item.id === state.id ? { ...item, changes: tidy(item.changes) } : item)),
      }))
    update((prev) => ({ normal: next(prev.normal) }))
  }

  if (!members.length)
    return (
      <div className="w-full p-5 text-white">
        <div className="flex items-center justify-center w-full text-xl rounded-lg h-[66vh] bg-primary-darker">
          Add characters in Team Setup to build a rotation.
        </div>
      </div>
    )

  return (
    // on the Compare page it sits under the setup cards and scrolls with them
    <div className={classNames('w-full', setup === null && 'customScrollbar')}>
      <div
        className={classNames(
          'grid w-full grid-cols-3 gap-5 text-white max-w-[1200px] mx-auto',
          setup === null ? 'p-5' : 'pb-5',
        )}
      >
        <div className="col-span-2 space-y-3">
          <div className="flex justify-end gap-2">
            {setup !== null && (
              <div className="flex items-center gap-3 mr-auto">
                <p className="font-bold">{setup ? `Sub ${setup}` : 'Main'} rotation</p>
                {!!setup && !!readRotation(store, 0).lines.length && (
                  <GhostButton title="Copy from Main" onClick={copyMain} />
                )}
              </div>
            )}
            <PrimaryButton
              onClick={() =>
                modalStore.openModal(
                  <SavedRotationsModal
                    setup={setup}
                    team={members}
                    defaults={defaultTargets(schema)}
                    onLoad={() => {
                      setSelection(NORMAL)
                      setMarked([])
                      setFilter('')
                    }}
                  />,
                )
              }
              title="Saved Rotations"
              style="whitespace-nowrap"
            />
            <PrimaryButton
              onClick={() =>
                modalStore.openModal(
                  <EnemyModal stats={normalStats[_.findIndex(team, ['cId', focus])]} compare={setup !== null} />,
                )
              }
              title="Enemy Setting"
              style="whitespace-nowrap"
            />
            <PrimaryButton
              onClick={() =>
                modalStore.openModal(
                  <BuffOrderModal
                    setup={setup === null ? undefined : setup}
                    note="In a rotation, this order applies to buffs triggered at the same moment. A held buff counts for everything triggered after it, wherever it sits here."
                  />,
                )
              }
              title="Buff Order"
              style="whitespace-nowrap"
            />
            <PrimaryButton
              onClick={() => modalStore.openModal(<StatPriorityModal setup={setup} />)}
              title="Stat Priority"
              style="whitespace-nowrap"
              disabled={!(result.total[2] > 0)}
            />
          </div>
          <section aria-labelledby="rotation-states" className="p-3 space-y-3 rounded-lg bg-primary-darker">
            <div>
              <h2 id="rotation-states" className="font-bold">
                States
              </h2>
              <p className="text-xs text-gray">
                Every line starts from Baseline. Add a state for modifiers that several lines share, such as an active
                Ultimate, then pick it on those lines.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2 text-sm">
              {_.map([{ id: null, name: 'Baseline' }, ...rotation.states], (item) => {
                const active = item.id ? current.type === 'state' && current.id === item.id : current.type === 'normal'
                return (
                  <button
                    type="button"
                    key={item.id || 'normal'}
                    aria-pressed={active}
                    onClick={() => setSelection(item.id ? { type: 'state', id: item.id } : NORMAL)}
                    className={classNames(
                      'px-3 py-1 rounded-lg duration-200',
                      active ? 'bg-primary-lighter' : 'bg-primary hover:bg-primary-light',
                    )}
                  >
                    {active && <i className="mr-1.5 text-xs fa-solid fa-pen" />}
                    {item.name || 'Unnamed state'}
                  </button>
                )
              })}
              <button
                type="button"
                onClick={addState}
                className="px-3 py-1 border border-dashed rounded-lg border-primary-lighter text-gray hover:text-white"
              >
                <i className="mr-1.5 text-xs fa-solid fa-plus" />
                New state
              </button>
            </div>
            {!state && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <p className="text-gray">
                  Baseline starts from{' '}
                  {rotation.base === 'off' ? 'everything off' : 'the defaults, with most stacks already built up'}.
                  Start over from:
                </p>
                <div className="flex gap-2 ml-auto">
                  <GhostButton
                    title="Reset to defaults"
                    onClick={() => reset('Reset to Defaults', 'defaults', () => defaultTargets(schema))}
                  />
                  <GhostButton
                    title="All off"
                    onClick={() =>
                      reset('All Off', 'off', () => ({
                        ...defaultTargets(schema),
                        // nor any Technique
                        ..._.fromPairs(_.map(members, (cId) => [techniqueKey(cId), false])),
                      }))
                    }
                  />
                  <GhostButton
                    title={setup === null ? 'Copy of Calculator' : 'Copy of Compare'}
                    tooltip={
                      setup === null
                        ? 'Takes the values set on the Damage Calculator now'
                        : 'Takes the values this setup has on the Compare page now'
                    }
                    disabled={!_.some(source.screen().forms)}
                    onClick={() =>
                      reset(setup === null ? 'Copy of Calculator' : 'Copy of Compare', 'defaults', () => ({
                        ...defaultTargets(schema),
                        ...captureSettings(
                          schema,
                          // plain copies, as what is captured is kept
                          _.mapValues(source.screen(), (value) => toJS(value)) as any,
                          newId,
                        ),
                      }))
                    }
                  />
                </div>
              </div>
            )}
            {!state && !!used.length && (
              <div className="flex flex-wrap items-center gap-2 text-xs">
                <p
                  className="text-gray"
                  title="Used before the battle. A buff that an ability also gives follows this once a line uses that ability."
                >
                  Techniques used:
                </p>
                {_.map(used, (item) => (
                  <button
                    type="button"
                    key={item.cId}
                    aria-pressed={item.used}
                    onClick={() => update(() => ({ normal: item.flipped() }))}
                    className={classNames(
                      'px-2 py-0.5 rounded-md duration-200',
                      item.used ? 'bg-primary-lighter' : 'bg-primary text-gray hover:bg-primary-light',
                    )}
                  >
                    <i className={classNames('mr-1.5 fa-solid', item.used ? 'fa-check' : 'fa-minus')} />
                    {nameOf(item.cId)}
                  </button>
                ))}
              </div>
            )}
            {state && (
              <div className="flex items-center gap-2 text-xs">
                <p className="text-gray">Name</p>
                <NameInput
                  key={state.id}
                  value={state.name}
                  onCommit={(name) =>
                    update((prev) => ({
                      states: _.map(prev.states, (item) => (item.id === state.id ? { ...item, name } : item)),
                    }))
                  }
                />
                <div className="ml-auto">
                  <GhostButton
                    title="Delete state"
                    onClick={() =>
                      confirm('Delete State', 'Lines using it fall back to Baseline.', () => {
                        update((prev) => ({ states: _.reject(prev.states, ['id', state.id]) }))
                        setSelection(NORMAL)
                      })
                    }
                  />
                </div>
              </div>
            )}
          </section>
          {!!marked.length && (
            <div className="flex items-center gap-2 text-xs">
              <p>{marked.length} selected</p>
              <SelectInput
                placeholder="Give them a state"
                options={[
                  { value: 'normal', name: 'Baseline' },
                  ..._.map(rotation.states, (item) => ({ value: item.id, name: item.name })),
                ]}
                onChange={(value) => {
                  update((prev) => ({
                    lines: _.map(prev.lines, (item) =>
                      _.includes(marked, item.id) ? { ...item, state: value === 'normal' ? null : value } : item,
                    ),
                  }))
                  setMarked([])
                }}
                style="w-44"
                small
              />
              <button type="button" className="text-gray hover:text-white" onClick={() => setMarked([])}>
                Clear
              </button>
            </div>
          )}
          <div className="flex items-end justify-between pt-2 pr-2">
            <div className="flex items-center gap-3">
              <h2 className="font-bold">Lines</h2>
              {actors.length > 1 && (
                <SelectInput
                  value={only || 'all'}
                  options={[
                    { value: 'all', name: 'Everyone' },
                    ..._.map(actors, (cId) => ({ value: cId, name: `Only ${nameOf(cId)}` })),
                  ]}
                  onChange={(value) => {
                    setFilter(value === 'all' ? '' : value)
                    setMarked([])
                  }}
                  style="w-52"
                  small
                />
              )}
            </div>
            <div className="grid grid-cols-3 gap-2 text-xs font-bold text-right w-72">
              <p>Base</p>
              <p>CRIT</p>
              <p>Average</p>
            </div>
          </div>
          {!rotation.lines.length && (
            <p className="py-4 text-sm text-center text-gray">
              Add your team&apos;s actions in the order they happen. Each one can be anyone&apos;s.
            </p>
          )}
          <LineList
            lines={rotation.lines}
            results={result.lines}
            states={rotation.states}
            groupsOf={groupsOf}
            members={members}
            only={only}
            casts={casts}
            off={off}
            describeChanges={describeChanges}
            selected={current.type === 'line' ? current.id : null}
            marked={marked}
            onSelect={(id) =>
              setSelection(current.type === 'line' && current.id === id ? NORMAL : { type: 'line', id })
            }
            onMark={(id, value) => setMarked((prev) => (value ? [...prev, id] : _.without(prev, id)))}
            onReorder={(lines) => update(() => ({ lines: toJS(lines) }))}
            onChange={changeLine}
            onCounter={setCounter}
            onDuplicate={(id) =>
              update((prev) => {
                const at = _.findIndex(prev.lines, ['id', id])
                const source = _.cloneDeep(prev.lines[at])
                const changes = _.omit(source.changes, TALLY_KEYS)
                const copy = { ..._.omit(source, 'ended'), changes, id: newId() }
                return { lines: [...prev.lines.slice(0, at + 1), copy, ...prev.lines.slice(at + 1)] }
              })
            }
            onSplit={(id) =>
              update((prev) => {
                const at = _.findIndex(prev.lines, ['id', id])
                const source = _.cloneDeep(prev.lines[at])
                // a run out mark and a typed running value happen once, on the first of them
                const rest = { ..._.omit(source, 'ended'), changes: _.omit(source.changes, TALLY_KEYS), count: 1 }
                const parts = [
                  { ...source, count: 1 },
                  ..._.times(source.count - 1, () => ({ ..._.cloneDeep(rest), id: newId() })),
                ]
                return { lines: [...prev.lines.slice(0, at), ...parts, ...prev.lines.slice(at + 1)] }
              })
            }
            onRemove={(id) => {
              update((prev) => ({ lines: _.reject(prev.lines, ['id', id]) }))
              setMarked((prev) => _.without(prev, id))
            }}
          />
          <AddStrip
            members={members}
            groupsOf={groupsOf}
            last={_.findLast(rotation.lines, (item) => _.includes(members, item.character))?.character}
            onAdd={addLine}
          />
          <div className="flex justify-center gap-2">
            <button
              type="button"
              onClick={() =>
                modalStore.openModal(
                  <QuickFillModal
                    members={members}
                    groupsOf={groupsOf}
                    replaces={rotation.lines.length}
                    onFill={fillLines}
                  />,
                )
              }
              title="Write lines from how often each ability is used"
              className="px-4 py-1 text-sm border border-dashed rounded-lg border-primary-lighter text-gray hover:text-white"
            >
              <i className="mr-1.5 text-xs fa-solid fa-bolt" />
              Quick Fill
            </button>
            <button
              type="button"
              onClick={() => addTeamLine('dot')}
              title="Every DoT, Freeze and Entanglement on the enemy, once"
              className="px-4 py-1 text-sm border border-dashed rounded-lg border-primary-lighter text-gray hover:text-white"
            >
              <i className="mr-1.5 text-xs fa-solid fa-plus" />
              Add enemy turn
            </button>
            {!!result.participants.length && (
              <button
                type="button"
                onClick={() => addTeamLine('aha')}
                title="Everyone's Elation Skill in turn, at one Punchline"
                className="px-4 py-1 text-sm border border-dashed rounded-lg border-primary-lighter text-gray hover:text-white"
              >
                <i className="mr-1.5 text-xs fa-solid fa-plus" />
                Add Aha Instant
              </button>
            )}
            {!!casts.length && (
              <button
                type="button"
                onClick={() => addTrigger(casts[0]?.id)}
                title="Trigger a held buff again without dealing damage"
                className="px-4 py-1 text-sm border border-dashed rounded-lg border-primary-lighter text-gray hover:text-white"
              >
                <i className="mr-1.5 text-xs fa-solid fa-plus" />
                Add buff trigger
              </button>
            )}
          </div>
          <div className="px-3 py-3 space-y-2 rounded-lg bg-primary-darker tabular-nums">
            {dealers.length > 1 && (
              <div className="pb-2 space-y-1 text-sm border-b border-primary-light">
                {_.map(dealers, (cId) => (
                  <div key={cId} className="flex items-center gap-2">
                    <p className="truncate">{nameOf(cId)}</p>
                    <p className="text-xs text-gray">
                      {_.round((result.byCharacter[cId][2] / result.total[2]) * 100, 1)}%
                    </p>
                    <div className="grid grid-cols-3 gap-2 ml-auto text-right w-72 shrink-0">
                      {_.map(result.byCharacter[cId], (value, i) => (
                        <p key={i} className={classNames(i === 2 && 'font-bold text-red')}>
                          <Damage value={value} />
                        </p>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            )}
            <div className="flex items-center gap-6">
              <p className="mr-auto font-bold leading-7 whitespace-nowrap">Team total</p>
              {_.map(['Base', 'CRIT', 'Average'], (label, i) => (
                <p key={label} className="flex items-center gap-2 leading-7">
                  <span className="text-xs text-gray">{label}</span>
                  <span className={classNames(i === 2 && 'text-lg font-bold text-red')}>
                    <Damage value={result.total[i]} />
                  </span>
                </p>
              ))}
            </div>
          </div>
          <p className="text-xs text-gray">
            Each character&apos;s share is what they deal, including extra hits on others&apos; lines. A held buff keeps
            the value from the line that triggered it, until it is triggered again, one of its own settings or its
            target changes, or it is turned off and on.
          </p>
        </div>
        <SettingsPanel
          title={line ? `Line ${_.findIndex(rotation.lines, ['id', line.id]) + 1}` : state ? state.name : 'Baseline'}
          hint={
            line
              ? `Changes apply to this line only, on top of ${
                  _.find(rotation.states, ['id', line.state])?.name || 'Baseline'
                }.`
              : state
                ? 'Changes apply to every line that uses this state, on top of Baseline.'
                : 'Every line starts from these.'
          }
          onBack={current.type === 'normal' ? undefined : () => setSelection(NORMAL)}
          focus={focus}
          setup={setup}
          normal={line ? normalFor(line.id) : rotation.normal}
          rotation={rotation}
          schema={schema}
          team={team}
          stateId={state?.id || line?.state || null}
          line={line}
          changes={line ? line.changes : state ? state.changes : rotation.normal}
          onChanges={onChanges}
        />
      </div>
    </div>
  )
})

/**
 * The rotation of the Calculator's team, or of a Compare setup. Working it out takes long enough to be felt on the way
 * in, so a spinner is put up first and the numbers follow once that has been drawn.
 */
export const RotationEditor = ({ setup }: { setup: SetupRef }) => {
  const ready = useAfterPaint()
  if (ready) return <RotationContent setup={setup} />
  return (
    <div className="flex items-center justify-center w-full gap-2 py-5 text-sm text-gray" role="status">
      <i className="fa-solid fa-spinner fa-spin" />
      Calculating the rotation...
    </div>
  )
}

export const RotationPage = () => <RotationEditor setup={null} />
