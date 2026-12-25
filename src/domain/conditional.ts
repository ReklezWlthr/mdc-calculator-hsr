import { StatsObject } from '@src/data/lib/stats/baseConstant'
import {
  DebuffTypes,
  Element,
  GlobalModifiers,
  ITalentLevel,
  ITeamChar,
  PathType,
  Stats,
  TalentProperty,
  TalentType,
} from './constant'
import _ from 'lodash'
import { findCharacter } from '@src/core/utils/finder'

export type TalentScalingStyle = 'linear' | 'curved' | 'flat' | 'heal' | 'pure' | 'arcana' | 'dot' | 'hycilens'

export interface IScaling {
  name: string
  scale?: Stats
  value: { scaling: number; multiplier: Stats; override?: number; hits?: number }[]
  element: Element | TalentProperty
  property: TalentProperty
  type: TalentType
  multiplier?: number
  flat?: number
  bonus?: number //Bonus dmg or bonus elation for each component (is Break Effect for break)
  cr?: number //Bonus crit rate for each component
  overrideCr?: number
  cd?: number //Bonus crit dmg for each component
  overrideCd?: number
  res_pen?: number
  def_pen?: number
  break?: number
  pBreak?: {
    percantage: number
    min: number
    max: number
  } // Percentage break value based on enemy's Max Toughness
  wasBreak?: boolean
  energy?: number
  chance?: { base: number; fixed: boolean }
  overrideIndex?: number
  dotType?: DebuffTypes
  cap?: { scaling: number; multiplier: Stats; override?: number; hits?: number } //Bleed Cap
  toughCap?: number
  vul?: number
  debuffElement?: Element // Only used for chance
  sum?: boolean
  hitSplit?: number[]
  bonusSplit?: number[] // Used by DHIL
  cdSplit?: number[] // Used by DHIL
  summon?: boolean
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
  options?: { name: string; value: string }[]
  chance?: { base: number; fixed: boolean; growth?: number }
  duration?: number
  expireTurnStart?: boolean // Apply to Aura-type buffs that reduce count on turn start
  value?: { base: number; growth: number; style: TalentScalingStyle }[]
  level?: number
  sync?: boolean // Determine if this modifier should be synced when comparing builds
  debuffElement?: Element // Only used for chance
  showServant?: boolean
  excludeSummon?: boolean
}

export interface IWeaponContent {
  type?: 'toggle' | 'number' | 'element'
  id: string
  default?: any
  max?: number | string
  min?: number | string
  debuff?: boolean
  chance?: { base: number; fixed: boolean; growth?: number }
  duration?: number
  text: string
  show: boolean
  options?: { name: string; value: string }[]
  debuffElement?: Element // Only used for chance
  excludeSummon?: boolean
  scaling: (
    base: StatsObject, // Stats of the character
    form: Record<string, any>,
    r: number,
    extra: {
      team: ITeamChar[]
      element: Element
      own: StatsObject
      totalEnergy: number
      index: number
      owner?: number
      debuffs: { type: DebuffTypes; count: number }[]
      globalMod: GlobalModifiers
    },
    //"element" is the element of the wearer
    // "own" is the stat of the wearer
  ) => StatsObject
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
  preCompute: (form: Record<string, any>) => StatsObject
  preComputeShared: (own: StatsObject, base: StatsObject, form: Record<string, any>) => StatsObject
  postCompute: (base: StatsObject, form: Record<string, any>) => StatsObject
}

export type ConditionalFunction = (c: number, a: number, t: ITalentLevel, team?: ITeamChar[]) => IConditional

export const GlobalContents: (team: ITeamChar[]) => IContent[] = (team) =>
  _.filter(
    [
      {
        type: 'toggle',
        id: 'broken',
        text: `Weakness Broken`,
        trace: 'Mechanic - Weakness Break',
        content: `Once the enemy's Toughness bar depleted, the enemy will suffer a Weakness Break and enters a Weakness Broken state. This affects some character's ability and enables some game mechanics (e.g. Super Break).
        <br />
        <br />Normally, Super Break's activation is tied to this toggle, unless <b class="text-hsr-fire">The Dahlia</b>'s zone is active to bypass this.`,
        title: 'Weakness Broken',
        show: true,
        default: true,
        unique: true,
      },
      {
        type: 'toggle',
        id: 'frozen',
        text: `Frozen`,
        trace: 'Mechanic - Frozen',
        content: `This toggle is mainly used as a trigger condition for certain abilities of some characters, like Misha, Herta or Yanqing.
        <br />By toggling this modifier on, the enemy will also be considered suffering an extra debuff count.`,
        title: 'Frozen',
        show: true,
        default: true,
        debuff: true,
      },
      {
        type: 'number',
        id: 'enemy_count',
        text: `Enemies On-Field`,
        trace: 'Mechanic - Enemies On-Field',
        content: `Modifier determining the amount of enemies on the current field. Mostly used for DMG distribution and/or effect enhancement of some abilities or Light Cones.`,
        title: 'Weakness Broken',
        show: true,
        unique: true,
        default: 3,
        min: 1,
      },
      {
        type: 'number',
        id: 'punchline',
        text: `Punchline [Bliss]`,
        trace: 'Mechanic - Elation',
        content: `<b class="text-orange-400">Punchline</b> is shared by the whole team. When dealing <b class="elation">Elation DMG</b>, the more <b class="text-orange-400">Punchline</b> points taken into account, the higher the <b class="elation">Elation DMG</b>.
        <br />After each <b class="text-aha">Aha Instant</b>, all <b class="text-orange-400">Punchline</b> point(s) will be cleared and given to each character as <b class="text-blue">Certified Banger</b>.
        <br />
        <br />This value is only used to calculate the effect of each character's Elation Skill within each single <b class="text-aha">Aha Instant</b>.
        <br />
       <br />When Aeon ★ Aha possesses the <b class="text-rose-400">Faces of Elation</b> state, enhance <b class="text-orange-400">Punchline</b> to <b class="text-orange-600">Bliss</b>.`,
        title: 'Punchline [Bliss]',
        show: _.some(team, (item) => findCharacter(item.cId)?.path === PathType.ELATION),
        default: 20,
        min: 0,
        unique: true,
      },
      {
        type: 'toggle',
        id: 'finality',
        text: `Finality Chorus`,
        trace: 'Mechanic - Finality',
        content: `A global effect activated when the Finality Leader uses their Finality Skill. During this period, Finality Countdown appears on the Action Order, and <b class="text-finality">Finality Chorus</b> ends when Finality Countdown takes action.`,
        title: 'Finality Chorus',
        show: _.some(team, (item) => findCharacter(item.cId)?.path === PathType.FINALITY),
        default: true,
        unique: true,
      },
      {
        type: 'element',
        id: 'finality_leader',
        text: `Finality Leader`,
        trace: 'Mechanic - Finality',
        content: `The Finality character who can use their Finality Skill to activate certain <b class="text-finality">Finality Chorus</b> effects.`,
        title: 'Finality Leader',
        show: _.some(team, (item) => findCharacter(item.cId)?.path === PathType.FINALITY),
        default: null,
        unique: true,
        options: [
          { name: 'None', value: null },
          ..._.map(
            _.filter(team, (t) => findCharacter(t.cId)?.path === PathType.FINALITY),
            (t) => ({ name: findCharacter(t.cId)?.name, value: t.cId }),
          ),
        ],
      },
    ] as IContent[],
    (item) => item.show,
  )

export const Banger: IContent = {
  type: 'number',
  id: 'banger',
  text: `Certified Banger [Party Trick]`,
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
}
