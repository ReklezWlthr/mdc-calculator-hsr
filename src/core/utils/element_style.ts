import { Element } from '@src/domain/constant'

/** an edge in a character's element colour, for marking the one that is selected */
export const ElementEdge = {
  [Element.PHYSICAL]: 'border-hsr-physical ring-hsr-physical',
  [Element.FIRE]: 'border-hsr-fire ring-hsr-fire',
  [Element.ICE]: 'border-hsr-ice ring-hsr-ice',
  [Element.LIGHTNING]: 'border-hsr-lightning ring-hsr-lightning',
  [Element.WIND]: 'border-hsr-wind ring-hsr-wind',
  [Element.QUANTUM]: 'border-hsr-quantum ring-hsr-quantum',
  [Element.IMAGINARY]: 'border-hsr-imaginary ring-hsr-imaginary',
}
