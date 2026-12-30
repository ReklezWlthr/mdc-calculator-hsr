/*
 * The columns of the damage tables, shared by their header, rows and totals. Figures get the most room for their
 * size, as they reach eight digits, and the tick has a column just wide enough for itself at the far right.
 */

/** Name, property, type, Base, CRIT, average, tick */
export const CALC_GRID =
  'grid gap-2 pl-2 pr-2 grid-cols-[minmax(0,2.4fr)_minmax(0,2fr)_minmax(0,0.95fr)_repeat(3,minmax(0,1.35fr))_1rem]'

/** Name, property, type, Main and three sub setups, tick */
export const COMPARE_GRID =
  'grid gap-1.5 pl-2 pr-2 grid-cols-[minmax(0,1.75fr)_minmax(0,1.95fr)_minmax(0,0.95fr)_repeat(4,minmax(0,1.35fr))_1rem]'

/** Every other damage row is shaded, to follow one across */
export const ROW_SHADE = 'even:bg-white/5'
