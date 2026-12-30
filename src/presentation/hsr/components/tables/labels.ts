import { Element, TalentProperty } from '@src/domain/constant'

/** What a hit's property is called once it counts as Contra. */
export const contraLabel = (property: string): string =>
  ({
    [TalentProperty.NORMAL]: 'Contra-Time DMG',
    [TalentProperty.BREAK]: 'Contra-Break DMG',
    [TalentProperty.TRUE]: 'True DMG',
    [TalentProperty.FUA]: 'C-Time FUA DMG',
  })[property]

export const superBreakLabel = (element: string, isContra: boolean) =>
  element === Element.NONE ? 'True DMG' : isContra ? 'Contra-Break DMG' : 'Super Break DMG'
