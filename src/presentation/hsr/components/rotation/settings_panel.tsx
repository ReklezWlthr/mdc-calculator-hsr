import { useCalculator } from '@src/core/hooks/useCalculator'
import {
  customKey,
  globalKey,
  hasMemosprite,
  isTechniqueSetting,
  layers,
  realChanges,
  resolveSettings,
  SettingSchema,
  storeSetting,
} from '@src/core/engine/rotation/settings'
import { TALLY_OWNERS } from '@src/core/engine/rotation/characters/tallyFields'
import { SetupRef, useRotationSource } from '@src/core/hooks/useRotationSource'
import { findCharacter } from '@src/core/utils/finder'
import { markRows, modifierName } from '@src/core/utils/modifierName'
import { GlobalContents } from '@src/core/utils/global_contents'
import { useStore } from '@src/data/providers/app_store_provider'
import { CustomConditionalMap, ITeamChar, SummonName } from '@src/domain/constant'
import { CustomEntry, Rotation, RotationLine, SettingChanges } from '@src/domain/rotation'
import { CharacterSelect } from '../character_select'
import { breakHint, ConditionalBlock } from '../conditionals/conditional_block'
import { CustomConditionalBlock } from '../conditionals/custom_conditional_block'
import { GlobalConditionalBlock } from '../conditionals/global_block'
import { WeaponConditionalBlock } from '../conditionals/weapon_conditional_block'
import classNames from 'classnames'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { useMemo, useState, useEffect, useRef } from 'react'
import { newId } from './labels'

interface SettingsPanelProps {
  setup: SetupRef
  title: string
  hint: string
  onBack?: () => void // absent while Normal is being edited
  focus: string // whose modifiers to show
  normal: SettingChanges // Normal as this view has it, with what has been cast by then
  rotation: Rotation
  schema: SettingSchema
  team: ITeamChar[]
  stateId: string | null
  line?: RotationLine
  changes: SettingChanges // the layer being edited
  onChanges: (changes: (prev: SettingChanges) => SettingChanges) => void
}

export const describe = (
  schema: SettingSchema,
  key: string,
  value: any,
): { who: string; what: string; value: string; note?: string; tag?: string } => {
  const [kind, ...rest] = key.split('|')
  const shown = (v: any) => {
    if (_.isBoolean(v)) return v ? 'On' : 'Off'
    if (_.isArray(v)) return v.join(', ') || 'None'
    if (_.isPlainObject(v)) return (v.memo ? SummonName[v.target] : findCharacter(v.target)?.name) || 'None'
    return String(v)
  }
  if (kind === 'g') {
    const content = _.find(GlobalContents(schema.team), ['id', rest[0]])
    const { name, note } = modifierName(content)
    return { who: 'Everyone', what: name || rest[0], note, value: shown(value) }
  }
  if (kind === 'c') {
    const entry = value as CustomEntry
    return {
      who: entry.debuff ? 'Enemy' : entry.memo ? SummonName[entry.owner] : findCharacter(entry.owner)?.name,
      what: CustomConditionalMap[entry.name] || entry.name,
      value: entry.toggled ? shown(entry.value) : 'Off',
    }
  }
  const [cId, memo, stored] = rest
  const [base, wearer] = stored.split('@')
  const slot = _.findIndex(schema.team, (member) => member?.cId === cId)
  const owner = wearer ? _.findIndex(schema.team, (member) => member?.cId === wearer) : -1
  const content = schema.contents[slot]?.[wearer ? `${base}_${owner}` : base]
  const who = (+memo ? SummonName[cId] : findCharacter(cId)?.name) || 'Not in this team'
  // a Break row named after whose row it is only needs to say which Break
  const ownBreak = content?.trace === 'Weakness Break' && content.short === who
  const { name, note } = modifierName(content)
  return {
    who,
    what: ownBreak ? content.sub : name || base,
    note,
    tag: content?.wearer === who ? undefined : content?.wearer,
    value: shown(value),
  }
}

export const SettingsPanel = observer(
  ({
    title,
    hint,
    onBack,
    focus,
    normal,
    rotation,
    schema,
    setup,
    team,
    stateId,
    line,
    changes,
    onChanges,
  }: SettingsPanelProps) => {
    const store = useStore()
    const { calculatorStore, setupStore } = store
    const source = useRotationSource(setup, false)
    const [slot, setSlot] = useState(() => _.max([_.findIndex(team, ['cId', focus]), 0]))
    const [memoTab, setMemoTab] = useState(false)
    // selecting another character's line brings their modifiers up
    useEffect(() => {
      const index = _.findIndex(team, ['cId', focus])
      if (index < 0 || index === slot) return
      setSlot(index)
      setMemoTab(false)
    }, [focus])
    // another line or state starts at the top of its modifiers, not where the last one was left
    const column = useRef<HTMLDivElement>(null)
    useEffect(() => {
      if (column.current) column.current.scrollTop = 0
    }, [line?.id, line ? null : stateId])
    const memo = memoTab && hasMemosprite(team[slot])
    const isNormal = !stateId && !line

    const resolved = useMemo(
      () =>
        resolveSettings(schema, rotation.base, [normal, ...(isNormal ? [] : _.drop(layers(rotation, stateId, line)))]),
      [schema, rotation, normal, stateId, line, isNormal],
    )

    const { contents, finalStats } = useCalculator({
      teamOverride: team,
      // a Compare setup has its own; left out, these would be the Calculator's
      weaknessOverride: source.weakness,
      effectOrderOverride: source.effectOrder,
      buffedOverride: source.buffed,
      exOverride: source.exEidolon,
      indexOverride: slot,
      formOverride: resolved.forms,
      customOverride: resolved.custom,
      customDebuffOverride: resolved.customDebuff,
      globalOverride: resolved.globalMod,
      doNotSaveStats: true,
      initFormFunction: _.noop,
      ahaOverride: _.noop,
      // Buff Order lists what the last calculation found
      effectsOverride: (effects) =>
        setup === null ? calculatorStore.setValue('effects', effects) : setupStore.setEffects(setup, effects),
    })

    const setForm = (index: number, key: string, value: any, isMemo: boolean) => {
      const stored = storeSetting(schema, index, key, value, isMemo)
      onChanges((prev) => ({ ...prev, [stored.key]: stored.value }))
    }

    const setGlobal = (_key: string, value: any) =>
      onChanges((prev) => ({
        ...prev,
        ..._.fromPairs(
          _.map(
            _.pickBy(value, (v, k) => v !== resolved.globalMod[k]),
            (v, k) => [globalKey(k), v],
          ),
        ),
      }))

    const entryAt = (index: number, debuff: boolean) => (debuff ? resolved.customDebuff : resolved.custom[slot])[index]

    const setCustom = (
      index: number,
      name: CustomEntry['name'],
      value: any,
      toggled: boolean,
      debuff = false,
      isMemo = false,
    ) => {
      const id = entryAt(index, debuff)?.id || newId()
      const owner = debuff ? '' : team[slot].cId
      onChanges((prev) => ({
        ...prev,
        [customKey(id)]: { owner, memo: !!isMemo, name, value, toggled, debuff: !!debuff },
      }))
    }

    // an entry this layer added is deleted; one it inherits is switched off here
    const removeCustom = (_slot: number, index: number, debuff = false) => {
      const entry = entryAt(index, debuff)
      if (!entry) return
      const key = customKey(entry.id)
      const below = isNormal ? [] : [rotation.normal, _.find(rotation.states, ['id', stateId])?.changes || {}]
      const inherited = line ? _.some(below, (layer) => key in layer) : !isNormal && key in rotation.normal
      onChanges((prev) =>
        inherited ? { ...prev, [key]: { ..._.omit(entry, 'id'), toggled: false } } : _.omit(prev, key),
      )
    }

    // Technique toggles are set before the battle, so only Normal offers them
    const offered = <T extends { id: string; index?: number; owner?: number; show?: boolean }>(list: T[]) =>
      _.filter(list, (item: any) => isNormal || !isTechniqueSetting(item))

    const props = {
      selected: slot,
      formOverride: resolved.forms,
      statsOverride: finalStats,
      teamOverride: team,
      setForm,
    }
    const under = [rotation.normal, ...(line ? [_.find(rotation.states, ['id', stateId])?.changes || {}] : [])]
    const listed = markRows(
      _.map(isNormal ? {} : realChanges(schema, rotation.base, under, changes), (value, key) => ({
        key,
        ...describe(schema, key, value),
      })),
    )

    const where = line ? `${title.toLowerCase()} only` : stateId ? `every line using ${title}` : 'every line'
    const holder = memo ? SummonName[team[slot]?.cId] : findCharacter(team[slot]?.cId)?.name
    const hidden =
      !isNormal &&
      _.some([..._.filter(contents.main, 'show'), ..._.filter(contents.team, 'show')], (item: any) =>
        isTechniqueSetting(item),
      )

    return (
      <div className="flex flex-col items-center w-full gap-3 pinnedColumn">
        <div className="w-full px-4 py-3 space-y-2 rounded-lg bg-primary-darker">
          <div className="flex items-center justify-between gap-3 min-h-[30px]">
            <p className="text-base font-bold truncate">
              <span className="font-normal text-gray">Editing</span> {title}
            </p>
            {onBack && (
              <button
                type="button"
                onClick={onBack}
                className="px-3 py-1.5 text-xs duration-200 rounded-md bg-primary hover:bg-primary-light shrink-0"
              >
                <i className="mr-1.5 fa-solid fa-arrow-left" />
                Back to Baseline
              </button>
            )}
          </div>
          <p className="text-xs leading-relaxed text-gray">{hint}</p>
          {hidden && <p className="text-xs text-gray">Technique buffs are set in Baseline.</p>}
        </div>
        <div className="flex justify-center gap-3">
          {_.map(team, (member, i) =>
            member?.cId ? (
              <CharacterSelect key={member.cId} id={member.cId} isSelected={i === slot} onClick={() => setSlot(i)} />
            ) : null,
          )}
        </div>
        {hasMemosprite(team[slot]) && (
          <div className="flex gap-4">
            {_.map([false, true], (value) => (
              <button
                type="button"
                key={String(value)}
                onClick={() => setMemoTab(value)}
                className={classNames('rounded-lg px-2 py-1 duration-200', memo === value && 'bg-primary')}
              >
                {value ? 'Memosprite' : 'Modifiers'}
              </button>
            ))}
          </div>
        )}
        <div ref={column} className="flex flex-col items-center w-full gap-3 pinnedBody">
          {!isNormal && (
            <div className="w-full px-4 py-3 space-y-2 text-xs rounded-lg bg-primary-dark">
              <div className="flex items-center justify-between">
                <p className="font-bold">Changed here</p>
                {!!listed.length && (
                  <button type="button" className="text-gray hover:text-white" onClick={() => onChanges(() => ({}))}>
                    Reset all
                  </button>
                )}
              </div>
              {listed.length ? (
                _.map(listed, (item) => (
                  <div className="flex items-center gap-2" key={item.key}>
                    <p className="truncate grow" title={_.compact([`${item.who}: ${item.what}`, item.note]).join('\n')}>
                      <span className="text-gray">{item.who}:</span> {item.what}
                      {item.mark && <span className="ml-1 text-gray">({item.mark})</span>}
                    </p>
                    <p className="text-desc shrink-0">{item.value}</p>
                    <button
                      type="button"
                      aria-label={`Reset ${item.what}`}
                      title="Reset"
                      onClick={() => onChanges((prev) => _.omit(prev, item.key))}
                      className="w-5 shrink-0 text-gray hover:text-white"
                    >
                      <i className="fa-solid fa-rotate-left" />
                    </button>
                  </div>
                ))
              ) : (
                <p className="text-gray">Nothing yet. A change below applies only here.</p>
              )}
            </div>
          )}
          {memo ? (
            <>
              <ConditionalBlock
                title="Team Modifiers"
                contents={offered(_.filter(contents.team, 'show'))}
                memo
                {...props}
              />
              <WeaponConditionalBlock
                contents={offered(_.filter(contents.weapon(slot), (item) => !item.excludeSummon))}
                memo
                {...props}
              />
              <ConditionalBlock
                title="Relic Modifiers"
                contents={offered(_.filter(contents.artifact(slot), (item) => !item.excludeSummon))}
                memo
                {...props}
              />
            </>
          ) : (
            <>
              <GlobalConditionalBlock formOverride={resolved.globalMod} teamOverride={team} setForm={setGlobal} />
              <ConditionalBlock
                title="Self Modifiers"
                // the lines make these tallies, so one is only ever typed on its owner's line
                contents={offered(
                  _.filter(
                    contents.main,
                    (item) => item.show && (!TALLY_OWNERS[item.id] || line?.character === TALLY_OWNERS[item.id]),
                  ),
                )}
                {...props}
              />
              <ConditionalBlock title="Team Modifiers" contents={offered(_.filter(contents.team, 'show'))} {...props} />
              {!!contents.break.length && (
                <ConditionalBlock
                  title="Weakness Break Debuffs"
                  hint={breakHint(contents.break)}
                  contents={contents.break}
                  {...props}
                />
              )}
              <WeaponConditionalBlock contents={offered(contents.weapon(slot))} {...props} />
              <ConditionalBlock
                title="Relic Modifiers"
                contents={offered(_.reject(contents.artifact(slot), 'memoOnly'))}
                {...props}
              />
            </>
          )}
          <CustomConditionalBlock
            key={memo ? 'memo' : 'self'}
            index={slot}
            memo={memo}
            setValue={setCustom}
            removeValue={removeCustom}
            scope={{ self: `${holder}, ${where}`, enemy: `Enemy, ${where}` }}
            customOverride={resolved.custom[slot]}
            customDebuffOverride={resolved.customDebuff}
          />
        </div>
      </div>
    )
  },
)
