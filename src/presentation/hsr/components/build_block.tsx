import { ElementEdge } from '@src/core/utils/element_style'
import { formatIdIcon } from '@src/core/utils/data_format'
import { findCharacter } from '@src/core/utils/finder'
import { useStore } from '@src/data/providers/app_store_provider'
import { IBuild, NANOKA } from '@src/domain/constant'
import classNames from 'classnames'
import { observer } from 'mobx-react-lite'
import { useEffect, useState } from 'react'
import { BuildModalBlock } from './modals/build_modal'
import _ from 'lodash'

interface BuildBlockProps {
  owner: string
  build: IBuild[]
  onClick: (id: string) => void
  selected: string
  /** opens the group, so that what a search matched can be seen */
  searching?: boolean
}

export const BuildBlock = observer(({ build, owner, onClick, selected, searching }: BuildBlockProps) => {
  const { settingStore } = useStore()

  const char = findCharacter(owner)

  const [open, setOpen] = useState(searching)
  useEffect(() => setOpen(searching), [searching])

  return (
    <div className="shrink-0">
      <div
        className="flex items-center w-full h-10 overflow-hidden text-white duration-200 rounded-lg cursor-pointer shrink-0 bg-primary-dark"
        onClick={() => setOpen((prev) => !prev)}
      >
        <div className="relative w-16 h-full overflow-hidden shrink-0">
          <div className="absolute top-0 left-0 z-10 w-full h-full from-8% to-40% bg-gradient-to-l from-primary-dark to-transparent" />
          <img
            src={`${NANOKA}/avatarshopicon/${formatIdIcon(owner, settingStore.settings?.travelerGender)}.webp`}
            className="object-cover h-16 aspect-[47/64] scale-[300%] mt-6 ml-1.5"
          />
        </div>
        <div className="flex items-center justify-between w-full px-2">
          <div className="flex items-center justify-center gap-2">
            <p className="font-bold text-gray line-clamp-1">{char.name}</p>
            <p className="flex items-center justify-center w-5 h-5 text-xs font-bold rounded-md bg-primary-light">
              {_.size(build)}
            </p>
          </div>
          <i
            className={classNames('duration-150 fa-solid fa-caret-down text-primary-lighter', { 'rotate-180': open })}
          />
        </div>
      </div>
      {/* the row's height goes from nothing to whatever the builds need, however many there are */}
      <div className={classNames('grid transition-all duration-200', open ? 'grid-rows-[1fr]' : 'grid-rows-[0fr]')}>
        <div className="overflow-hidden text-white">
          <div className="pl-2 ml-3 border-l-2 border-primary-lighter">
            {_.map(build, (item) => (
              <div
                key={item.id}
                className={classNames(
                  'mt-2 duration-150 border-2 rounded-[10px] cursor-pointer active:scale-[98%]',
                  selected === item.id ? ElementEdge[char.element] : 'border-transparent',
                )}
                onClick={() => onClick(item.id)}
              >
                <BuildModalBlock build={item} highlight={selected === item.id} />
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  )
})
