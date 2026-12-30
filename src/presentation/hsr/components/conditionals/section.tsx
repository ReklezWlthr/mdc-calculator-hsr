import classNames from 'classnames'
import _ from 'lodash'
import { useEffect, useState } from 'react'

const STORE_KEY = 'mdc_sections'
// starts with everything off, and grows with every character and memosprite
const CLOSED_BY_DEFAULT = ['Weakness Break Debuffs']

const saved = (): Record<string, boolean> => {
  try {
    return JSON.parse(localStorage.getItem(STORE_KEY)) || {}
  } catch {
    return {}
  }
}

/** Whether a Modifiers section is open: as the user last left it, on every page that has the section. */
export const useSectionOpen = (title: string, hasRows: boolean) => {
  const [open, setOpen] = useState(hasRows && !_.includes(CLOSED_BY_DEFAULT, title))
  // read after mounting, as the server has no storage to render from
  useEffect(() => {
    const choice = saved()[title]
    if (_.isBoolean(choice)) setOpen(choice)
  }, [title])

  const toggle = () => {
    setOpen(!open)
    localStorage.setItem(STORE_KEY, JSON.stringify({ ...saved(), [title]: !open }))
  }

  return [open, toggle] as const
}

/** Whether a row's value does anything: ticked, above zero, or with something picked. */
export const isOn = (value: any) => {
  if (_.isArray(value)) return !!value.length
  if (_.isNumber(value)) return value > 0
  return !!value && value !== '0'
}

export const SectionHeader = ({
  title,
  open,
  on,
  onClick,
}: {
  title: string
  open: boolean
  on: number // how many rows are on, so a closed section never hides one without a sign
  onClick: () => void
}) => (
  <p
    className={classNames(
      'relative px-2 py-1 text-lg font-bold text-center duration-300 cursor-pointer bg-primary-light',
      open ? 'rounded-t-lg' : 'rounded-lg',
    )}
    onClick={onClick}
  >
    {title}
    <i className={classNames('ml-2 text-base align-top fa-solid fa-caret-down duration-300', open && '-rotate-180')} />
    {/* at the edge, so the title stays centred; an open section shows its ticks itself */}
    {!open && !!on && (
      <span className="absolute px-2 text-xs font-normal leading-5 -translate-y-1/2 rounded-full right-2 top-1/2 bg-primary-darker text-gray">
        {on} on
      </span>
    )}
  </p>
)
