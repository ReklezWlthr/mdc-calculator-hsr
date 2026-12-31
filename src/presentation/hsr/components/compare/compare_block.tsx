import { IScaling } from '@src/domain/conditional'
import { atBattleStart } from '@src/core/engine/battleStart'
import { useCalculator } from '@src/core/hooks/useCalculator'
import { StatsObjectKeys } from '@src/data/lib/stats/baseConstant'
import { useStore } from '@src/data/providers/app_store_provider'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'
import { findCharacter } from '@src/core/utils/finder'
import { ScalingWrapper } from '@src/presentation/hsr/components/tables/scaling_wrapper'
import { CompareSubRows } from '@src/presentation/hsr/components/tables/compare_sub_row'
import { CompareConditionalBlock } from '@src/presentation/hsr/components/compare/compare_conditional_block'
import classNames from 'classnames'
import { LCBlock } from '@src/presentation/hsr/components/lc_block'
import { MiniRelicBlock } from '@src/presentation/hsr/components/mini_relic_block'
import { PrimaryButton } from '@src/presentation/components/primary.button'
import { StatBlock } from '@src/presentation/hsr/components/stat_block'
import { useCallback } from 'react'
import { StatsModal } from '@src/presentation/hsr/components/modals/stats_modal'
import { CompareTraceBlock } from '@src/presentation/hsr/components/compare/compare_trace_block'
import { CompareSuperBreakSubRows } from '../tables/compare_super_break_sub_row'
import { SuperBreakDivider } from '../tables/super_break_divider'
import { numberRepeats } from '@src/core/engine/rowDamage'
import { CharacterSelect } from '../character_select'
import { BaseAggro, BaseSummonAggro, Element, PathType, TalentProperty, TalentType } from '@src/domain/constant'
import { CompareTotalRows } from '../tables/compare_total_row'
import { EnemyModal } from '../modals/enemy_modal'
import { DebuffModal } from '../modals/debuff_modal'
import { AdditionalCompareBlock } from './additional_compare_block'
import { CompareSummonConditionalBlock } from './compare_summon_conditional_block'
import { CompareBonusSuperBreakSubRows } from '../tables/compare_bonus_super_break_sub_row'
import { COMPARE_GRID } from '../tables/grid'

// one shared array, so a setup without a saved order does not recalculate on every render
const DEFAULT_ORDER: string[] = []

export const CompareBlock = observer(() => {
  const { setupStore, modalStore } = useStore()

  const tab = setupStore.tab
  const team = [setupStore.main.char, ..._.map(setupStore.comparing, (item) => item?.char)]
  const [setupIndex, charIndex] = setupStore.selected
  const focusedChar = team[setupIndex][charIndex]

  const selected = _.findIndex(setupStore.main?.char, (item) => item?.cId === setupStore.mainChar)
  const selectedS1 = _.findIndex(setupStore.comparing[0]?.char, (item) => item.cId === setupStore.mainChar)
  const selectedS2 = _.findIndex(setupStore.comparing[1]?.char, (item) => item.cId === setupStore.mainChar)
  const selectedS3 = _.findIndex(setupStore.comparing[2]?.char, (item) => item.cId === setupStore.mainChar)
  const char = setupStore.main?.char?.[selected]
  const charData = findCharacter(setupStore.mainChar)
  const focusedCharData = findCharacter(focusedChar?.cId)
  const { finalStats, mainComputed, main, ...mainContent } = useCalculator({
    teamOverride: setupStore.main?.char,
    effectOrderOverride: setupStore.main?.effectOrder || DEFAULT_ORDER,
    effectsOverride: (v) => setupStore.setEffects(0, v),
    doNotSaveStats: true,
    formOverride: setupStore.forms[0],
    indexOverride: selected,
    customOverride: setupStore.custom[0],
    customDebuffOverride: setupStore.customDebuff[0],
    weaknessOverride: setupStore.weakness,
    buffedOverride: setupStore.main?.buffed,
    exOverride: setupStore.main?.exEidolon,
    globalOverride: setupStore.globalMod[0],
    initFormFunction: (f, e) => setupStore.initForm(0, f, e),
    ahaOverride: (v) => {
      setupStore.ahaSpd.splice(0, 1, v)
      setupStore.setValue('ahaSpd', setupStore.ahaSpd)
    },
  })
  const sub1 = useCalculator({
    teamOverride: setupStore.comparing[0]?.char,
    effectOrderOverride: setupStore.comparing[0]?.effectOrder || DEFAULT_ORDER,
    effectsOverride: (v) => setupStore.setEffects(1, v),
    doNotSaveStats: true,
    formOverride: setupStore.forms[1],
    indexOverride: selectedS1,
    customOverride: setupStore.custom[1],
    customDebuffOverride: setupStore.customDebuff[1],
    weaknessOverride: setupStore.weakness,
    buffedOverride: setupStore.comparing[0]?.buffed,
    exOverride: setupStore.comparing[0]?.exEidolon,
    globalOverride: setupStore.globalMod[1],
    initFormFunction: (f, e) => setupStore.initForm(1, f, e),
    enabled: !!setupStore.comparing[0]?.char,
    ahaOverride: (v) => {
      setupStore.ahaSpd.splice(1, 1, v)
      setupStore.setValue('ahaSpd', setupStore.ahaSpd)
    },
  })
  const sub2 = useCalculator({
    teamOverride: setupStore.comparing[1]?.char,
    effectOrderOverride: setupStore.comparing[1]?.effectOrder || DEFAULT_ORDER,
    effectsOverride: (v) => setupStore.setEffects(2, v),
    doNotSaveStats: true,
    formOverride: setupStore.forms[2],
    indexOverride: selectedS2,
    customOverride: setupStore.custom[2],
    customDebuffOverride: setupStore.customDebuff[2],
    weaknessOverride: setupStore.weakness,
    buffedOverride: setupStore.comparing[1]?.buffed,
    exOverride: setupStore.comparing[1]?.exEidolon,
    globalOverride: setupStore.globalMod[2],
    initFormFunction: (f, e) => setupStore.initForm(2, f, e),
    enabled: !!setupStore.comparing[1]?.char,
    ahaOverride: (v) => {
      setupStore.ahaSpd.splice(2, 1, v)
      setupStore.setValue('ahaSpd', setupStore.ahaSpd)
    },
  })
  const sub3 = useCalculator({
    teamOverride: setupStore.comparing[2]?.char,
    effectOrderOverride: setupStore.comparing[2]?.effectOrder || DEFAULT_ORDER,
    effectsOverride: (v) => setupStore.setEffects(3, v),
    doNotSaveStats: true,
    formOverride: setupStore.forms[3],
    indexOverride: selectedS3,
    customOverride: setupStore.custom[3],
    customDebuffOverride: setupStore.customDebuff[3],
    weaknessOverride: setupStore.weakness,
    buffedOverride: setupStore.comparing[2]?.buffed,
    exOverride: setupStore.comparing[2]?.exEidolon,
    globalOverride: setupStore.globalMod[3],
    initFormFunction: (f, e) => setupStore.initForm(3, f, e),
    enabled: !!setupStore.comparing[2]?.char,
    ahaOverride: (v) => {
      setupStore.ahaSpd.splice(3, 1, v)
      setupStore.setValue('ahaSpd', setupStore.ahaSpd)
    },
  })

  const sumStats = [
    finalStats?.[selected],
    sub1.finalStats?.[selectedS1],
    sub2.finalStats?.[selectedS2],
    sub3.finalStats?.[selectedS3],
  ]
  const allStats = [finalStats, sub1.finalStats, sub2.finalStats, sub3.finalStats]
  const allDebuffs = [mainContent.finalDebuff, sub1.finalDebuff, sub2.finalDebuff, sub3.finalDebuff]
  const levels = [
    { level: _.map(setupStore.main?.char, 'level'), selected },
    { level: _.map(setupStore.comparing?.[0]?.char, 'level'), selected: selectedS1 },
    { level: _.map(setupStore.comparing?.[1]?.char, 'level'), selected: selectedS2 },
    { level: _.map(setupStore.comparing?.[2]?.char, 'level'), selected: selectedS3 },
  ]
  const contents = [mainContent.contents, sub1.contents, sub2.contents, sub3.contents]

  // two wearers of a Light Cone add rows of the same name, so rows are matched across setups by numbered name
  const keyed = (list: any[]) => {
    const keys = numberRepeats(_.map(list, 'name'))
    return _.map(list, (item, i) => ({ key: keys[i], item }))
  }
  const rowsOf = (type: string) => _.map(sumStats, (f) => keyed(f?.[type]))
  const getUniqueComponent = (type: string) => _.uniqBy(_.flatten(rowsOf(type)), 'key')

  const onOpenStatsModal = useCallback(
    () =>
      modalStore.openModal(
        <StatsModal
          compare
          teamIndex={setupIndex}
          stats={allStats[setupIndex][charIndex]}
          path={focusedCharData?.path}
          sumAggro={_.sumBy(
            allStats[setupIndex],
            (item) =>
              (BaseAggro[item.PATH] *
                (1 + (item.getValue(StatsObjectKeys.BASE_AGGRO) || 0)) *
                (1 + (item.getValue(StatsObjectKeys.AGGRO) || 0)) || 0) +
              (BaseSummonAggro[item.SUMMON_STATS?.SUMMON_ID] *
                (1 + (item.SUMMON_STATS?.getValue(StatsObjectKeys.BASE_AGGRO) || 0)) *
                (1 + (item.SUMMON_STATS?.getValue(StatsObjectKeys.AGGRO) || 0)) || 0),
          )}
        />,
      ),
    [allStats, charData],
  )
  const onOpenEnemyModal = useCallback(
    () => modalStore.openModal(<EnemyModal stats={allStats[setupIndex][charIndex]} compare />),
    [allStats, setupIndex, charIndex],
  )
  const onOpenDebuffModal = useCallback(
    () =>
      modalStore.openModal(
        <DebuffModal
          statsOverride={allStats[setupIndex]}
          selectedOverride={charIndex}
          debuffOverride={allDebuffs[setupIndex]}
          setup={setupIndex ? setupStore.comparing[setupIndex - 1]?.name : setupStore.main?.name}
        />,
      ),
    [allStats, setupIndex, charIndex, allDebuffs],
  )

  // whether any setup deals Super Break with this row
  const hasSuperBreak = (talent: TalentType, row: IScaling) =>
    !!row.break && _.some(sumStats, (item) => atBattleStart(talent, item, row).stats?.SUPER_BREAK)

  const renderRow = (type: string, talent: TalentType) => (
    <div className="space-y-1">
      {_.map(getUniqueComponent(type), ({ key, item }) => (
        <CompareSubRows
          key={key}
          totalKey={key}
          scaling={_.map(rowsOf(type), (list) => _.find(list, { key })?.item)}
          stats={sumStats}
          allStats={allStats}
          level={levels}
          name={item.name}
          property={item.property}
          element={item.property === TalentProperty.TRUE ? Element.NONE : item.element}
          type={talent}
          setupNames={_.map([setupStore.main, ...setupStore.comparing], 'name')}
          debuffs={allDebuffs}
        />
      ))}
      {_.some(mainComputed?.[type], (item) => hasSuperBreak(talent, item)) && (
        <div className="space-y-1">
          <SuperBreakDivider element={_.find(mainComputed?.[type], (item) => hasSuperBreak(talent, item)).element} />
          {_.map(
            _.filter(keyed(mainComputed?.[type]), ({ item }) => hasSuperBreak(talent, item)),
            ({ key, item }) => (
              <CompareSuperBreakSubRows
                key={key}
                totalKey={`${key}_SB`}
                scaling={_.map(rowsOf(type), (list) => _.find(list, { key })?.item)}
                stats={sumStats}
                allStats={allStats}
                level={levels}
                name={item.name}
                element={item.property === TalentProperty.TRUE ? Element.NONE : item.element}
                type={talent}
                setupNames={_.map([setupStore.main, ...setupStore.comparing], 'name')}
                debuffs={allDebuffs}
              />
            ),
          )}
          {!!_.size(_.filter(mainComputed?.[type], (item) => !!item.break)) &&
            _.map(atBattleStart(talent, mainComputed).stats?.SUPER_BREAK_SCALING, (item) => (
              <CompareBonusSuperBreakSubRows
                key={item.name}
                scaling={_.map(
                  _.map(sumStats, (f) => atBattleStart(talent, f).stats?.SUPER_BREAK_SCALING),
                  (s) => _.find(s, (a) => a.name === item.name),
                )}
                stats={sumStats}
                level={levels}
                name={item.name}
                element={item.property === TalentProperty.TRUE ? Element.NONE : item.element}
                type={talent}
                setupNames={_.map([setupStore.main, ...setupStore.comparing], 'name')}
                debuffs={allDebuffs}
              />
            ))}
        </div>
      )}
    </div>
  )

  return (
    <div className="grid grid-cols-3 gap-4 px-5">
      {_.some(sumStats) && (
        <div className="flex flex-col col-span-2 mb-5 text-sm text-white h-fit">
          <div className="flex justify-end mb-3">
            <div className="flex items-center gap-2">
              <PrimaryButton onClick={onOpenEnemyModal} title="Enemy Setting" style="whitespace-nowrap" />
              <PrimaryButton onClick={onOpenDebuffModal} title="Debuffs" style="whitespace-nowrap" />
            </div>
          </div>
          <div className="px-2 py-1 text-lg font-bold text-center rounded-t-lg bg-primary-light">
            <p>Damage Comparison</p>
            {/* <p className='text-xs font-normal text-gray'>Hover Numbers for More Details</p> */}
          </div>
          <div className="flex justify-end w-full bg-primary-dark">
            <div className={classNames(COMPARE_GRID, 'w-4/5 py-0.5 text-sm font-bold text-center bg-primary-dark')}>
              <p className="text-left">Component</p>
              <p>Property</p>
              <p>Type</p>
              <p className="text-right">Main</p>
              <p className="text-right">Sub 1</p>
              <p className="text-right">Sub 2</p>
              <p className="text-right">Sub 3</p>
              <div />
            </div>
          </div>
          <div className="rounded-b-lg bg-primary-darker">
            <ScalingWrapper
              talent={
                mainComputed?.BA_ALT
                  ? main?.talents?.[`normal_alt${mainComputed?.BA_ALT}`] || main?.talents?.normal_alt
                  : main?.talents?.normal
              }
              icon={`SkillIcon_${charData.id}_Normal${
                mainComputed?.BA_ALT
                  ? setupStore.forms[0][selected]?.dhil_sp
                    ? `0${setupStore.forms[0][selected]?.dhil_sp + 1}`
                    : '02'
                  : ''
              }.png`}
              element={charData.element}
              level={char.talents?.basic}
              upgraded={main?.upgrade?.basic}
            >
              <div className="flex flex-col justify-between h-full gap-4">
                {renderRow(StatsObjectKeys.BASIC_SCALING, TalentType.BA)}
                <CompareTotalRows type={TalentType.BA} />
              </div>
            </ScalingWrapper>
            <div className="w-full my-2 border-t-2 border-primary-border" />
            <ScalingWrapper
              talent={mainComputed?.SKILL_ALT ? main?.talents?.skill_alt : main?.talents?.skill}
              icon={`SkillIcon_${charData.id}_BP${mainComputed?.SKILL_ALT ? '02' : ''}.png`}
              element={charData.element}
              level={char.talents?.skill}
              upgraded={main?.upgrade?.skill}
            >
              <div className="flex flex-col justify-between h-full gap-4">
                {renderRow(StatsObjectKeys.SKILL_SCALING, TalentType.SKILL)}
                <CompareTotalRows type={TalentType.SKILL} />
              </div>
            </ScalingWrapper>
            {!!_.size(mainComputed?.MEMO_SKILL_SCALING) && (
              <>
                <div className="w-full my-2 border-t-2 border-primary-border" />
                <ScalingWrapper
                  talent={mainComputed?.MEMO_SKILL_ALT ? main?.talents?.summon_skill_alt : main?.talents?.summon_skill}
                  icon={`SkillIcon_1${charData.id}_Servant${mainComputed?.MEMO_SKILL_ALT ? '02' : '01'}.png`}
                  element={charData.element}
                  level={mainComputed.PATH === PathType.REMEMBRANCE ? char.talents?.memo_skill : char.talents?.skill}
                  upgraded={
                    (main?.upgrade as any)?.[
                      mainComputed.PATH === PathType.ELATION
                        ? 'elation'
                        : mainComputed.PATH === PathType.REMEMBRANCE
                          ? 'memo_skill'
                          : 'skill'
                    ]
                  }
                >
                  <div className="flex flex-col justify-between h-full gap-4">
                    {renderRow(StatsObjectKeys.MEMO_SKILL_SCALING, TalentType.SERVANT)}
                    <CompareTotalRows type={TalentType.SERVANT} />
                  </div>
                </ScalingWrapper>
              </>
            )}
            <div className="w-full my-2 border-t-2 border-primary-border" />
            <ScalingWrapper
              talent={mainComputed?.ULT_ALT ? main?.talents?.ult_alt : main?.talents?.ult}
              icon={`SkillIcon_${charData.id}_Ultra${mainComputed?.ULT_ALT ? '02' : ''}.png`}
              element={charData.element}
              level={char.talents?.ult}
              upgraded={main?.upgrade?.ult}
            >
              <div className="flex flex-col justify-between h-full gap-4">
                {renderRow(StatsObjectKeys.ULT_SCALING, TalentType.ULT)}
                <CompareTotalRows type={TalentType.ULT} />
              </div>
            </ScalingWrapper>
            <div className="w-full my-2 border-t-2 border-primary-border" />
            <ScalingWrapper
              talent={main?.talents?.talent}
              icon={`SkillIcon_${charData.id}_Passive.png`}
              element={charData.element}
              level={char.talents?.talent}
              upgraded={main?.upgrade?.talent}
            >
              <div className="flex flex-col justify-between h-full gap-4">
                {renderRow(StatsObjectKeys.TALENT_SCALING, TalentType.TALENT)}
                <CompareTotalRows type={TalentType.TALENT} />
              </div>
            </ScalingWrapper>
            {!!_.size(mainComputed?.ASSIST_SCALING) && (
              <>
                <div className="w-full my-2 border-t-2 border-primary-border" />
                <ScalingWrapper
                  talent={main?.talents?.summon_skill}
                  icon={`SkillIcon_${charData.id}_AssisSkill01.png`}
                  element={charData.element}
                  level={char.talents?.talent}
                  upgraded={main?.upgrade?.talent}
                >
                  <div className="flex flex-col justify-between h-full gap-4">
                    {renderRow(StatsObjectKeys.ASSIST_SCALING, TalentType.ASSIST)}
                    <CompareTotalRows type={TalentType.ASSIST} />
                  </div>
                </ScalingWrapper>
              </>
            )}
            {!!_.size(mainComputed?.MEMO_TALENT_SCALING) && (
              <>
                <div className="w-full my-2 border-t-2 border-primary-border" />
                <ScalingWrapper
                  talent={main?.talents?.summon_talent}
                  icon={`SkillIcon_1${charData.id}_ServantPassive.png`}
                  element={charData.element}
                  level={mainComputed.PATH === PathType.REMEMBRANCE ? char.talents?.memo_talent : char.talents?.talent}
                  upgraded={
                    (main?.upgrade as any)?.[mainComputed.PATH === PathType.REMEMBRANCE ? 'memo_talent' : 'talent']
                  }
                >
                  <div className="flex flex-col justify-between h-full gap-4">
                    {renderRow(StatsObjectKeys.MEMO_TALENT_SCALING, TalentType.SERVANT_T)}
                    <CompareTotalRows type={TalentType.SERVANT_T} />
                  </div>
                </ScalingWrapper>
              </>
            )}
            <div className="w-full my-2 border-t-2 border-primary-border" />
            <ScalingWrapper
              talent={main?.talents?.technique}
              icon={`SkillIcon_${charData.id}_Maze.png`}
              element={charData.element}
              level={1}
              upgraded={0}
            >
              <div className="flex flex-col justify-between h-full gap-4 pb-2">
                {renderRow(StatsObjectKeys.TECHNIQUE_SCALING, TalentType.TECH)}
                <CompareTotalRows type={TalentType.TECH} />
              </div>
            </ScalingWrapper>
          </div>
          <AdditionalCompareBlock stats={sumStats} />
        </div>
      )}
      {_.some(contents) && _.some(sumStats) && (
        <div className="flex flex-col items-center w-full gap-3 pinnedColumn">
          <div className="flex items-center gap-3 mb-2">
            <div className="space-y-1">
              <p className="w-[136px] text-xs font-bold text-center text-white truncate">
                {setupIndex ? setupStore.comparing[setupIndex - 1]?.name : setupStore.main?.name}
              </p>
              <div className="grid grid-cols-4 gap-2 text-xs text-white">
                {_.map(Array(4), (_item, index) => (
                  <div
                    key={index}
                    className={classNames(
                      'flex items-center justify-center rounded-sm w-7 h-7 duration-200',
                      team[index]
                        ? 'bg-primary-dark cursor-pointer'
                        : 'bg-primary-darker text-primary-lighter cursor-not-allowed',
                      { 'ring-2 ring-primary-border': index === setupIndex },
                    )}
                    onClick={() => team[index] && setupStore.setValue('selected', [index, charIndex])}
                  >
                    {index === 0 ? <i className="text-desc fa-solid fa-star" /> : index}
                  </div>
                ))}
              </div>
            </div>
            <div className="flex gap-3">
              {_.map(team[setupIndex], (item, index) => (
                <CharacterSelect
                  key={`char_select_${index}`}
                  onClick={() => {
                    if (!team[setupIndex][index]) setupStore.setValue('tab', 'trace')
                    if (
                      findCharacter(team[setupIndex][index]?.cId).path !== PathType.REMEMBRANCE &&
                      setupStore.tab === 'summon'
                    ) {
                      setupStore.setValue('tab', 'trace')
                    }
                    setupStore.setValue('selected', [setupIndex, index])
                  }}
                  isSelected={index === charIndex}
                  id={team[setupIndex][index]?.cId}
                />
              ))}
            </div>
          </div>
          <div className="flex gap-1">
            <div
              className={classNames('rounded-lg px-2 py-1 text-white cursor-pointer duration-200', {
                'bg-primary': tab === 'trace',
              })}
              onClick={() => setupStore.setValue('tab', 'trace')}
            >
              Character
            </div>
            {focusedChar && (
              <>
                <div
                  className={classNames('rounded-lg px-2 py-1 text-white cursor-pointer duration-200', {
                    'bg-primary': tab === 'mod',
                  })}
                  onClick={() => setupStore.setValue('tab', 'mod')}
                >
                  Modifiers
                </div>
                <div
                  className={classNames('rounded-lg px-2 py-1 text-white cursor-pointer duration-200', {
                    'bg-primary': tab === 'stats',
                  })}
                  onClick={() => setupStore.setValue('tab', 'stats')}
                >
                  Stats
                </div>
                {focusedCharData?.path === PathType.REMEMBRANCE && (
                  <div
                    className={classNames('rounded-lg px-2 py-1 text-white cursor-pointer duration-200', {
                      'bg-primary': tab === 'summon',
                    })}
                    onClick={() => setupStore.setValue('tab', 'summon')}
                  >
                    Memosprite
                  </div>
                )}
                <div
                  className={classNames('rounded-lg px-2 py-1 text-white cursor-pointer duration-200', {
                    'bg-primary': tab === 'load',
                  })}
                  onClick={() => setupStore.setValue('tab', 'load')}
                >
                  Loadout
                </div>
              </>
            )}
          </div>
          <div className="flex flex-col items-center w-full gap-3 pinnedBody">
            {tab === 'mod' && focusedChar && (
              <CompareConditionalBlock
                stats={allStats[setupIndex]}
                content={contents[setupIndex]}
                team={team[setupIndex]}
              />
            )}
            {tab === 'stats' && focusedChar && (
              <>
                <div className="flex items-center justify-between w-full text-white">
                  <p className="px-4 text-lg font-bold">
                    <span className="text-desc">✦</span> Final Stats <span className="text-desc">✦</span>
                  </p>
                  <PrimaryButton title="Stats Breakdown" onClick={onOpenStatsModal} />
                </div>
                <StatBlock expands stat={allStats[setupIndex][charIndex]} />
              </>
            )}
            {tab === 'summon' && (
              <CompareSummonConditionalBlock
                stats={allStats[setupIndex]}
                content={contents[setupIndex]}
                team={team[setupIndex]}
              />
            )}
            {tab === 'load' && focusedChar && (
              <>
                <LCBlock
                  {...focusedChar.equipments.weapon}
                  index={charIndex}
                  teamOverride={team[setupIndex]}
                  setWeapon={(i, w) => {
                    focusedChar.equipments.weapon = { ...focusedChar.equipments.weapon, ...w }
                    setupStore.setComparing(focusedChar)
                  }}
                />
                <div className="w-full space-y-1 text-white">
                  <p className="font-bold text-center">Relics</p>
                  <div className="grid grid-cols-2 gap-2.5">
                    {_.map(focusedChar.equipments.artifacts, (a, index) => (
                      <MiniRelicBlock
                        key={index}
                        type={index + 1}
                        aId={a}
                        index={selected}
                        setRelic={(i, t, a) => {
                          focusedChar.equipments.artifacts.splice(t - 1, 1, a)
                          setupStore.setComparing(focusedChar)
                        }}
                        charData={focusedCharData}
                      />
                    ))}
                  </div>
                </div>
              </>
            )}
            {tab === 'trace' && <CompareTraceBlock team={team} char={focusedChar} />}
          </div>
        </div>
      )}
    </div>
  )
})
