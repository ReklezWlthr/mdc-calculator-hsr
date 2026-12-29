import classNames from 'classnames'
import _ from 'lodash'
import { useState } from 'react'

/** Addresses that failed this session. No image asks for them again until the page is reloaded. */
const missing = new Set<string>()

/** Shows the first of `sources` that loads, or a "?" in its place when none does. */
export const FallbackImage = ({ sources, className }: { sources: string[]; className?: string }) => {
  const [, setFailures] = useState(0)
  // worked out on every render, so a change of `sources` needs no state to be reset
  const src = _.find(sources, (item) => !missing.has(item))

  if (!src)
    return (
      <span
        className={classNames('inline-flex items-center justify-center font-bold leading-none text-gray', className)}
      >
        ?
      </span>
    )

  return (
    <img
      key={src}
      src={src}
      className={className}
      onError={() => {
        missing.add(src)
        setFailures((count) => count + 1)
      }}
    />
  )
}
