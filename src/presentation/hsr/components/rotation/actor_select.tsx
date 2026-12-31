import { Listbox } from '@headlessui/react'
import { formatIdIcon } from '@src/core/utils/data_format'
import { findCharacter } from '@src/core/utils/finder'
import { useStore } from '@src/data/providers/app_store_provider'
import { NANOKA } from '@src/domain/constant'
import classNames from 'classnames'
import _ from 'lodash'

export const Avatar = ({ cId }: { cId: string }) => {
  const { settingStore } = useStore()
  return (
    <span className="relative block overflow-hidden rounded-full w-7 h-7 bg-primary shrink-0">
      {cId && (
        <img
          src={`${NANOKA}/avatarshopicon/${formatIdIcon(cId, settingStore.settings?.travelerGender)}.webp`}
          alt=""
          className="absolute object-cover scale-[1.75] top-[9px]"
        />
      )}
    </span>
  )
}

/** Who acts on a line: the portrait alone, with names in the list. */
export const ActorSelect = ({
  value,
  members,
  label,
  onChange,
}: {
  value: string
  members: string[]
  label: string
  onChange: (cId: string) => void
}) => {
  const present = _.includes(members, value)
  const name = findCharacter(value)?.name || 'Nobody'

  return (
    <Listbox value={value || ''} onChange={onChange}>
      <div className="relative shrink-0">
        <Listbox.Button
          aria-label={`${label}: ${name}`}
          title={name}
          className={classNames(
            'block rounded-full hover:ring-2 ring-primary-light',
            !present && 'ring-2 !ring-orange-300 grayscale',
          )}
        >
          <Avatar cId={value} />
        </Listbox.Button>
        <Listbox.Options className="absolute z-[1000] mt-1 overflow-auto text-xs text-white rounded-md w-44 bg-primary-darker max-h-60 dropdownScrollbar ring-1 ring-primary-lighter">
          {_.map(members, (cId) => (
            <Listbox.Option
              key={cId}
              value={cId}
              className={({ active }) =>
                classNames('flex items-center gap-2 px-2 py-1 cursor-pointer', active && 'bg-primary-light')
              }
            >
              <Avatar cId={cId} />
              <span className="truncate">{findCharacter(cId)?.name}</span>
              {cId === value && <i className="ml-auto fa-solid fa-check" />}
            </Listbox.Option>
          ))}
        </Listbox.Options>
      </div>
    </Listbox>
  )
}
