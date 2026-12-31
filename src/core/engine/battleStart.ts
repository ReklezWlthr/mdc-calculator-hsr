/*
 * Technique damage lands as the battle starts, so it may only take what is active by then. The stats are worked out a
 * second time with every toggle and stack off except the ones listed here.
 * See docs/specs/2026-12-28-technique-battle-start.md.
 */
import { StatsObject } from '@src/data/lib/stats/baseConstant'
import { DebuffTypes, Element, ITeamChar, TalentProperty, TalentType } from '@src/domain/constant'
import _ from 'lodash'

export interface BattleStart {
  stats: StatsObject
  debuffs: { type: DebuffTypes; count: number }[]
}

// toggles and stacks that keep the value the user set
const ACTIVE = new Set([
  // Techniques that do not attack
  'dh_tech',
  'herta_tech',
  'saber_tech',
  'bronya_tech',
  'aven_tech',
  'robin_sp_tech',
  'hmc_tech',
  'hyacine_tech',
  'himeko_tech',
  'knowledge', // Fu Xuan
  'dahlia_tech',
  'huohuo_tech',
  // what those put on the team or the enemies directly
  'welt_ult',
  'befog',
  'fugue_skill',
  'anaxa_implant',
  'numinosity',
  'aesthetic_archetype',
  // battle-start passives
  'bronya_a4',
  'yukong_c1',
  'sw_c2',
  'arch_c4',
  'dahlia_a2',
  'dance_partner',
  'swsp_e6',
  // the dealer's own state on entering battle
  'resurgence',
  // Light Cones: active on entering battle
  '20000', // Arrows
  '20005', // Chorus
  '20019', // Mediation
  '21024', // River Flows in Spring
  '21032', // Carve the Moon, Weave the Clouds
  '21047', // Shadowed by Night
  '23021', // Earthly Escapade
  '23028', // Yet Hope Is Priceless
  '23038', // If Time Were a Flower
  '23050', // Never Forget Her Flame
  '23054', // When She Decided To See
  '23056', // The Finale of a Lie
  '23062', // I Am As You Behold
  '23063', // Rise and Sing
  '23066_2', // No Shifts on Rainy Days, Iced Drink
  // Light Cones: true at full HP
  '20009', // Shattered Home
  '21012', // A Secret Vow
  '21055', // Unto Tomorrow's Morrow
  // relic sets
  '305', // Celestial Differentiator
  '321', // On-Field Ally Count
  '325', // Punklorde Stage Zero
])

/*
 * Yunli's Technique is a counter cast after battle start: after everything else, before every true auto-cast. So it also
 * gets Luocha's Abyss Field, and what a teammate's attacking Technique leaves behind if that teammate opens the fight.
 * The value is the most stacks the opening attack applies.
 */
const LATE_OPENERS: Record<string, Record<string, number>> = {
  '1221': {
    abyss_field: Infinity,
    pela_tech: Infinity,
    hook_tech: Infinity,
    serval_tech: Infinity,
    nat_tech: Infinity,
    kafka_ult: Infinity, // her Technique applies the same Shock
    luka_bleed: Infinity, // likewise his Bleed
    besotted: Infinity,
    hanya_talent: Infinity, // off unless the user says the counter triggers Burden
    ff_implant: Infinity,
    firekiss: Infinity, // four hits reach the stack limit
    ashen_roast: 1,
    charging: 1, // one enemy is modelled
  },
}

// what a Character's own Technique applies before its damage lands
const OWN_OPENERS: Record<string, Record<string, number>> = {
  '1310': { ff_implant: Infinity }, // Firefly's implants Fire Weakness first
}

/** What a dealer's own pass keeps on top of the usual list, or undefined for those who share one. */
export const lateOpener = (cId: string, weakness: Element[]) =>
  LATE_OPENERS[cId]
    ? // Asta gets one more Charging stack from an enemy with Fire Weakness
      { ...LATE_OPENERS[cId], charging: _.includes(weakness, Element.FIRE) ? 2 : 1 }
    : OWN_OPENERS[cId]

// stacks that start at no more than this
const CAPPED: Record<string, number> = { phainon_a6: 1, arcana: 1 }
// Hysilens's Technique inflicts two of these
const HYSILENS_STATES = ['hycilens_wind', 'hycilens_bleed', 'hycilens_burn', 'hycilens_shock']
// memosprite-on-field bonuses, for a character whose Technique summons it
const MEMOSPRITE_ON_FIELD = ['318', '123_1', '323', '21052']
const SUMMONS_ON_TECHNIQUE = ['1402'] // Aglaea
// values that are not "nothing" at zero
const NEUTRAL: Record<string, number> = { arlan_hp: 100, ff_talent: 100 }

// an ally's toggle carries the slot of its owner as a suffix
const isListed = (list: { has: (id: string) => boolean }, key: string) =>
  list.has(key) || list.has(key.replace(/_[0-3]$/, ''))

export const battleStartForms = (
  team: ITeamChar[],
  forms: Record<string, any>[],
  extra: Record<string, number> = {},
) =>
  _.map(forms, (form, index) => {
    const summons = _.includes(SUMMONS_ON_TECHNIQUE, team[index]?.cId)
    // a memosprite's own toggles sit under `memo` and follow the same rules
    const filter = (values: Record<string, any>): Record<string, any> => {
      const states = _.take(
        _.filter(HYSILENS_STATES, (id) => !!values[id]),
        2,
      )
      return _.mapValues(values, (value, key) => {
        if (key === 'memo') return filter(value || {})
        if (isListed(ACTIVE, key) || _.includes(states, key)) return value
        const late = extra[key.replace(/_[0-3]$/, '')]
        if (late) return value > late ? late : value
        if (summons && _.includes(MEMOSPRITE_ON_FIELD, key)) return value
        if (key in CAPPED) return _.min([value, CAPPED[key]])
        return key in NEUTRAL ? NEUTRAL[key] : false
      })
    }
    return filter(form || {})
  })

// damage that ticks on a later turn is not part of the opening hit
const TICKS = [TalentProperty.DOT, TalentProperty.BREAK_DOT, TalentProperty.FROZEN]

/**
 * Attaches each Character's battle-start pass to the usual one. The hits of a Technique are listed from the battle-start pass, so a
 * row that only a combat toggle adds is dropped; damage over time stays as it is.
 */
export const attachBattleStart = (
  usual: { finalStats: StatsObject[] },
  starts: { finalStats: StatsObject[]; debuffs: BattleStart['debuffs'] }[],
) =>
  _.forEach(usual.finalStats, (item: StatsObject & { BATTLE_START?: BattleStart }, i) => {
    const start = starts[i]
    item.TECHNIQUE_SCALING = _.compact(
      _.map(item.TECHNIQUE_SCALING, (row) =>
        _.includes(TICKS, row.property) ? row : _.find(start.finalStats[i].TECHNIQUE_SCALING, { name: row.name }),
      ),
    )
    item.BATTLE_START = { stats: start.finalStats[i], debuffs: start.debuffs }
  })

export const LATER_WAVE_SUFFIX = ' (Wave 2+)'

/**
 * A new wave keeps the team's buffs, but its enemies only have the debuffs that reach them by themselves: those a toggle
 * marks `reapplies`. See docs/specs/2026-12-28-technique-battle-start.md.
 */
export const laterWaveForms = (forms: Record<string, any>[], contents: any[]) => {
  // and what asks for an enemy state a new enemy is not in says so with `reapplies: false`
  const debuffs = _.keyBy(
    _.filter(contents, (item) => item.debuff || item.reapplies === false),
    'id',
  )
  return _.map(forms, (form) => {
    const filter = (values: Record<string, any>): Record<string, any> =>
      _.mapValues(values, (value, key) => {
        if (key === 'memo') return filter(value || {})
        const slot = key.match(/_[0-3]$/)?.[0] || ''
        const rule = debuffs[key] || debuffs[key.replace(/_[0-3]$/, '')]
        if (!rule) return value
        if (!rule.reapplies) return false
        if (rule.reappliesWith && !values[rule.reappliesWith + slot]) return false
        if (rule.reapplies === true || !value) return value
        return _.isArray(value) ? _.take(value, rule.reapplies) : _.min([Number(value), rule.reapplies])
      })
    return filter(form || {})
  })
}

/** Lists a second row, unticked, for each Technique hit that lands again on later waves. */
export const attachLaterWaves = (
  usual: { finalStats: StatsObject[] },
  later: { finalStats: StatsObject[]; debuffs: BattleStart['debuffs'] },
) =>
  _.forEach(usual.finalStats, (item: StatsObject & { LATER_WAVE?: BattleStart }, i) => {
    const rows = _.filter(
      later.finalStats[i].TECHNIQUE_SCALING,
      (row) => (row.eachWave || row.trueOf?.hit.eachWave) && !_.includes(TICKS, row.property),
    )
    item.TECHNIQUE_SCALING = [
      ...item.TECHNIQUE_SCALING,
      ..._.map(rows, (row) => ({ ...row, name: row.name + LATER_WAVE_SUFFIX, sum: false, laterWave: true })),
    ]
    item.LATER_WAVE = { stats: later.finalStats[i], debuffs: later.debuffs }
  })

/**
 * What a row is worked out with. `type` is the list the row sits in, not the row's own type: a Technique can deal
 * Ultimate or Follow-Up DMG.
 */
export const atBattleStart = (
  type: TalentType,
  stats: StatsObject & { BATTLE_START?: BattleStart; LATER_WAVE?: BattleStart },
  row?: { property?: TalentProperty | string; laterWave?: boolean },
  debuffs?: BattleStart['debuffs'],
) => {
  if (type !== TalentType.TECH || _.includes(TICKS, row?.property)) return { stats, debuffs }
  const pass = row?.laterWave ? stats?.LATER_WAVE : stats?.BATTLE_START
  return pass ? { stats: pass.stats, debuffs: pass.debuffs } : { stats, debuffs }
}
