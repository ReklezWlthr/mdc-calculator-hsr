import { actorsOf, loadRotation, missingCharacters, rotationToSave } from '@src/core/engine/rotation/saved'
import { useStore } from '@src/data/providers/app_store_provider'
import { SavedRotation, SettingChanges } from '@src/domain/rotation'
import { TextInput } from '@src/presentation/components/inputs/text_input'
import { PrimaryButton } from '@src/presentation/components/primary.button'
import classNames from 'classnames'
import _ from 'lodash'
import { toJS } from 'mobx'
import { observer } from 'mobx-react-lite'
import { useState } from 'react'
import { newId } from '../rotation/labels'
import { PortraitBlock } from './team_modal'

interface Props {
  team: string[] // character IDs
  defaults: SettingChanges
  onLoad: () => void
}

type Asked = { id: string; action: 'load' | 'update' | 'delete' }

const QUESTIONS: Record<Asked['action'], string> = {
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

export const SavedRotationsModal = observer(({ team, defaults, onLoad }: Props) => {
  const { modalStore, teamStore, toastStore } = useStore()
  const [name, setName] = useState('')
  const [asked, setAsked] = useState<Asked>(null)
  const [renaming, setRenaming] = useState<{ id: string; name: string }>(null)

  const { rotation } = teamStore

  const setSaved = (next: SavedRotation[]) => teamStore.setValue('rotations', next)
  const change = (id: string, value: Partial<SavedRotation>) =>
    setSaved(_.map(teamStore.rotations, (item) => (item.id === id ? { ...item, ...value } : item)))
  const current = () => rotationToSave(toJS(teamStore.rotation))
  const notify = (title: string) =>
    toastStore.openNotification({ title, icon: 'fa-solid fa-circle-check', color: 'green' })

  const save = () => {
    if (!name.trim()) return
    setSaved([...teamStore.rotations, { id: newId(), name: name.trim(), rotation: current() }])
    setName('')
    notify('Rotation Saved')
  }

  const run = {
    load: (item: SavedRotation) => {
      teamStore.setValue('rotation', loadRotation(toJS(item.rotation), defaults))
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
      <div className="space-y-1">
        <p className="font-bold">Saved Rotations</p>
        <p className="text-xs text-gray">Load one on any team. Buff Order and enemy settings are not part of it.</p>
      </div>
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
                    <div className="flex flex-wrap gap-1 mt-1">
                      {_.map(members, (cId) => (
                        <PortraitBlock cId={cId} faded={_.includes(missing, cId)} key={cId} />
                      ))}
                    </div>
                  </div>
                  <PrimaryButton small onClick={() => ask(item, 'load')} title="Load" />
                  <IconButton
                    icon="fa-solid fa-floppy-disk"
                    label="Overwrite with the current rotation"
                    onClick={() => ask(item, 'update')}
                  />
                  <IconButton
                    icon="fa-solid fa-pen"
                    label="Rename"
                    onClick={() => setRenaming({ id: item.id, name: item.name })}
                  />
                  <IconButton icon="fa-solid fa-trash" label="Delete" onClick={() => ask(item, 'delete')} />
                </div>
              )}
              {!!missing.length && (
                <p className="text-xs text-orange-300">
                  Faded characters are not in this team. What depends on them is skipped.
                </p>
              )}
              {asking && (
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
