import classNames from 'classnames'
import { BaseElementColor } from './colors'

/**
 * Heads an ability's Super Break rows, in the element that breaks. It goes in the same box as the rows and hides
 * itself when it is alone there, so an ability whose Super Break rows all come to nothing shows no heading.
 */
export const SuperBreakDivider = ({ element }: { element: string }) => (
  <div className={classNames('flex items-center gap-2 pt-3 pb-1 pl-2 pr-2 opacity-80 only:hidden', BaseElementColor[element])}>
    <p className="px-2.5 py-px text-[10px] font-bold tracking-[0.2em] uppercase border border-current rounded-full">
      Super Break
    </p>
    <div className="flex-1 h-px bg-current" />
  </div>
)
