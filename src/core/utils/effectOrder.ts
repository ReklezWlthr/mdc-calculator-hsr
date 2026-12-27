import _ from 'lodash'

/**
 * Writes the listed order into a saved one. Saved names with no effect in this team keep their places, so their
 * position comes back together with the effect.
 */
export const mergeOrder = (saved: string[], listed: string[]) => {
  const queue = [...listed]
  const merged = _.map(_.uniq(saved), (id) => (_.includes(listed, id) ? queue.shift() : id))
  return [...merged, ...queue]
}
