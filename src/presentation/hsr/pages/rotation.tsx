import { ABILITY_GROUPS, calculateRotation, isDamageRow, runSettings } from '@src/core/engine/rotation/calculate'
import {
  realChanges,
  buildSchema,
  captureSettings,
  defaultTargets,
  resolveSettings,
} from '@src/core/engine/rotation/settings'
import { calcResMult } from '@src/core/engine/enemyMath'
import { abilityRows } from '@src/core/engine/rowDamage'
import { buildCharacterConditionals } from '@src/core/hooks/useCalculator'
import { getTeamOutOfCombat } from '@src/core/utils/calculator'
import { findCharacter } from '@src/core/utils/finder'
import { useStore } from '@src/data/providers/app_store_provider'
import { Element } from '@src/domain/constant'
import { Rotation, RotationLine, SettingChanges } from '@src/domain/rotation'
import { CommonModal } from '@src/presentation/components/common_modal'
import { GhostButton } from '@src/presentation/components/ghost.button'
import { SelectInput } from '@src/presentation/components/inputs/select_input'
import { TextInput } from '@src/presentation/components/inputs/text_input'
import { PrimaryButton } from '@src/presentation/components/primary.button'
import { BuffOrderModal } from '../components/modals/buff_order_modal'
import { EnemyModal } from '../components/modals/enemy_modal'
import { SavedRotationsModal } from '../components/modals/saved_rotations_modal'
import { switchCharacter } from '@src/core/engine/rotation/saved'
import { Damage } from '../components/rotation/damage'
import { newId } from '../components/rotation/labels'
import { LineList } from '../components/rotation/line_list'
import { describe, SettingsPanel } from '../components/rotation/settings_panel'
import classNames from 'classnames'
import _ from 'lodash'
import { toJS } from 'mobx'
import { observer } from 'mobx-react-lite'
import { useMemo, useState } from 'react'

type Selection = { type: 'normal' } | { type: 'state' | 'line'; id: string }

const NORMAL: Selection = { type: 'normal' }

export const RotationPage = observer(() => {
  const { teamStore, calculatorStore, artifactStore, settingStore, modalStore } = useStore()
  const team = calculatorStore.team?.[0] ? calculatorStore.team : teamStore.characters
  const { liveOnly, buffed, exEidolon } = settingStore.settings
  const rotation = teamStore.rotation

  const [selection, setSelection] = useState<Selection>(NORMAL)
  const [marked, setMarked] = useState<string[]>([])

  // every change makes a new rotation, so a callback held by an open modal reads the latest one
  const update = (next: (prev: Rotation) => Partial<Rotation>) => {
    const prev = toJS(teamStore.rotation)
    teamStore.setValue('rotation', { ...prev, ...next(prev) })
  }
  const updateLine = (id: string, line: Partial<RotationLine>) =>
    update((prev) => ({ lines: _.map(prev.lines, (item) => (item.id === id ? { ...item, ...line } : item)) }))

  const buildConditionals = () => buildCharacterConditionals(team, { liveOnly, buffed, exEidolon })
  const schema = useMemo(
    () =>
      buildSchema(
        team,
        artifactStore.artifacts,
        buildConditionals(),
        getTeamOutOfCombat(team, artifactStore.artifacts),
      ),
    [team, artifactStore.artifacts, liveOnly, buffed, exEidolon],
  )

  const enemy = {
    enemy: calculatorStore.enemy,
    hp: calculatorStore.hp,
    toughness: calculatorStore.toughness,
    getDefMult: calculatorStore.getDefMult,
    getResMult: (element: Element, resPen: number, absolute?: boolean) =>
      calcResMult(calculatorStore.res, element, resPen, absolute),
    getEffRes: calculatorStore.getEffRes,
  }
  const input = {
    team,
    artifacts: artifactStore.artifacts,
    buildConditionals,
    schema,
    enemy,
    weakness: calculatorStore.weakness,
    effectOrder: teamStore.effectOrder,
  }
  const enemyKey = JSON.stringify([
    calculatorStore.enemy,
    calculatorStore.hp,
    calculatorStore.toughness,
    calculatorStore.level,
    calculatorStore.effRes,
    calculatorStore.res,
    calculatorStore.weakness,
  ])

  const character = _.find(team, (member) => !!member?.cId && member.cId === rotation.character)

  const result = useMemo(() => calculateRotation(input, rotation), [rotation, schema, enemyKey, teamStore.effectOrder])

  // the Normal stats of the chosen character, for the ability list and the enemy preview
  const normalStats = useMemo(() => {
    const index = _.findIndex(team, ['cId', character?.cId])
    if (!character) return undefined
    return runSettings(input, resolveSettings(schema, rotation.base, [rotation.normal])).finalStats[index]
  }, [character, rotation.base, rotation.normal, schema, teamStore.effectOrder])

  // the abilities with something to count under Normal
  const groups = normalStats
    ? _.filter(ABILITY_GROUPS, (type) => _.some(abilityRows(normalStats, type), isDamageRow))
    : []

  // every snapshot some line or Normal has on
  const { casts, onNormal } = useMemo(() => {
    if (!character) return { casts: [], onNormal: [] }
    const normal = resolveSettings(schema, rotation.base, [rotation.normal])
    const onNormal = runSettings(input, normal, { held: {}, recast: [] }).snapshots.on
    return { casts: _.uniqBy([...onNormal, ..._.flatMap(result.lines, 'snapshots')], 'id'), onNormal }
  }, [result])

  // buffs some earlier line or Normal has on, which a line has lost
  const off = _.map(rotation.lines, (item, i) => {
    if (item.type === 'cast') return []
    const known = _.uniqBy([...onNormal, ..._.flatMap(_.take(result.lines, i), 'snapshots')], 'id')
    // only those that some line shows as counting
    const counted = _.filter(_.flatMap(result.lines, 'snapshots'), 'matters')
    return _.filter(
      _.differenceBy(known, result.lines[i]?.snapshots || [], 'id'),
      (effect) => !!_.find(counted, ['id', effect.id]),
    )
  })
  // the layers under a line's own changes, or under a state's
  const below = (stateId?: string | null) => [rotation.normal, _.find(rotation.states, ['id', stateId])?.changes || {}]
  const describeChanges = (item: RotationLine) =>
    _.map(realChanges(schema, rotation.base, below(item.state), item.changes), (value, key) => {
      const { who, what, value: shown } = describe(schema, key, value)
      if (key.startsWith('c|')) return `${who}: ${what} ${value.toggled ? `+${shown}`.replace('+-', '-') : 'off'}`
      // a number or a choice is a setting, so it must not read as an amount of damage or stats
      return `${who}: ${what} ${_.isBoolean(value) ? shown.toLowerCase() : `set to ${shown}`}`
    })

  const confirm = (title: string, desc: string, onConfirm: () => void) =>
    modalStore.openModal(
      <CommonModal icon="fa-solid fa-question-circle text-yellow" title={title} desc={desc} onConfirm={onConfirm} />,
    )

  const chooseCharacter = (cId: string) => {
    if (cId === rotation.character) return
    update((prev) => switchCharacter(prev, cId, defaultTargets(schema)))
    setSelection(NORMAL)
    setMarked([])
  }

  const reset = (label: string, base: Rotation['base'], normal: () => SettingChanges) =>
    confirm(label, 'This replaces every Normal setting. States and lines keep their own changes.', () =>
      update(() => ({ base, normal: normal() })),
    )

  // a new line starts under the state and changes of the line above
  const append = (line: Pick<RotationLine, 'group'>) => {
    const above = _.last(rotation.lines)
    const next: RotationLine = {
      id: newId(),
      count: 1,
      state: above?.state || null,
      changes: _.cloneDeep(toJS(above?.changes) || {}),
      rows: {},
      ...line,
    }
    update((prev) => ({ lines: [...prev.lines, next] }))
  }
  const addAttack = () => append({ group: _.findLast(rotation.lines, (item) => !item.type)?.group || groups[0] })

  // A buff trigger takes its settings from the nearest line above that has the buff on, so that a line which
  // switched it off is passed over. Normal stands in if there is none, or a line below if Normal has it off too.
  const addTrigger = (effect: string, at = rotation.lines.length) => {
    const has = (_line: RotationLine, i: number) => !!_.find(result.lines[i]?.snapshots, ['id', effect])
    const above = _.findLast(_.take(rotation.lines, at), has)
    const source = above || (_.find(onNormal, ['id', effect]) ? undefined : _.find(rotation.lines, has))
    const next: RotationLine = {
      id: newId(),
      type: 'cast',
      effect,
      group: groups[0],
      count: 1,
      state: source?.state || null,
      changes: _.cloneDeep(toJS(source?.changes) || {}),
      rows: {},
    }
    update((prev) => ({ lines: [..._.take(prev.lines, at), next, ..._.drop(prev.lines, at)] }))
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

  const onChanges = (next: (prev: SettingChanges) => SettingChanges) => {
    // a setting put back to what the layers below give is not kept as a change
    const tidy = (prev: SettingChanges, stateId?: string) => {
      const result = next(prev)
      const written = _.pickBy(result, (value, key) => value !== prev[key])
      const real = realChanges(schema, rotation.base, stateId ? below(stateId) : [rotation.normal], written)
      return _.omit(result, _.difference(_.keys(written), _.keys(real)))
    }
    if (line)
      return updateLine(line.id, {
        changes: tidy(toJS(_.find(teamStore.rotation.lines, ['id', line.id]).changes), line.state),
      })
    if (state)
      return update((prev) => ({
        states: _.map(prev.states, (item) => (item.id === state.id ? { ...item, changes: tidy(item.changes) } : item)),
      }))
    update((prev) => ({ normal: next(prev.normal) }))
  }

  if (!_.some(team, (member) => !!member?.cId))
    return (
      <div className="w-full p-5 text-white">
        <div className="flex items-center justify-center w-full text-xl rounded-lg h-[66vh] bg-primary-darker">
          Add characters in Team Setup to build a rotation.
        </div>
      </div>
    )

  return (
    <div className="w-full customScrollbar">
      <div className="grid w-full grid-cols-3 gap-5 p-5 text-white max-w-[1200px] mx-auto">
        <div className="col-span-2 space-y-3">
          <div className="flex items-center gap-3">
            <p className="font-bold shrink-0">Total damage of</p>
            <SelectInput
              value={character?.cId || ''}
              placeholder="Choose a character"
              options={_.map(_.filter(team, 'cId'), (member) => ({
                value: member.cId,
                name: findCharacter(member.cId)?.name,
              }))}
              onChange={chooseCharacter}
              style="w-56"
            />
            <div className="flex gap-2 ml-auto">
              <PrimaryButton
                onClick={() =>
                  modalStore.openModal(
                    <SavedRotationsModal
                      team={_.compact(_.map(team, 'cId'))}
                      defaults={defaultTargets(schema)}
                      onLoad={() => {
                        setSelection(NORMAL)
                        setMarked([])
                      }}
                    />,
                  )
                }
                title="Saved Rotations"
                disabled={!character}
                style="whitespace-nowrap"
              />
              <PrimaryButton
                onClick={() => modalStore.openModal(<EnemyModal stats={normalStats} />)}
                title="Enemy Setting"
                style="whitespace-nowrap"
              />
              <PrimaryButton
                onClick={() =>
                  modalStore.openModal(
                    <BuffOrderModal note="In a rotation, this order applies to buffs triggered at the same moment. A held buff counts for everything triggered after it, wherever it sits here." />,
                  )
                }
                title="Buff Order"
                style="whitespace-nowrap"
              />
            </div>
          </div>
          {!character ? (
            <div className="flex items-center justify-center w-full px-6 text-center rounded-lg h-[50vh] bg-primary-darker">
              {rotation.character
                ? `${findCharacter(rotation.character)?.name} is no longer in this team. Put them back, or choose someone else above.`
                : 'Choose whose damage this rotation totals.'}
            </div>
          ) : (
            <>
              <section aria-labelledby="rotation-states" className="p-3 space-y-3 rounded-lg bg-primary-darker">
                <div>
                  <h2 id="rotation-states" className="font-bold">
                    States
                  </h2>
                  <p className="text-xs text-gray">
                    Every line starts from Normal. Add a state for modifiers that several lines share, such as an active
                    Ultimate, then pick it on those lines.
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2 text-sm">
                  {_.map([{ id: null, name: 'Normal' }, ...rotation.states], (item) => {
                    const active = item.id
                      ? current.type === 'state' && current.id === item.id
                      : current.type === 'normal'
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
                      Normal starts from {rotation.base === 'off' ? 'everything off' : 'the defaults'}. Start over from:
                    </p>
                    <div className="flex gap-2 ml-auto">
                      <GhostButton
                        title="Reset to defaults"
                        onClick={() => reset('Reset to Defaults', 'defaults', () => defaultTargets(schema))}
                      />
                      <GhostButton
                        title="All off"
                        onClick={() => reset('All Off', 'off', () => defaultTargets(schema))}
                      />
                      <GhostButton
                        title="Copy of Calculator"
                        tooltip="Takes the values set on the Damage Calculator now"
                        disabled={!_.some(calculatorStore.form)}
                        onClick={() =>
                          reset('Copy of Calculator', 'defaults', () => ({
                            ...defaultTargets(schema),
                            ...captureSettings(
                              schema,
                              {
                                forms: toJS(calculatorStore.form),
                                globalMod: toJS(calculatorStore.globalMod),
                                custom: toJS(calculatorStore.custom),
                                customDebuff: toJS(calculatorStore.customDebuff),
                              },
                              newId,
                            ),
                          }))
                        }
                      />
                    </div>
                  </div>
                )}
                {state && (
                  <div className="flex items-center gap-2 text-xs">
                    <p className="text-gray">Name</p>
                    <TextInput
                      value={state.name}
                      onChange={(name) =>
                        update((prev) => ({
                          states: _.map(prev.states, (item) => (item.id === state.id ? { ...item, name } : item)),
                        }))
                      }
                      style="!w-56"
                      small
                    />
                    <div className="ml-auto">
                      <GhostButton
                        title="Delete state"
                        onClick={() =>
                          confirm('Delete State', 'Lines using it fall back to Normal.', () => {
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
                      { value: 'normal', name: 'Normal' },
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
                <h2 className="font-bold">Lines</h2>
                <div className="grid grid-cols-3 gap-2 text-xs font-bold text-right w-72">
                  <p>Base</p>
                  <p>CRIT</p>
                  <p>Average</p>
                </div>
              </div>
              <LineList
                lines={rotation.lines}
                results={result.lines}
                states={rotation.states}
                groups={groups}
                casts={casts}
                off={off}
                describeChanges={describeChanges}
                character={character.cId}
                selected={current.type === 'line' ? current.id : null}
                marked={marked}
                onSelect={(id) =>
                  setSelection(current.type === 'line' && current.id === id ? NORMAL : { type: 'line', id })
                }
                onMark={(id, value) => setMarked((prev) => (value ? [...prev, id] : _.without(prev, id)))}
                onReorder={(lines) => update(() => ({ lines: toJS(lines) }))}
                onChange={updateLine}
                onTrigger={(id) => {
                  const at = _.findIndex(rotation.lines, ['id', id])
                  addTrigger(_.find(result.lines[at].snapshots, 'matters').id, at)
                }}
                onDuplicate={(id) =>
                  update((prev) => {
                    const at = _.findIndex(prev.lines, ['id', id])
                    const copy = { ..._.cloneDeep(prev.lines[at]), id: newId() }
                    return { lines: [...prev.lines.slice(0, at + 1), copy, ...prev.lines.slice(at + 1)] }
                  })
                }
                onRemove={(id) => {
                  update((prev) => ({ lines: _.reject(prev.lines, ['id', id]) }))
                  setMarked((prev) => _.without(prev, id))
                }}
              />
              <div className="flex justify-center gap-2">
                <button
                  type="button"
                  onClick={addAttack}
                  disabled={!groups.length}
                  className="px-4 py-1 text-sm border border-dashed rounded-lg border-primary-lighter text-gray hover:text-white disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <i className="mr-1.5 text-xs fa-solid fa-plus" />
                  Add attack
                </button>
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
              <div className="flex items-center gap-6 px-3 py-3 rounded-lg bg-primary-darker tabular-nums">
                <p className="mr-auto font-bold leading-7 whitespace-nowrap">Rotation total</p>
                {_.map(['Base', 'CRIT', 'Average'], (label, i) => (
                  <p key={label} className="flex items-center gap-2 leading-7">
                    <span className="text-xs text-gray">{label}</span>
                    <span className={classNames(i === 2 && 'text-lg font-bold text-desc')}>
                      <Damage value={result.total[i]} />
                    </span>
                  </p>
                ))}
              </div>
              <p className="text-xs text-gray">
                Freeze and Entanglement DMG are not counted. A held buff keeps the value from the line that triggered
                it, until it is triggered again, one of its own settings or its target changes, or it is turned off and
                on.
              </p>
            </>
          )}
        </div>
        {character && (
          <SettingsPanel
            title={line ? `Line ${_.findIndex(rotation.lines, ['id', line.id]) + 1}` : state ? state.name : 'Normal'}
            hint={
              line
                ? `Changes apply to this line only, on top of ${
                    _.find(rotation.states, ['id', line.state])?.name || 'Normal'
                  }.`
                : state
                  ? 'Changes apply to every line that uses this state, on top of Normal.'
                  : 'Every line starts from these.'
            }
            onBack={current.type === 'normal' ? undefined : () => setSelection(NORMAL)}
            rotation={rotation}
            schema={schema}
            team={team}
            stateId={state?.id || line?.state || null}
            line={line}
            changes={line ? line.changes : state ? state.changes : rotation.normal}
            onChanges={onChanges}
          />
        )}
      </div>
    </div>
  )
})
