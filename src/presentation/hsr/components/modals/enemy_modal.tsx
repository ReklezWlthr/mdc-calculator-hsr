import { useStore } from '@src/data/providers/app_store_provider'
import { DebuffIcon, Element } from '@src/domain/constant'
import { TextInput } from '@src/presentation/components/inputs/text_input'
import _ from 'lodash'
import classNames from 'classnames'
import { BaseElementColor } from '@src/presentation/hsr/components/tables/scaling_sub_rows'
import { toPercentage } from '@src/core/utils/data_format'
import { observer } from 'mobx-react-lite'
import { CheckboxInput } from '@src/presentation/components/inputs/checkbox'
import { StatsObject, StatsObjectKeys } from '@src/data/lib/stats/baseConstant'
import { SelectInput } from '@src/presentation/components/inputs/select_input'
import { Enemies } from '@src/data/db/enemies'
import { EnemySelect } from '@src/presentation/hsr/components/inputs/enemy_select'
import { EnemyHpMultiplier, EnemyHpScaling } from '@src/domain/scaling'
import { Tooltip } from '@src/presentation/components/tooltip'

export const EnemyModal = observer(
  ({ stats, compare, compareIndex }: { stats: StatsObject; compare?: boolean; compareIndex?: number }) => {
    const { calculatorStore, teamStore, setupStore } = useStore()
    const store = compare ? setupStore : calculatorStore
    const setValue: (key: string, value: any) => void = store.setValue
    const { res, level, enemy, scaling } = compare ? setupStore : calculatorStore
    const isTrotter = _.includes(enemy, 'Trot')
    const charLevel = teamStore.characters[calculatorStore.selected]?.level
    const rawDef = isTrotter ? 15 * (+level || 1) + 300 : 10 * (+level || 1) + 200
    const pen = stats?.getValue(StatsObjectKeys.DEF_PEN) || 0
    const red = stats?.getValue(StatsObjectKeys.DEF_REDUCTION) || 0
    const def = _.max([rawDef * (1 - pen - red), 0])
    const defMult = store.getDefMult(charLevel, pen, red)

    const enemyData = _.find(Enemies, (item) => item.name === enemy)
    const locked = !!enemy
    const lockStyle = classNames({ 'opacity-50': locked })
    const statusRes = _.toPairs(enemyData?.statusRes).filter(([, value]) => !!value)

    return (
      <div className="w-[550px] p-4 text-white rounded-xl bg-primary-dark space-y-3 font-semibold">
        <p>Target Enemy Setting</p>
        <div className="flex gap-4">
          <div className="flex flex-col w-full gap-y-1">
            <p className="text-sm">Enemy Preset</p>
            <EnemySelect
              value={enemy}
              onChange={(name) => {
                setValue('enemy', name)
                const enemyData = _.find(Enemies, (item) => item.name === name)
                if (enemyData) {
                  setValue(
                    'res',
                    _.reduce(
                      _.map(Element),
                      (acc, curr) => {
                        acc[curr] = (enemyData?.res[curr] || 0) * 100
                        return acc
                      },
                      {},
                    ),
                  )
                  setValue('weakness', enemyData?.weakness)
                  setValue('hp', _.round(enemyData?.baseHp * EnemyHpScaling[scaling][+level - 1]))
                  setValue('toughness', enemyData?.toughness)
                  setValue('effRes', enemyData?.effRes)
                }
              }}
            />
          </div>
          <div className="flex flex-col gap-y-1">
            <p className="text-sm">Level</p>
            <TextInput
              type="number"
              min={1}
              value={level.toString()}
              onChange={(value) => {
                if (enemyData) setValue('hp', _.round(enemyData?.baseHp * EnemyHpScaling[scaling][(+value || 1) - 1]))
                setValue('level', value === '' ? '' : value)
              }}
              style="!w-[60px]"
            />
          </div>
        </div>
        {locked && (
          <p className="text-xs font-normal text-gray">
            <i className="mr-1.5 fa-solid fa-lock" />
            Dimmed values are set by the preset. Clear it to edit.
          </p>
        )}
        <div className="flex justify-between gap-4">
          <div className="w-full space-y-4">
            <div className="flex gap-3">
              <div className="flex flex-col w-full gap-y-1">
                <div className="flex items-center gap-2">
                  <p className="text-sm">Max HP</p>
                  <Tooltip
                    title="Enemy Max HP"
                    body={
                      <p className="font-normal">
                        The calculator will try to scale the target's Max HP and automatically fills the value, but the
                        value may be inaccurate. Feel free to change it.
                        <br />
                        Use <b>MoC / AA</b> scaling for Memory of Chaos and Anomaly Arbitration, and <b>Base</b> for Pure
                        Fiction and Apocalyptic Shadow.
                        <br />
                        Currently, this value is only used to calculate <b className="text-hsr-physical">Bleed DMG</b>,
                        so in most cases, it will not affect the calculation. Additionally, most high-level bosses have
                        so much HP that the <b className="text-hsr-physical">Bleed DMG</b> will be capped out before the
                        result starts to become inaccurate.
                      </p>
                    }
                    style="w-[450px]"
                  >
                    <i className="fa-regular fa-question-circle text-gray" />
                  </Tooltip>
                </div>
                <TextInput value={store.hp?.toString()} onChange={(values) => setValue('hp', values as any)} min={0} />
              </div>
              <div className="flex flex-col gap-y-1">
                <p className="text-sm whitespace-nowrap">HP Scaling</p>
                <SelectInput
                  options={[
                    { name: 'Base', value: '1' },
                    { name: 'MoC / AA', value: '3' },
                  ]}
                  value={scaling}
                  onChange={(value) => {
                    if (enemyData)
                      setValue(
                        'hp',
                        _.round(enemyData?.baseHp * EnemyHpScaling[value][(+level || 1) - 1] * EnemyHpMultiplier[value]),
                      )
                    setValue('scaling', value)
                  }}
                  style="!w-[100px]"
                />
              </div>
            </div>
            <div className="flex gap-3">
              <div className="flex flex-col w-full gap-y-1">
                <div className="flex items-center gap-2">
                  <p className={classNames('text-sm', lockStyle)}>Toughness</p>
                  <Tooltip
                    title="Regarding Enemies with Multiple Toughness Bars"
                    body={
                      <p className="font-normal">
                        This should only represent the Toughness value of a <b>SINGLE</b> Toughness Bar even when the
                        target has multiple of them (e.g. Sunday Boss). The target will sustain Break DMG every time a
                        Bar is depleted but will not go into Weakness Broken state until all of them are depleted. Every
                        effects triggered will only consider a single-bar worth of Toughness value.
                      </p>
                    }
                    style="w-[450px]"
                  >
                    <i className="fa-regular fa-question-circle text-gray" />
                  </Tooltip>
                </div>
                <TextInput
                  value={store.toughness?.toString()}
                  onChange={(values) => setValue('toughness', values as any)}
                  min={0}
                  disabled={locked}
                  style={lockStyle}
                />
              </div>
              <div className={classNames('flex flex-col w-full gap-y-1', lockStyle)}>
                <p className="text-sm">Effect RES</p>
                <div className="flex items-center gap-x-2">
                  <TextInput
                    value={(store.effRes * 100)?.toString()}
                    onChange={(value) => setValue('effRes', (Number(value) / 100) as any)}
                    disabled={locked}
                  />
                  {+level >= 51 && (
                    <p className="text-xs font-normal">+{_.min([10, 0.4 * (+level - 50)]).toFixed(1)}%</p>
                  )}
                </div>
              </div>
            </div>
            <Tooltip
              title="Enemy DEF"
              body={
                <div className="space-y-1 font-normal">
                  <p>
                    DEF = ({isTrotter ? 300 : 200} + {isTrotter ? 15 : 10} &#215; <b className="text-red">{level || 1}</b>)
                    {!!(pen || red) && (
                      <span>
                        {' '}
                        &#215; (1 - {!!pen && <b className="text-red">{toPercentage(pen)}</b>}
                        {!!(pen && red) && ` - `}
                        {!!red && <b className="text-desc">{toPercentage(red)}</b>})
                      </span>
                    )}
                  </p>
                  {!!pen && (
                    <p>
                      <span className="text-desc">✦</span> DEF PEN: <span className="text-red">{toPercentage(pen)}</span>
                    </p>
                  )}
                  {!!red && (
                    <p>
                      <span className="text-desc">✦</span> DEF Reduction:{' '}
                      <span className="text-desc">{toPercentage(red)}</span>
                    </p>
                  )}
                  <p>
                    Multiplier = 1 - <b className="text-yellow">{_.round(def).toLocaleString()}</b> / (
                    <b className="text-yellow">{_.round(def).toLocaleString()}</b> +{' '}
                    <b className="text-blue">{charLevel}</b> &#215; 10 + 200)
                  </p>
                </div>
              }
              style="w-[360px]"
            >
              <div className="flex items-center gap-2 px-2 py-1 text-sm font-normal rounded-lg w-fit bg-primary-darker text-gray">
                <p>
                  DEF <b className="text-yellow">{_.round(def).toLocaleString()}</b>
                </p>
                <p className="pl-2 border-l border-primary-border">
                  DEF Multiplier <b className="text-orange-300">{toPercentage(defMult)}</b>
                </p>
                <i className="fa-regular fa-question-circle" />
              </div>
            </Tooltip>
            <div>
              <p className="text-sm">Status RES</p>
              <div className="flex flex-wrap items-center gap-x-3">
                {!statusRes.length && <p className="text-sm font-normal text-gray">None</p>}
                {_.map(statusRes, ([key, value]) => (
                  <p className="text-sm font-normal text-gray" key={key}>
                    {key}: {toPercentage(value)}
                  </p>
                ))}
              </div>
            </div>
          </div>
          <div className={classNames('flex flex-col gap-y-1.5 shrink-0', lockStyle)}>
            <div className="grid grid-cols-[90px_32px_50px] items-center gap-2 text-xs text-gray">
              <p>Element</p>
              <p className="text-center">Weak</p>
              <p className="text-center">RES</p>
            </div>
            {_.map(_.omit(BaseElementColor, 'None'), (item, key: Element) => {
              const weak = _.includes(store.weakness, key)
              return (
                <div className="grid grid-cols-[90px_32px_50px] items-center gap-2" key={key}>
                  <p className={classNames('whitespace-nowrap text-sm', item)}>{key}</p>
                  <button
                    type="button"
                    aria-label={`${key} Weakness`}
                    aria-pressed={weak}
                    disabled={locked}
                    className={classNames('text-sm disabled:cursor-not-allowed', weak ? item : 'text-primary-light')}
                    onClick={() => setValue('weakness', _.xor(store.weakness, [key]))}
                  >
                    <i className={classNames(weak ? 'fa-solid' : 'fa-regular', 'fa-circle')} />
                  </button>
                  <TextInput
                    type="number"
                    value={(res[key] || 0).toString()}
                    onChange={(value) => store.setRes(key, value as any as number)}
                    style="!w-[50px]"
                    disabled={locked}
                  />
                </div>
              )
            })}
          </div>
        </div>
      </div>
    )
  },
)
