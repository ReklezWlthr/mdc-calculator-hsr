import _ from 'lodash'

interface Named {
  text?: string
  short?: string
  sub?: string
  wearer?: string
  trace?: string
}

/** What a modifier is called outside its card: the card's name line, and its grey line as a note. */
export const modifierName = (content: Named): { name: string; note: string } => {
  // a Break card's name line is only who broke, which says nothing on its own
  if (content?.trace === 'Weakness Break') return { name: content.text, note: '' }
  return { name: content?.short || content?.text, note: _.compact([content?.wearer, content?.sub]).join(' · ') }
}

/** Adds the note to the name of those that would otherwise read the same in a list. */
export const tellApart = <T extends { note?: string }, K extends keyof T>(items: T[], key: K): T[] => {
  const seen = _.countBy(items, (item) => item[key])
  return _.map(items, (item) =>
    item.note && seen[String(item[key])] > 1 ? { ...item, [key]: `${item[key]} (${item.note})`, note: undefined } : item,
  )
}

/**
 * For a list of changes, where room is short: gear is marked with its wearer only, and the full note comes in only for
 * rows that would still read the same.
 */
export const markRows = <T extends { who: string; what: string; tag?: string; note?: string }>(items: T[]) => {
  const short = (item: T) => `${item.who}|${item.what}|${item.tag || ''}`
  const seen = _.countBy(items, short)
  return _.map(items, (item) => ({ ...item, mark: (seen[short(item)] > 1 && item.note) || item.tag || '' }))
}
