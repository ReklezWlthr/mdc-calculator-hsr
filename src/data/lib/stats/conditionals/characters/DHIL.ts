import _ from 'lodash'
import { output } from '@src/domain/stats'
import { Element, Stats, TalentProperty, TalentType } from '@src/domain/constant'
import { defineKit, flat, percent, hitsFor } from '../kit'
import { dhilText } from './text/DHIL'

const hit = hitsFor(Element.IMAGINARY)

export default defineKit(
  '1213',
  'Dan Heng • Imbibitor Lunae',
  (c) => ({
    basic: c >= 3 ? 1 : 0,
    skill: c >= 3 ? 2 : 0,
    ult: c >= 5 ? 2 : 0,
    talent: c >= 5 ? 2 : 0,
  }),
  dhilText,
  ({ c, a, talents, exToggled }) => ({
    content: [
      {
        type: 'number',
        id: 'dhil_sp',
        text: `Skill Point Consumed`,
        short: talents.skill.title,
        sub: 'SP spent: Enhanced Basic ATK',
        ...talents.skill,
        show: true,
        default: 3,
        min: 0,
        max: 3,
        unique: true,
        sync: true,
      },
      {
        type: 'number',
        id: 'righteous_heart',
        text: `Initial Righteous Heart Stacks`,
        short: 'Righteous Heart',
        sub: 'Starting stacks: DMG+',
        ...talents.talent,
        show: true,
        default: 0,
        min: 0,
        max: c >= 1 ? 10 : 6,
        unique: true,
      },
      {
        type: 'number',
        id: 'outroar',
        text: `Initial Outroar Stacks`,
        short: 'Outroar',
        sub: 'Starting stacks: CDMG+',
        ...talents.skill,
        show: true,
        default: 0,
        min: 0,
        max: 4,
        unique: true,
      },
      {
        type: 'number',
        id: 'dhil_e6',
        text: `E6 Imaginary RES PEN Stacks`,
        short: talents.c6.title,
        sub: 'E6, Stacks: RES PEN+',
        ...talents.c6,
        show: c >= 6,
        default: 0,
        min: 0,
        max: 3,
      },
      {
        type: 'toggle',
        id: 'dhil_ex',
        text: `Affinitive Eidolon Bonus DMG`,
        short: talents.ex.title,
        sub: 'Affinitive Eidolon: DMG+',
        ...talents.ex,
        show: exToggled,
        default: true,
        duration: 3,
      },
    ],
    hits: {},
    buffs: [
      {
        stat: Stats.ALL_DMG,
        name: 'Affinitive Eidolon',
        value: 2.4,
        when: (f) => f.dhil_ex,
      },
    ],
    self: (base, form) => {
      // For attacks that can't increase stack
      const outroar_norm = form.outroar * percent(talents.skill)
      const righteous_heart = (hit: number, offset: number = 0) =>
        // Offset is used for adjacent attack that starts from 4th hit
        // Stack is gained AFTER the previous hit land (Start from 0)
        _.map(Array(hit - offset).fill(form.righteous_heart), (value, i) => {
          const currentStacks = _.min([c >= 1 ? 10 : 6, value + (offset + i) * (c >= 1 ? 2 : 1)])
          return currentStacks * (flat(talents.talent) / 100)
        })
      const outroar = (hit: number, padding: number = 0) =>
        // Stack is gained BEFORE the previous hit land (Start from 1, at 4th hit)
        // +1 Stack before calculating the first hit
        [
          ...(padding ? _.map(Array(padding), () => percent(talents.skill) * form.outroar) : []),
          ..._.map(Array(hit - 3).fill(form.outroar), (value, i) => {
            const currentStacks = _.min([4, value + i + 1])
            return currentStacks * percent(talents.skill)
          }),
        ]
      switch (form.dhil_sp) {
        case 1:
          base.BASIC_SCALING = [
            hit(TalentType.BA, 'Single Target', percent(talents.normal_alt1), 20, {
              bonusSplit: righteous_heart(3),
              cd: outroar_norm,
              sum: true,
              spendsSp: true,
              hitSplit: [0.33, 0.33, 0.34],
            }),
          ]
          break
        case 2:
          base.BASIC_SCALING = [
            hit(TalentType.BA, 'Main Target', percent(talents.normal_alt2), 30, {
              bonusSplit: righteous_heart(5),
              cdSplit: outroar(5, 3),
              sum: true,
              spendsSp: true,
              hitSplit: [0.2, 0.2, 0.2, 0.2, 0.2],
            }),
            hit(TalentType.BA, 'Adjacent', percent(talents.normal_alt2, 1), 10, {
              bonusSplit: righteous_heart(5, 3),
              cdSplit: outroar(5),
              hitSplit: [0.5, 0.5],
            }),
          ]
          break
        case 3:
          base.BASIC_SCALING = [
            hit(TalentType.BA, 'Main Target', percent(talents.normal_alt3), 40, {
              bonusSplit: righteous_heart(7),
              cdSplit: outroar(7, 3),
              res_pen: form.dhil_e6 * 0.2,
              sum: true,
              spendsSp: true,
              hitSplit: [0.142, 0.142, 0.142, 0.142, 0.142, 0.142, 0.148],
            }),
            hit(TalentType.BA, 'Adjacent', percent(talents.normal_alt3, 1), 20, {
              bonusSplit: righteous_heart(7, 3),
              cdSplit: outroar(7),
              res_pen: form.dhil_e6 * 0.2,
              hitSplit: [0.25, 0.25, 0.25, 0.25],
            }),
          ]
          break
        default:
          base.BASIC_SCALING = [
            hit(TalentType.BA, 'Single Target', percent(talents.normal), 10, {
              bonusSplit: righteous_heart(2),
              cd: outroar_norm,
              sum: true,
              hitSplit: [0.3, 0.7],
            }),
          ]
      }
      base.ULT_SCALING = [
        hit(TalentType.ULT, 'Main Target', percent(talents.ult), 20, {
          sum: true,
          hitSplit: [0.3, 0.3, 0.4],
          cd: outroar_norm,
          bonusSplit: righteous_heart(3),
        }),
        hit(TalentType.ULT, 'Adjacent', percent(talents.ult, 1), 20, {
          cd: outroar_norm,
          bonusSplit: righteous_heart(3),
        }),
      ]
      base.TECHNIQUE_SCALING = [hit(TalentType.TECH, 'AoE', 1.2, 20, { sum: true, bonusSplit: righteous_heart(1) })]
      if (exToggled) {
        base.TALENT_SCALING.push(
          hit(TalentType.BA, 'Affinitive Eidolon - AoE', 5, 0, {
            property: TalentProperty.FUA,
            sum: true,
            cd: outroar_norm,
            bonusSplit: righteous_heart(6),
            hitSplit: [0.16, 0.16, 0.16, 0.16, 0.16, 0.2],
          }),
        )
      }
      if (form.dhil_sp) {
        base.BA_ALT = +form.dhil_sp
      } else {
        base.BA_ALT = false
      }
      const r_offset = (hit: number) => _.min([form.righteous_heart + hit * (c >= 1 ? 2 : 1), c >= 1 ? 10 : 6])
      const o_offset = (hit: number) => _.min([4, form.outroar + hit])
      base.CALLBACK.push(
        output((x) => {
          let hit = 2

          switch (form.dhil_sp) {
            case 1:
              hit = 3
              break
            case 2:
              hit = 5
              break
            case 3:
              hit = 7
              break
          }

          x.BASIC_SCALING = _.map(x.BASIC_SCALING, (item) =>
            item.property === TalentProperty.ADD
              ? {
                  ...item,
                  bonus: r_offset(hit) * percent(talents.talent),
                  cd: o_offset(hit) * percent(talents.skill),
                }
              : item,
          )
          x.ULT_SCALING = _.map(x.ULT_SCALING, (item) =>
            item.property === TalentProperty.ADD
              ? {
                  ...item,
                  bonus: r_offset(3) * percent(talents.talent),
                  cd: o_offset(0) * percent(talents.skill),
                }
              : item,
          )

          return x
        }),
      )
    },
    post: (base, _1, { weakness }) => {
      if (_.includes(weakness, Element.IMAGINARY) && a.a6)
        base[Stats.CRIT_DMG].push({
          name: 'Ascension 6 Passive',
          source: 'Self',
          value: 0.24,
        })
    },
  }),
)
