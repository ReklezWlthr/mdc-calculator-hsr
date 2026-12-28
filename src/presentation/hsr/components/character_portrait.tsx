import { useStore } from '@src/data/providers/app_store_provider'
import { findCharacter } from '@src/core/utils/finder'
import { formatIdIcon } from '@src/core/utils/data_format'
import { NANOKA } from '@src/domain/constant'
import classNames from 'classnames'

/** A character's face in a circle. Size it through `className`. */
export const CharacterPortrait = ({ cId, className }: { cId: string; className: string }) => {
  const { settingStore } = useStore()

  return (
    <div
      className={classNames(
        'relative overflow-hidden border rounded-full shrink-0 border-primary-light bg-primary-darker',
        className,
      )}
      title={findCharacter(cId)?.name}
    >
      <img
        src={`${NANOKA}/avatarshopicon/${formatIdIcon(cId, settingStore.settings?.travelerGender)}.webp`}
        className="absolute object-cover scale-[1.75] top-1/3"
      />
    </div>
  )
}
