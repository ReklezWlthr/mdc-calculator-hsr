import _ from 'lodash'

interface Named {
  text?: string
  short?: string
  sub?: string
  wearer?: string
  trace?: string
  cone?: string // the Light Cone a row comes from
}

const SHORT_SOURCE: [RegExp, string][] = [
  [/^Eidolon (\d).*/, 'E$1'],
  [/^Ascension (\d).*/, 'A$1'],
  [/^Affinitive Eidolon.*/, 'Eidolon'],
  [/^(Exclusive )?Memosprite.*/, 'Memo'],
  [/^Enhanced Basic.*/, 'Basic+'],
  [/^Enhanced Skill.*/, 'Skill+'],
  [/^Enhanced Talent.*/, 'Talent+'],
  [/^Elation.*/, 'Elation'],
  [/^(Talent - )?Finality.*/, 'Finality'],
  [/^Basic.*/, 'Basic'],
  [/^Ultimate.*/, 'Ult'],
  [/^Technique.*/, 'Tech'],
  [/^Assist.*/, 'Assist'],
  [/^Joint.*/, 'Joint'],
  [/^(Innate|Bonus).*/, 'Trace'],
  [/^Weakness Break.*/, 'Break'],
]

/** Where a modifier comes from, short enough to lead its row. */
export const sourceTag = (trace: string) => {
  const match = _.find(SHORT_SOURCE, ([pattern]) => pattern.test(trace || ''))
  return match ? trace.replace(match[0], match[1]) : trace || ''
}

/** Status names the game gives to many sources, which say nothing about which one it is. */
const GENERIC = /(Boost|Reduction|Vulnerability|Mitigation)$|^(Burn|Shock|Bleed|Wind Shear|Slow|Weaken|Taunt)$/

/** What a modifier is called outside its card: its name with the source where needed, and its effect as a note. */
export const modifierName = (content: Named): { name: string; note: string } => {
  // a Break card's name line is only who broke, which says nothing on its own
  if (content?.trace === 'Weakness Break') return { name: content.text, note: '' }
  const short = content?.short || content?.text
  // outside its card there is no portrait, tag or hover, so the name has to say where it comes from
  const from = content?.cone || (content?.trace && GENERIC.test(short) ? sourceTag(content.trace) : '')
  const name = from && from !== short ? `${from}: ${short}` : short
  return { name, note: _.compact([content?.wearer, content?.sub]).join(' · ') }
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
