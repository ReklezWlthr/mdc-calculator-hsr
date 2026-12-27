import { formatIdIcon } from '@src/core/utils/data_format'
import { getPathImage } from '@src/core/utils/fetcher'
import { useStore } from '@src/data/providers/app_store_provider'
import { NANOKA, PathType } from '@src/domain/constant'
import { Tooltip } from '@src/presentation/components/tooltip'
import classNames from 'classnames'

export const CharacterSelect = ({
  onClick,
  isSelected,
  id,
  ringColor = 'ring-primary-lighter',
  isLeader,
}: {
  onClick?: () => void
  isSelected: boolean
  id: string
  ringColor?: string
  isLeader?: boolean
}) => {
  const { settingStore } = useStore()

  const portrait = (
    <div
      className={classNames('w-12 h-12 rounded-full bg-primary duration-200 relative shrink-0 overflow-hidden', {
        'hover:ring-2 ring-primary-light': onClick && !isSelected,
        [classNames('ring-4', ringColor)]: isSelected,
        'cursor-pointer': onClick,
      })}
      onClick={() => onClick?.()}
    >
      <img
        src={id ? `${NANOKA}/avatarshopicon/${formatIdIcon(id, settingStore.settings?.travelerGender)}.webp` : ''}
        className="absolute object-cover scale-[1.75] top-4"
      />
    </div>
  )

  if (!isLeader) return portrait

  // stacked with grid rather than positioning, since Tooltip places itself using page coordinates
  return (
    <div className="grid shrink-0">
      <div className="col-start-1 row-start-1">{portrait}</div>
      <Tooltip
        title="Finality Leader"
        body={
          <p className="w-60 text-gray">
            Only this character&apos;s Finality Skill applies. The first Finality character in the lineup leads.
          </p>
        }
        position="bottom"
        containerStyle="col-start-1 row-start-1 self-end justify-self-end z-10 -mr-1.5 -mb-1.5"
      >
        <div
          className="flex items-center justify-center w-5 h-5 rounded-full bg-primary-dark border border-primary-lighter"
          onClick={() => onClick?.()}
        >
          <img src={getPathImage(PathType.FINALITY)} className="w-4 h-4" />
        </div>
      </Tooltip>
    </div>
  )
}
