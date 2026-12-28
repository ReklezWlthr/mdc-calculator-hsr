import _ from 'lodash'

const short = new Intl.NumberFormat('en-US', { notation: 'compact', maximumFractionDigits: 2 })

/** Rounded down, as the Calculator shows it. A billion and up is shortened to fit, with the full figure on hover. */
export const Damage = ({ value, className }: { value: number; className?: string }) => {
  const floored = _.floor(value || 0)
  const long = floored >= 1e9

  return (
    <span className={className} title={long ? floored.toLocaleString() : undefined}>
      {long ? short.format(floored) : floored.toLocaleString()}
    </span>
  )
}
