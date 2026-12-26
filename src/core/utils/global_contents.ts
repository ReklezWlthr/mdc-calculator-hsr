import { IContent } from '@src/domain/conditional'
import { ITeamChar, PathType } from '@src/domain/constant'
import _ from 'lodash'
import { findCharacter } from './finder'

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
        title: 'Enemies On-Field',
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

