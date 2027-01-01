import { BaseStatsType } from './stats'
import {
  DebuffTypes,
  Element,
  GlobalModifiers,
  ITalentLevel,
  ITeamChar,
  Stats,
  TalentProperty,
  TalentType,
} from './constant'

export type TalentScalingStyle = 'linear' | 'curved' | 'flat' | 'heal' | 'pure' | 'arcana' | 'dot' | 'hycilens'

export interface IScaling {
  name: string
  scale?: Stats
  // `label` names an `override` that is not the multiplier's stat, in the DMG breakdown
  value: { scaling: number; multiplier: Stats; override?: number; label?: string; hits?: number }[]
  element: Element | TalentProperty
  property: TalentProperty
  type: TalentType
  multiplier?: number
  ofOriginal?: number // "X% of the original DMG": multiplies after the multiplier increases, unlike `multiplier`
  flat?: number
  bonus?: number //Bonus dmg or bonus elation for each component (is Break Effect for break)
  cr?: number //Bonus crit rate for each component
  overrideCr?: number
  cd?: number //Bonus crit dmg for each component
  overrideCd?: number
  res_pen?: number
  def_pen?: number
  notDoT?: boolean // a Break tick that no DoT multiplier applies to
  on_turn_def_pen?: number // DEF ignore that a detonated DoT does not get
  break?: number
  // for a row that adds hits together: the toughness its total multiplier applies to, weighted by each hit's multiplier
  contraToughness?: number
  pBreak?: {
    percantage: number
    min: number
    max: number
  } // Percentage break value based on enemy's Max Toughness
  wasBreak?: boolean
  // a True DMG copy of another hit: worked out as that hit, then taken at `share`
  trueOf?: { hit: IScaling; share: number }
  energy?: number
  chance?: { base: number; fixed: boolean }
  overrideIndex?: number
  dotType?: DebuffTypes
  cap?: { scaling: number; multiplier: Stats; override?: number; hits?: number } //Bleed Cap
  toughCap?: number
  vul?: number
  debuffElement?: Element // Only used for chance
  sum?: boolean
  spendsSp?: boolean // whether using the attack spends a Skill Point, where that differs from "only a Skill does"
  nextAttack?: boolean // an extra hit on the next attack only, which a rotation counts once when it has been set up
  eachWave?: boolean // a Technique hit that lands again at the start of every wave
  laterWave?: boolean // the row for those waves, worked out from the later-wave stats
  alsoType?: TalentType // a second ability type, for DMG the kit says is "also considered" another
  fromMemo?: boolean // an ally's Additional DMG that the memosprite's part of an attack set off
  joint?: string // on the rows of a Joint ATK: who attacks alongside
  hitSplit?: number[]
  bonusSplit?: number[] // Used by DHIL
  cdSplit?: number[] // Used by DHIL
  summon?: boolean
  byMemo?: boolean // worked out with the memosprite's stats, whatever its type
  useOwnerStats?: boolean // Used Owner's Stats (Netherwing)
  trueRaw?: boolean // Ignore enemy's multipliers
  atkBonus?: number
  atkSplit?: number[]
  ehrBonus?: number
  detonate?: boolean
  elation?: number // Used to compare higher (Yao Guang)
  punchline?: number // Used for overriding Banger
  merrymake?: number
  punchlineBonus?: number
  weaknessBypass?: number
  assist?: boolean // Assist Skill
  isFua?: boolean // Used for FUA multi-type override
  // Don't set this if the ability is already a FUA
  contra?: boolean // If it's a contra-time
  breakEffect?: number
}

export interface ISuperBreakScaling {
  name: string
  element: Element
  break?: number
  min?: number
  max?: number
  property?: TalentProperty
  multiplier?: number
}

export interface IContent {
  type?: 'toggle' | 'number' | 'element' | 'multiple'
  trace?: string
  id: string
  text: string
  title: string
  content: string
  show: boolean
  default?: any
  max?: number | string
  min?: number | string
  debuff?: boolean
  unique?: boolean
  auto?: boolean // worked out from a global setting, so it has no row of its own
  reapplies?: boolean | number // a debuff that new waves get by itself; a number caps what they get
  reappliesWith?: string // and only while this toggle is on
  options?: { name: string; value: string }[]
  chance?: { base: number; fixed: boolean; growth?: number }
  duration?: number
  expireTurnStart?: boolean // Apply to Aura-type buffs that reduce count on turn start
  value?: { base: number; growth: number; style: TalentScalingStyle }[]
  level?: number
  sync?: boolean // Determine if this modifier should be synced when comparing builds
  byMemo?: boolean // a memosprite's, so its hit chance is worked from their stats
  short?: string // a card's label, where `text` is too long for it
  sub?: string // and a second line under it
  wearer?: string // whose gear it is, shown before the effect on the card
  cone?: string // the Light Cone a row comes from, filled in with the wearer's
  debuffElement?: Element // Only used for chance
  showServant?: boolean
  excludeSummon?: boolean
  self?: boolean // an ally toggle its wearer may also use
  memoOnly?: boolean // listed on the Memosprite tab only
}

export interface IWeaponContent {
  showWearer?: boolean // adds the wearer's name to the toggle of a team-wide Light Cone
  short?: string // the card's name line; the Light Cone's name when absent
  sub?: string // the card's grey effect line
  wearer?: string // shown before the effect on the card
  type?: 'toggle' | 'number' | 'element'
  id: string
  default?: any
  max?: number | string
  min?: number | string
  debuff?: boolean
  auto?: boolean
  reapplies?: boolean | number
  chance?: { base: number; fixed: boolean; growth?: number }
  duration?: number
  text: string
  show: boolean
  options?: { name: string; value: string }[]
  debuffElement?: Element // Only used for chance
  excludeSummon?: boolean
  self?: boolean // an ally toggle its wearer may also use
  scaling: (
    base: BaseStatsType, // Stats of the character
    form: Record<string, any>,
    r: number,
    extra: {
      team: ITeamChar[]
      element: Element
      own: BaseStatsType
      totalEnergy: number
      index: number
      owner?: number
      debuffs: { type: DebuffTypes; count: number }[]
      globalMod: GlobalModifiers
    },
    //"element" is the element of the wearer
    // "own" is the stat of the wearer
  ) => BaseStatsType
}

export interface ITalentDisplay {
  energy?: number
  trace: string
  title: string
  content: string
  upgrade?: string[]
  value?: { base: number; growth: number; style: TalentScalingStyle }[]
  level?: number
  image?: string
  tag?: string
  sp?: number
  participantId?: number
  /** My Characters shows a picture once per heading; this repeats it */
  repeatIcon?: boolean
  /**
   * Abilities written into this one's text that are listed on their own, each starting at its title in bold.
   * My Characters and the calculator's ability column do this; Team Setup shows the whole text.
   */
  parts?: { title: string; tag: string; image?: string; trace?: string }[]
}

export interface ITalent {
  [key: string]: ITalentDisplay
}

export interface IConditional {
  upgrade: {
    normal: boolean
    skill: boolean
    burst: boolean
  }
  talents: ITalent
  content: IContent[]
  teammateContent: IContent[]
  preCompute: (form: Record<string, any>) => BaseStatsType
  preComputeShared: (own: BaseStatsType, base: BaseStatsType, form: Record<string, any>) => BaseStatsType
  postCompute: (base: BaseStatsType, form: Record<string, any>) => BaseStatsType
}

export type ConditionalFunction = (c: number, a: number, t: ITalentLevel, team?: ITeamChar[]) => IConditional

export const Banger: IContent = {
  type: 'number',
  id: 'banger',
  text: `Certified Banger [Party Trick]`,
  short: 'Certified Banger',
  sub: 'Elation DMG+',
  trace: 'Elation',
  content: `Characters participating in the <b class="text-aha">Aha Instant</b> obtain the <b class="text-blue">Certified Banger</b> state, and <b class="text-orange-400">Punchline</b> from the current <b class="text-aha">Aha Instant</b> are taken into account for this state, lasting for <span class="text-desc">2</span> turns. Ability effects and <b class="elation">Elation DMG</b> produced by the <b class="text-blue">Certified Banger</b> state are calculated based on the <b class="text-orange-400">Punchline</b> points taken into account.
      <br /><b class="text-orange-400">Punchlines</b> taken into account for multiple <b class="text-blue">Certified Banger</b> states are combined for calculation.
      <br />The duration of each <b class="text-blue">Certified Banger</b> state is calculated independently.
      <br />
      <br />When Aeon ★ Aha possesses the <b class="text-rose-400">Faces of Elation</b> state, enhance <b class="text-blue">Certified Banger</b> to <b class="text-indigo-300">Party Trick</b> which affect the <b>Innate Trace</b> effects of ally Elation characters.`,
  title: 'Certified Banger [Party Trick]',
  show: true,
  default: 20,
  min: 0,
  duration: 2,
}
