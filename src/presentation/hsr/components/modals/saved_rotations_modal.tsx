import {
  actorsOf,
  loadRotation,
  missingCharacters,
  readRotationFile,
  rotationToSave,
  toRotationFile,
} from '@src/core/engine/rotation/saved'
import { readJsonFile, saveFile } from '@src/core/utils/file'
import { readRotation, SetupRef, writeRotation } from '@src/core/hooks/useRotationSource'
import { useStore } from '@src/data/providers/app_store_provider'
import { SavedRotation, SettingChanges } from '@src/domain/rotation'
import { TextInput } from '@src/presentation/components/inputs/text_input'
import { PrimaryButton } from '@src/presentation/components/primary.button'
import classNames from 'classnames'
import _ from 'lodash'
import { toJS } from 'mobx'
import { observer } from 'mobx-react-lite'
import { useRef, useState } from 'react'
import { newId } from '../rotation/labels'
import { PortraitBlock } from './team_modal'

interface Props {
  setup: SetupRef
  team: string[] // character IDs
  defaults: SettingChanges
  onLoad: () => void
}

type Asked = { id: string; action: 'load' | 'update' | 'delete' | 'export' }

const QUESTIONS: Record<Exclude<Asked['action'], 'export'>, string> = {
  load: 'Replace your current lines?',
  update: 'Overwrite it with the current rotation?',
  delete: 'Delete it?',
}

const IconButton = ({
  icon,
  label,
  color = 'text-gray hover:text-white',
  onClick,
}: {
  icon: string
  label: string
  color?: string
  onClick: () => void
}) => (
  <button
    type="button"
    aria-label={label}
    title={label}
    onClick={onClick}
    className={classNames('w-7 h-7 rounded-md shrink-0 hover:bg-primary-light', color)}
  >
    <i className={icon} />
  </button>
)

export const SavedRotationsModal = observer(({ setup, team, defaults, onLoad }: Props) => {
  const store = useStore()
  const { modalStore, teamStore, toastStore } = store
  const [name, setName] = useState('')
  const [asked, setAsked] = useState<Asked>(null)
  const [renaming, setRenaming] = useState<{ id: string; name: string }>(null)

  const [importing, setImporting] = useState(false)
  const [pasted, setPasted] = useState('')
  const fileInput = useRef<HTMLInputElement>(null)

  const rotation = readRotation(store, setup)

  const setSaved = (next: SavedRotation[]) => teamStore.setValue('rotations', next)
  const change = (id: string, value: Partial<SavedRotation>) =>
    setSaved(_.map(teamStore.rotations, (item) => (item.id === id ? { ...item, ...value } : item)))
  const current = () => rotationToSave(toJS(readRotation(store, setup)))
  const notify = (title: string) =>
    toastStore.openNotification({ title, icon: 'fa-solid fa-circle-check', color: 'green' })

  const save = () => {
    if (!name.trim()) return
    setSaved([...teamStore.rotations, { id: newId(), name: name.trim(), rotation: current() }])
    setName('')
    notify('Rotation Saved')
  }

  // a file and copied text hold the same thing
  const asText = (item: SavedRotation) => JSON.stringify(toRotationFile(toJS(item)))

  const exportAs = {
    file: (item: SavedRotation) => {
      const blob = new Blob([asText(item)], { type: 'application/json;charset=utf-8' })
      saveFile(blob, `mdc_rotation_${item.name.replace(/[\\/:*?"<>|]+/g, '_')}.json`)
    },
    text: async (item: SavedRotation) => {
      try {
        await navigator.clipboard.writeText(asText(item))
        notify('Copied to Clipboard')
      } catch {
        toastStore.openNotification({ title: 'Could Not Copy', icon: 'fa-solid fa-circle-xmark', color: 'red' })
      }
    },
  }

  // adds to the list and replaces nothing. A toast, not a modal: a modal would take this window's place
  const refuse = () =>
    toastStore.openNotification({ title: 'Not a Saved Rotation', icon: 'fa-solid fa-circle-xmark', color: 'red' })

  const add = (json: any) => {
    const read = readRotationFile(json)
    if (!read) return refuse()
    setSaved([...teamStore.rotations, { id: newId(), ...read }])
    setPasted('')
    setImporting(false)
    notify('Rotation Imported')
  }

  const addPasted = () => {
    if (!pasted.trim()) return
    try {
      add(JSON.parse(pasted))
    } catch {
      refuse()
    }
  }

  const run = {
    load: (item: SavedRotation) => {
      writeRotation(store, setup, loadRotation(toJS(item.rotation), defaults))
      onLoad()
      modalStore.closeModal()
    },
    update: (item: SavedRotation) => {
      change(item.id, { rotation: current() })
      notify('Rotation Updated')
    },
    delete: (item: SavedRotation) => setSaved(_.reject(teamStore.rotations, ['id', item.id])),
  }

  // loading onto no lines loses nothing, so it does not ask
  const ask = (item: SavedRotation, action: Asked['action']) => {
    if (action === 'load' && _.every(rotation.lines, { type: 'cast' })) return run.load(item)
    setAsked({ id: item.id, action })
  }

  const rename = () => {
    if (!renaming.name.trim()) return
    change(renaming.id, { name: renaming.name.trim() })
    setRenaming(null)
  }

  return (
    <div className="w-[450px] p-4 space-y-4 text-white rounded-lg bg-primary-dark">
      <div className="flex items-start gap-3">
        <div className="mr-auto space-y-1">
          <p className="font-bold">Saved Rotations</p>
          <p className="text-xs text-gray">Load one on any team. Buff Order and enemy settings are not part of it.</p>
        </div>
        <PrimaryButton small onClick={() => setImporting(!importing)} title={importing ? 'Close' : 'Import'} />
        <input
          ref={fileInput}
          className="hidden"
          type="file"
          accept=".json"
          onChange={(event) => readJsonFile(event.target, (_text, json) => add(json), refuse)}
        />
      </div>
      {importing && (
        <div className="flex items-center gap-2" onKeyDown={(event) => event.key === 'Enter' && addPasted()}>
          <TextInput value={pasted} onChange={setPasted} placeholder="Paste rotation text" />
          <PrimaryButton onClick={addPasted} title="Add" disabled={!pasted.trim()} />
          <PrimaryButton onClick={() => fileInput.current.click()} title="From File" style="whitespace-nowrap" />
        </div>
      )}
      <form
        className="flex items-center gap-2"
        // Save is the form's submit button, so Enter clicks it: saving here as well would save twice
        onSubmit={(event) => event.preventDefault()}
      >
        <TextInput value={name} onChange={setName} placeholder="Name the current rotation" />
        <PrimaryButton onClick={save} title="Save" disabled={!name.trim()} />
      </form>
      <div className="space-y-2 overflow-y-auto dropdownScrollbar max-h-[45vh]">
        {!teamStore.rotations.length && <p className="text-sm text-gray">Nothing saved yet.</p>}
        {_.map(teamStore.rotations, (item) => {
          const missing = missingCharacters(item.rotation, team)
          const asking = asked?.id === item.id ? asked.action : null
          // teammates it relies on without giving them a line still need a portrait, to show as missing
          const members = _.union(actorsOf(item.rotation.lines), missing)
          return (
            <div key={item.id} className="px-3 py-2 space-y-1 rounded-lg bg-primary-darker">
              {renaming?.id === item.id ? (
                <form
                  className="flex items-center gap-2"
                  onSubmit={(event) => {
                    event.preventDefault()
                    rename()
                  }}
                >
                  <TextInput
                    small
                    value={renaming.name}
                    onChange={(value) => setRenaming({ id: item.id, name: value })}
                  />
                  <IconButton icon="fa-solid fa-check" label="Keep the new name" color="text-heal" onClick={rename} />
                  <IconButton
                    icon="fa-solid fa-times"
                    label="Keep the old name"
                    color="text-red"
                    onClick={() => setRenaming(null)}
                  />
                </form>
              ) : (
                <div className="flex items-center gap-1">
                  <div className="min-w-0 mr-auto">
                    <p className="text-sm truncate">{item.name}</p>
                    <p className="text-xs text-gray">
                      {item.rotation.lines.length} {item.rotation.lines.length === 1 ? 'line' : 'lines'}
                    </p>
                  </div>
                  <PrimaryButton small onClick={() => ask(item, 'load')} title="Load" />
                  <IconButton
                    icon="fa-solid fa-floppy-disk"
                    label="Overwrite with the current rotation"
                    onClick={() => ask(item, 'update')}
                  />
                  <IconButton
                    icon="fa-solid fa-file-export"
                    label="Export"
                    onClick={() => setAsked(asking === 'export' ? null : { id: item.id, action: 'export' })}
                  />
                  <IconButton
                    icon="fa-solid fa-pen"
                    label="Rename"
                    onClick={() => setRenaming({ id: item.id, name: item.name })}
                  />
                  <IconButton icon="fa-solid fa-trash" label="Delete" onClick={() => ask(item, 'delete')} />
                </div>
              )}
              <div className="flex flex-wrap gap-1">
                {_.map(members, (cId) => (
                  <PortraitBlock cId={cId} faded={_.includes(missing, cId)} key={cId} />
                ))}
              </div>
              {!!missing.length && (
                <p className="text-xs text-orange-300">
                  Faded characters are not in this team. What depends on them is skipped.
                </p>
              )}
              {asking === 'export' && (
                <div className="flex items-center justify-end gap-3 text-xs">
                  <p className="mr-auto">Export as</p>
                  <button type="button" className="text-gray hover:text-white" onClick={() => setAsked(null)}>
                    Cancel
                  </button>
                  {_.map(['file', 'text'] as const, (kind) => (
                    <button
                      type="button"
                      key={kind}
                      className="font-bold text-desc"
                      onClick={() => {
                        exportAs[kind](item)
                        setAsked(null)
                      }}
                    >
                      {kind === 'file' ? 'File' : 'Copy Text'}
                    </button>
                  ))}
                </div>
              )}
              {asking && asking !== 'export' && (
                <div className="flex items-center justify-end gap-3 text-xs">
                  <p className="mr-auto">{QUESTIONS[asking]}</p>
                  <button type="button" className="text-gray hover:text-white" onClick={() => setAsked(null)}>
                    Cancel
                  </button>
                  <button
                    type="button"
                    className={classNames('font-bold', asking === 'delete' ? 'text-red' : 'text-desc')}
                    onClick={() => {
                      run[asking](item)
                      setAsked(null)
                    }}
                  >
                    Yes
                  </button>
                </div>
              )}
            </div>
          )
        })}
      </div>
    </div>
  )
})
