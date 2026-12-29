import { ITalentDisplay } from '@src/domain/conditional'
import _ from 'lodash'

// an ability with `parts` becomes one entry for each, plus one for any text before the first of them
export const splitParts = (item: ITalentDisplay): ITalentDisplay[] => {
  if (!item.parts) return [item]
  const starts = _.map(item.parts, (part) => item.content.indexOf(`<b>${part.title}</b>`))
  if (_.includes(starts, -1)) return [item]
  // the grey lines naming each part's type go too, as every entry shows its own
  const cut = (from: number, to?: number) =>
    item.content
      .slice(from, to)
      .replace(/<span class="text-xs opacity-75 text-gray">[^<]*<\/span>/g, '')
      .replace(/^(\s|<br \/>)+|(\s|<br \/>)+$/g, '')
  const before = cut(0, starts[0])
  return [
    ...(before ? [{ ...item, content: before }] : []),
    ..._.map(item.parts, (part, i) => ({
      ...item,
      parts: undefined,
      trace: part.trace || item.trace,
      title: part.title,
      tag: part.tag,
      image: part.image || item.image,
      // without its own title, which the entry's name already shows
      content: cut(starts[i] + `<b>${part.title}</b>`.length, starts[i + 1]),
    })),
  ]
}
