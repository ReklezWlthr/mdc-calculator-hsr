import { formatIdIcon } from '@src/core/utils/data_format'
import { useStore } from '@src/data/providers/app_store_provider'
import { NANOKA } from '@src/domain/constant'
import classNames from 'classnames'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { ReactNode } from 'react'

/** One line of a Modifiers section: source tag 2, name and hit chance sharing 7, control 2 or 3, limit 1. */
export const ROW_STYLE =
  'grid items-center grid-cols-12 gap-x-1 px-1 py-0.5 min-h-[24px] text-xs rounded even:bg-primary-dark'

export type ModifierKind = 'Buff' | 'Debuff' | 'Unique'

const KIND_COLOR: Record<ModifierKind, string> = { Buff: 'bg-blue', Debuff: 'bg-red', Unique: 'bg-desc' }

export const kindOf = (content: { debuff?: boolean; unique?: boolean }): ModifierKind =>
  content.debuff ? 'Debuff' : content.unique ? 'Unique' : 'Buff'

export const SourceTag = ({ kind, children }: { kind: ModifierKind; children: ReactNode }) => (
  <div className="col-span-2 text-[10px] whitespace-nowrap text-gray">
    <span
      className={classNames('inline-block w-1.5 h-1.5 mr-1.5 rounded-full align-middle', KIND_COLOR[kind])}
      title={kind}
    />
    {children}
  </div>
)

export const ModifierLegend = () => (
  <div className="flex justify-end gap-3 px-2 text-[10px] text-gray">
    {_.map(KIND_COLOR, (color, kind) => (
      <span key={kind} className="flex items-center gap-1">
        <span className={classNames('w-1.5 h-1.5 rounded-full', color)} />
        {kind}
      </span>
    ))}
  </div>
)

export const CharacterIcon = observer(({ id, name }: { id: string; name?: string }) => {
  const { settingStore } = useStore()
  return (
    <div className="relative w-6 h-6 overflow-hidden rounded-full bg-primary" title={name}>
      {id && (
        <img
          src={`${NANOKA}/avatarshopicon/${formatIdIcon(id, settingStore.settings?.travelerGender)}.webp`}
          className="absolute object-cover scale-[1.75] top-[7px]"
        />
      )}
    </div>
  )
})

export const SymbolIcon = ({ icon }: { icon: string }) => (
  <div className="flex items-center justify-center w-6 h-6 text-[10px] rounded-full bg-primary text-gray">
    <i className={classNames('fa-solid', icon)} />
  </div>
)

/** Rows from one source, behind its icon. A line ties them together when there is more than one. */
export const ModifierGroup = ({ icon, lined, children }: { icon: ReactNode; lined: boolean; children: ReactNode }) => (
  <div className="flex items-start gap-2">
    <div className="flex flex-col items-center self-stretch w-6 gap-1 shrink-0">
      {icon}
      {lined && <div className="flex-1 w-px bg-primary-light" />}
    </div>
    <div className="flex-1 min-w-0">{children}</div>
  </div>
)

/** How long an effect lasts. Nothing here counts it down: that is for the reader. */
export const DurationNote = ({ content }: { content: { duration?: number; expireTurnStart?: boolean } }) =>
  content.duration ? (
    <p className="text-xs font-normal text-right text-gray whitespace-nowrap">
      <span className="text-desc">{content.duration}</span> {content.duration > 1 ? 'Turns' : 'Turn'} ·{' '}
      {content.expireTurnStart ? <span className="text-desc">Turn Start</span> : 'Turn End'}
    </p>
  ) : null
