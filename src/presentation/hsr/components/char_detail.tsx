import {
  findBaseLevel,
  findMaxLevel,
  formatIdIcon,
  formatMinorTrace,
  formatScaleString,
  getBaseStat,
} from '@src/core/utils/data_format'
import { findCharacter } from '@src/core/utils/finder'
import { splitParts } from '@src/core/utils/split_parts'
import { useStore } from '@src/data/providers/app_store_provider'
import { observer } from 'mobx-react-lite'
import { getElementImage, getPathImage } from '../../../core/utils/fetcher'
import { useCallback, useEffect, useState } from 'react'
import classNames from 'classnames'
import { RarityGauge } from '@src/presentation/components/rarity_gauge'
import _ from 'lodash'
import ConditionalsObject from '@src/data/lib/stats/conditionals/conditionals'
import { TalentIcon } from './tables/scaling_wrapper'
import { Element, NANOKA, PathType, StatIcons, Stats, TalentType, YATTA } from '@src/domain/constant'
import { MaxedCharacterStore } from '@src/data/stores/character_store'
import { useParams } from '@src/core/hooks/useParams'
import { PrimaryButton } from '@src/presentation/components/primary.button'
import { toPercentage } from '@src/core/utils/data_format'
import { CharDetailModal } from '@src/presentation/hsr/components/modals/char_detail_modal'
import OldConditionalsObject, {
  buffedList,
  exList,
  usesBaseKit,
} from '@src/data/lib/stats/conditionals/conditionals_base'
import { Tooltip } from '@src/presentation/components/tooltip'
import { ToggleSwitch } from '@src/presentation/components/inputs/toggle'

const DefaultLevels = MaxedCharacterStore.talents

const Sections = [
  { id: 'char_abilities', title: 'Abilities' },
  { id: 'char_bonus', title: 'Bonus Abilities' },
  { id: 'char_eidolons', title: 'Eidolons' },
]

// the colours of each character's [Exclusive] label in game
const ExclusiveGradient = {
  '1407': 'from-[#5071d8] via-[#8d7cea] to-[#b785ce]', // Castorice
  '1415': 'from-[#b063ba] via-[#8c59c0] to-[#694fc6]', // Cyrene
  '1506': 'from-[#7779ed] via-[#56a3e7] to-[#36c8df]', // Silver Wolf LV.999
  '1510': 'from-[#faae61] via-[#ef8b62] to-[#e46a62]', // Himeko • Nova
}

// Aha's is a diamond check instead: one diamond per tile, and the background shows through as the other colour
const AhaCheck = {
  backgroundColor: '#692c3c',
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='14' height='20'%3E%3Cpath d='M7 0L14 10L7 20L0 10z' fill='%23843142'/%3E%3C/svg%3E")`,
  backgroundPosition: '-3.5px 5px',
}

// the level an ability goes by, which is also the heading it is listed under
const getBaseType = (trace: string) =>
  trace === 'Assist Skill'
    ? 'Talent'
    : trace
        .replace(/Enhanced|Alternate|Exclusive|- Joint|- Finality|\[\d\]$/g, '')
        .replace('Memo.', 'Memosprite')
        .trim()

export const CharDetail = observer(() => {
  const { params, setParams } = useParams({
    asc: 7,
    [TalentType.BA]: 6,
    [TalentType.SKILL]: 10,
    [TalentType.ULT]: 10,
    [TalentType.TALENT]: 10,
    'Memosprite Skill': 6,
    'Memosprite Talent': 6,
    [TalentType.ELATION]: 10,
    [TalentType.FINALITY]: 10,
  })

  const { charStore, settingStore, teamStore, modalStore } = useStore()
  const [buffToggled, setBuffToggled] = useState(false)
  const selected = charStore.selected
  const data = findCharacter(selected)
  const charUpgrade = _.find(charStore.characters, ['cId', selected])
  const buffed = _.includes(buffedList, selected) && !(settingStore.settings.liveOnly && data.novaBeta)
  const ex = _.includes(exList, selected) && !(settingStore.settings.liveOnly && data.exBeta)
  const baseKit = usesBaseKit(selected, buffToggled, settingStore.settings.liveOnly)
  const cond = _.find(baseKit ? OldConditionalsObject : ConditionalsObject, ['id', charStore.selected])?.conditionals(
    charUpgrade?.cons || 0,
    charUpgrade?.major_traces || { a2: false, a4: false, a6: false },
    charUpgrade?.talents || {
      basic: params[TalentType.BA] || 1,
      skill: params[TalentType.SKILL] || 1,
      ult: params[TalentType.ULT] || 1,
      talent: params[TalentType.TALENT] || 1,
      memo_skill: params['Memosprite Skill'] || 1,
      memo_talent: params['Memosprite Talent'] || 1,
      elation: params[TalentType.ELATION] || 1,
      finality: params[TalentType.FINALITY] || 1,
    },
    [
      {
        cId: '1511',
        ascension: 0,
        cons: 0,
        equipments: null,
        level: 0,
        major_traces: null,
        minor_traces: null,
        talents: null,
      },
    ],
    ex,
  )
  const talent = cond.talents

  // ability descriptions start at the account's levels with Eidolon bonuses, and at max for a character not owned
  useEffect(() => {
    const level = (key: keyof typeof DefaultLevels) =>
      charUpgrade?.talents?.[key] ? charUpgrade.talents[key] + ((cond.upgrade as any)?.[key] || 0) : DefaultLevels[key]
    setParams({
      [TalentType.BA]: level('basic'),
      [TalentType.SKILL]: level('skill'),
      [TalentType.ULT]: level('ult'),
      [TalentType.TALENT]: level('talent'),
      'Memosprite Skill': level('memo_skill'),
      'Memosprite Talent': level('memo_talent'),
      [TalentType.ELATION]: level('elation'),
      [TalentType.FINALITY]: level('finality'),
    })
  }, [charStore.selected, charUpgrade])

  const eidolon = [talent.c1, talent.c2, talent.c3, talent.c4, talent.c5, talent.c6]
  if (!(settingStore.settings.liveOnly && data.exBeta) && talent.ex) eidolon.push(talent.ex)

  const [loading, setLoading] = useState(true)

  useEffect(() => {
    setLoading(true)
    setBuffToggled(true)
    const elms = document.getElementsByClassName('cons')
    _.forEach(elms, (elm: HTMLImageElement) => (elm.style.display = 'none'))
    document.getElementById('detail_container').scrollTo(0, 0)
  }, [charStore.selected])

  const onCalcSlider = useCallback(() => {
    const range = document.getElementsByClassName('slider')
    if (range) {
      _.forEach(range, (elm: HTMLInputElement) => {
        const bg = getComputedStyle(elm).getPropertyValue('--tw-gradient-to')
        const slider = getComputedStyle(elm).getPropertyValue('--tw-gradient-from')
        const min = Number(elm.min)
        const max = Number(elm.max) - min
        const value = ((Number(elm.value) - min) / max) * 100
        elm.setAttribute('style', `background:linear-gradient(to right,${slider},${slider} ${value}%,${bg} ${value}%)`)
      })
    }
  }, [])

  useEffect(() => {
    onCalcSlider()
  }, [params, talent])

  const skillIcon = {
    [TalentType.BA]: 'Normal',
    'Enhanced Basic ATK': 'Normal02',
    'Enhanced Basic ATK [1]': 'Normal02',
    'Enhanced Basic ATK [2]': 'Normal03',
    'Enhanced Basic ATK [3]': 'Normal04',
    [TalentType.SKILL]: 'BP',
    'Enhanced Skill': 'BP02',
    'Enhanced Skill [1]': 'BP02',
    'Enhanced Skill [2]': 'BP02',
    [TalentType.ULT]: 'Ultra',
    'Enhanced Ultimate': 'Ultra02',
    [TalentType.TALENT]: 'Passive',
    [TalentType.TECH]: 'Maze',
    'Ascension 2 Passive': 'SkillTree1',
    'Ascension 4 Passive': 'SkillTree2',
    'Ascension 6 Passive': 'SkillTree3',
    'Memosprite Skill': 'Servant01',
    'Memosprite Skill [1]': 'Servant01',
    'Memosprite Skill [2]': 'Servant02',
    'Enhanced Memo. Skill': 'Servant02',
    'Memosprite Talent': 'ServantPassive',
    'Memosprite Talent [1]': 'ServantPassive',
    'Memosprite Talent [2]': 'ServantPassive',
    'Memosprite Talent [3]': 'ServantPassive',
    'Exclusive Talent': 'Passive',
    'Finality Skill [1]': 'Finality',
    'Finality Skill [2]': 'Finality',
  }

  const consImage = {
    B: 'Normal',
    S: 'BP',
    U: 'Ultra',
    T: 'Passive',
  }

  const id = formatIdIcon(selected, settingStore.settings?.travelerGender)
  const baseLevel = params.asc === 7 ? 80 : findBaseLevel(params.asc)
  const asc = _.min([params.asc, 6])

  const totalTrace = _.groupBy(
    formatMinorTrace(
      buffed && buffToggled ? data?.novaTrace || data?.trace : data?.trace,
      _.map(charUpgrade?.minor_traces, (v) => v.toggled),
      data?.overwrite,
    ),
    'stat',
  )

  const onOpenEditModal = useCallback(
    () => modalStore.openModal(<CharDetailModal char={charUpgrade} cId={selected} buffToggled={buffToggled} />),
    [charUpgrade, charStore.selected, buffToggled],
  )

  const nihilux = _.find(charStore.characters, (cc) => cc.cId === '1511')

  return (
    <div className="w-full h-full p-2 pr-5 text-white customScrollbar" id="detail_container">
      <div className="flex">
        <div className="relative w-2/3 aspect-square">
          <div
            className={classNames(
              'items-center justify-center w-full h-full aspect-square shrink-0',
              loading ? 'flex' : 'hidden',
            )}
          >
            <i className="text-6xl animate-spin fa-solid fa-circle-notch text-gray" />
          </div>
          <img
            src={`${NANOKA}/avatardrawcard/${id}.webp`}
            className={loading ? 'hidden' : 'block'}
            onLoad={() => setLoading(false)}
          />
          <div className="absolute left-0 flex flex-col space-y-1 bottom-10">
            <div className="flex gap-1 items-end">
              <img
                src={getElementImage(data.element)}
                className="w-10 h-10 p-1 bg-opacity-75 rounded-full shrink-0 bg-primary-bg"
              />
              <img
                src={getPathImage(data.path)}
                className="w-10 h-10 p-1 bg-opacity-75 rounded-full shrink-0 bg-primary-bg"
              />
              <div className="italic text-xs text-gray bg-opacity-75 rounded-lg bg-primary-bg px-2 py-1">
                <b className="mr-1">ID:</b>
                {data.id}
              </div>
            </div>
            <p className="px-3 py-2 text-3xl font-semibold break-words bg-opacity-75 rounded-lg bg-primary-bg w-fit">
              {data.name}
              {/* <br />
              <span className="block text-base font-normal -pt-3 text-gray">
                <ruby dangerouslySetInnerHTML={{ __html: data.jp }} />
              </span> */}
            </p>
            <div className="ml-3 w-fit">
              <RarityGauge rarity={data.rarity} textSize="text-xl" />
            </div>
          </div>
        </div>
        <div className="w-1/3 px-3 space-y-3">
          <div className="flex items-center justify-between">
            <div>
              <p className="font-bold">Account Data</p>
              <p className="text-[10px] font-normal text-gray">Will be used as Default Data</p>
            </div>
            <PrimaryButton title={charUpgrade ? 'Edit' : 'Add'} onClick={onOpenEditModal} />
          </div>
          <div className="px-5 py-3 rounded-lg bg-primary-darker">
            {charUpgrade ? (
              <div className="text-xs">
                <div className="flex justify-around">
                  <p>
                    Level{' '}
                    <span className="text-desc">
                      {charUpgrade.level}/{findMaxLevel(charUpgrade.ascension)}
                    </span>
                  </p>
                  <p>
                    Eidolon <span className="text-desc">{charUpgrade.cons || 0}</span>
                  </p>
                </div>
                <p className="py-1.5 font-bold text-center">Abilities</p>
                <div className="grid grid-cols-5 gap-4">
                  <div className="col-span-3 space-y-1">
                    <div className="flex justify-between">
                      <p>Basic ATK</p>
                      <p className={cond.upgrade?.basic ? 'text-blue' : 'text-desc'}>
                        {charUpgrade.talents?.basic + cond.upgrade?.basic}
                      </p>
                    </div>
                    <div className="flex justify-between">
                      <p>Skill</p>
                      <p className={cond.upgrade?.skill ? 'text-blue' : 'text-desc'}>
                        {charUpgrade.talents?.skill + cond.upgrade?.skill}
                      </p>
                    </div>
                    <div className="flex justify-between">
                      <p>Ultimate</p>
                      <p className={cond.upgrade?.ult ? 'text-blue' : 'text-desc'}>
                        {charUpgrade.talents?.ult + cond.upgrade?.ult}
                      </p>
                    </div>
                    <div className="flex justify-between">
                      <p>Talent</p>
                      <p className={cond.upgrade?.talent ? 'text-blue' : 'text-desc'}>
                        {charUpgrade.talents?.talent + cond.upgrade?.talent}
                      </p>
                    </div>
                    {data?.path === PathType.REMEMBRANCE && (
                      <>
                        <div className="flex justify-between">
                          <p>Memo. Skill</p>
                          <p className={(cond.upgrade as any)?.memo_skill ? 'text-blue' : 'text-desc'}>
                            {charUpgrade.talents?.memo_skill + (cond.upgrade as any)?.memo_skill}
                          </p>
                        </div>
                        <div className="flex justify-between">
                          <p>Memo. Talent</p>
                          <p className={(cond.upgrade as any)?.memo_talent ? 'text-blue' : 'text-desc'}>
                            {charUpgrade.talents?.memo_talent + (cond.upgrade as any)?.memo_talent}
                          </p>
                        </div>
                      </>
                    )}
                    {data?.path === PathType.ELATION && (
                      <div className="flex justify-between">
                        <p>Elation Skill</p>
                        <p className={(cond.upgrade as any)?.elation ? 'text-blue' : 'text-desc'}>
                          {charUpgrade.talents?.elation + (cond.upgrade as any)?.elation}
                        </p>
                      </div>
                    )}
                    {data?.path === PathType.FINALITY && (
                      <div className="flex justify-between">
                        <p>Finality Skill</p>
                        <p className={(cond.upgrade as any)?.finality ? 'text-blue' : 'text-desc'}>
                          {charUpgrade.talents?.finality + (cond.upgrade as any)?.finality}
                        </p>
                      </div>
                    )}
                  </div>
                  <div className="col-span-2 space-y-1">
                    {_.map(charUpgrade.major_traces, (item, index) => (
                      <div className="flex items-center justify-around" key={index}>
                        <p>{index.toUpperCase()}</p>
                        <i
                          className={classNames(
                            'font-bold fa-solid',
                            item ? 'text-heal fa-check' : 'text-red fa-times',
                          )}
                        />
                      </div>
                    ))}
                  </div>
                </div>
                <p className="py-1.5 font-bold text-center">Minor Traces</p>
                <div className="space-y-1">
                  {_.map(totalTrace, (item, key) => {
                    const total = _.sumBy(
                      _.filter(item, (v) => v.toggled),
                      'value',
                    )
                    return (
                      <div className="grid grid-cols-5" key={key}>
                        <div className="flex items-center col-span-4 gap-1.5">
                          <img className="w-3" src={`${YATTA}/status/${StatIcons[key]}`} />
                          <p className="line-clamp-1">{key}</p>
                        </div>
                        <p className="text-end text-gray">{key === Stats.SPD ? total : toPercentage(total)}</p>
                      </div>
                    )
                  })}
                </div>
              </div>
            ) : (
              <p className="text-center text-gray">Not Owned</p>
            )}
          </div>
          <div>
            <p className="font-bold">Base Stats</p>
            <input
              type="range"
              className="w-full h-2 slider bg-gradient-to-r from-primary-lighter to-gray shrink-0"
              step={1}
              min="0"
              max="7"
              value={params.asc}
              onChange={(e) => {
                const value = Number(e.target.value)
                setParams({ asc: value })
              }}
            />
            <div className="flex justify-between pl-2 text-xs text-gray">
              {_.map(Array(7), (_item, index) => (
                <p key={index}>{findBaseLevel(index)}</p>
              ))}
              <p>80</p>
            </div>
          </div>
          <div className="grid grid-cols-2 gap-2 px-5 py-3 text-xs rounded-lg bg-primary-dark">
            <p>Base HP</p>
            <p className="text-center">{_.round(getBaseStat(data?.stat?.baseHp, baseLevel, asc)).toLocaleString()}</p>
            <p>Base ATK</p>
            <p className="text-center">{_.round(getBaseStat(data?.stat?.baseAtk, baseLevel, asc)).toLocaleString()}</p>
            <p>Base DEF</p>
            <p className="text-center">{_.round(getBaseStat(data?.stat?.baseDef, baseLevel, asc)).toLocaleString()}</p>
            <p>Base SPD</p>
            <p className="text-center">{data?.stat?.baseSpd}</p>
            <p>{data?.stat?.resource?.name || 'Max Energy'}</p>
            <p className="text-center">{data?.stat?.resource?.max.toLocaleString() ?? data?.stat?.energy}</p>
          </div>
          {buffed && (
            <div className="flex items-center justify-between px-3 py-2 text-white border-2 rounded-lg col-span-full bg-primary-dark border-primary-light">
              <div className="flex items-center gap-1.5">
                <i className="text-indigo-400 fa-solid fa-meteor" />
                <p className="text-sm font-bold">Novaflare</p>
              </div>
              <ToggleSwitch enabled={buffToggled} onClick={(v) => setBuffToggled(v)} />
            </div>
          )}
        </div>
      </div>
      <div className="sticky -top-2 z-20 flex justify-center gap-2 pt-5 pb-4 bg-primary-bg">
        {_.map(Sections, (section) => (
          <button
            type="button"
            className="px-3 py-1 text-sm rounded-md text-gray bg-primary-dark hover:bg-primary-light hover:text-white"
            onClick={() => document.getElementById(section.id).scrollIntoView({ behavior: 'smooth', block: 'start' })}
            key={section.id}
          >
            {section.title}
          </button>
        ))}
      </div>
      <p id="char_abilities" className="flex justify-center gap-2 mb-1 text-2xl font-bold scroll-mt-16">
        <span className="text-desc">✦</span> Abilities <span className="text-desc">✦</span>
      </p>
      <div className="grid gap-6 mt-5">
        {_.map(
          _.groupBy(
            _.flatMap(
              _.compact(
                _.values(
                  _.omit(talent, 'a2', 'a4', 'a6', 'c1', 'c2', 'c3', 'c4', 'c5', 'c6', 'ex', nihilux ? '' : 'innate'),
                ),
              ),
              splitParts,
            ),
            (item) => getBaseType(item.trace),
          ),
          (items, baseType) => {
            // passives such as the Technique have no level to show
            const level = params[baseType]
            const max = baseType === TalentType.BA || _.includes(baseType, 'Memo') ? 7 : 12
            const icons = _.map(
              items,
              (item) =>
                `SkillIcon_${_.includes(item.trace, 'Memo') ? '1' : ''}${selected}_${skillIcon[item.trace]}.png`,
            )
            // what TalentIcon will ask for, to show a picture only the first time it comes up under a heading
            const pictures = _.map(items, (item, i) => _.head((item.image || icons[i]).split('.')))
            return (
              <div className="space-y-4" key={baseType}>
                <div className="flex items-center justify-between pb-1 border-b border-primary-border">
                  <p className="font-bold text-white">{baseType}</p>
                  {level !== undefined && (
                    <div className="flex items-center justify-end w-1/3 gap-2 pr-4">
                      <p className="text-xs">
                        Level: <span className="text-desc">{level}</span>
                      </p>
                      <input
                        type="range"
                        className="slider h-[8px] bg-gradient-to-r from-primary-lighter to-gray shrink-0"
                        step={1}
                        min="1"
                        max={max}
                        value={level}
                        onChange={(e) => setParams({ [baseType]: Number(e.target.value) })}
                      />
                    </div>
                  )}
                </div>
                {_.map(items, (item, i) => {
                  // the number only tells same-named abilities apart, so it is not shown
                  const label = item.trace.replace(/ \[\d\]$/, '')
                  const innate = item.trace === 'Innate Trace'
                  const itemLevel = innate ? (nihilux?.cons >= 2 ? 2 : 1) : level
                  return (
                    <div className="flex gap-x-3" key={`${item.trace} ${item.title}`}>
                      {item.repeatIcon || _.indexOf(pictures, pictures[i]) === i ? (
                        <TalentIcon
                          element={innate ? Element.NONE : data.element}
                          talent={item}
                          icon={icons[i]}
                          size="w-10 h-10 mt-1"
                          hideTip
                        />
                      ) : (
                        <div className="w-10 shrink-0" />
                      )}
                      <div className="w-full">
                        {_.startsWith(item.trace, 'Exclusive') ? (
                          <p
                            className={classNames(
                              'px-2 text-sm font-normal text-white rounded-md bg-gradient-to-r w-fit',
                              ExclusiveGradient[selected] || 'from-unique-start to-unique-end',
                            )}
                            style={selected === '1511' ? AhaCheck : undefined}
                          >
                            {label}
                          </p>
                        ) : (
                          label !== baseType && <p className="text-sm font-normal text-primary-lighter">{label}</p>
                        )}
                        <p className="font-semibold">{item.title}</p>
                        <div className="flex items-center gap-1 text-xs">
                          {!!item.tag && <p className="text-desc opacity-80">[{item.tag}]</p>}
                          {!!item.energy && (
                            <p className="font-normal text-rose-300 opacity-80">[{item.energy} Energy]</p>
                          )}
                          {!!item.participantId && (
                            <p className="font-normal text-orange-300 opacity-80">
                              [Participant ID: {item.participantId}]
                            </p>
                          )}
                          {!!item.sp && (
                            <div className="flex items-center font-normal opacity-100 text-unique-end">
                              {Intl.NumberFormat('en-US', {
                                signDisplay: 'exceptZero',
                              }).format(item.sp)}
                              <span className="ml-0.5">SP</span>
                            </div>
                          )}
                        </div>
                        <p
                          className="pt-1.5 text-sm font-normal text-gray"
                          dangerouslySetInnerHTML={{ __html: formatScaleString(item, itemLevel) }}
                        />
                      </div>
                    </div>
                  )
                })}
              </div>
            )
          },
        )}
        <p id="char_bonus" className="flex justify-center gap-2 mb-1 text-2xl font-bold scroll-mt-16">
          <span className="text-desc">✦</span> Bonus Abilities <span className="text-desc">✦</span>
        </p>
        <div className="flex flex-col gap-5">
          {_.map([talent.a2, talent.a4, talent.a6], (item) => (
            <div className="flex gap-x-3" key={item.trace}>
              <TalentIcon
                element={data.element}
                talent={item}
                icon={`SkillIcon_${selected}_${skillIcon[item.trace]}.png`}
                size="w-10 h-10"
                hideTip
              />
              <div>
                <p className="text-sm font-normal text-primary-lighter">{item.trace}</p>
                <p className="font-semibold">{item.title}</p>
                <p
                  className="pt-1.5 text-sm font-normal text-gray"
                  dangerouslySetInnerHTML={{ __html: formatScaleString(item, 1) }}
                />
              </div>
            </div>
          ))}
        </div>
        <p id="char_eidolons" className="flex justify-center gap-2 mb-1 text-2xl font-bold scroll-mt-16">
          <span className="text-desc">✦</span> Eidolons <span className="text-desc">✦</span>
        </p>
        <div className="space-y-5">
          {/* a locked Eidolon fades its pictures, not its text; a character not owned shows them all plainly */}
          {_.map(eidolon, (item, i) => {
            const locked = !!charUpgrade && i < 6 && i >= (charUpgrade.cons || 0)
            const icon = (
              <TalentIcon
                element={data.element}
                talent={item}
                icon={
                  item?.image ||
                  `SkillIcon_${selected}_${i === 2 || i === 4 ? consImage[_.head(item?.content)] : `Rank${i + 1}`}.png`
                }
                size="w-10 h-10"
                hideTip
              />
            )
            return (
              // the Affinitive Eidolon is not a seventh one, so it is set apart
              <div
                className={classNames('flex gap-x-3', { 'pt-5 border-t border-primary-light': i >= 6 })}
                key={item.trace}
              >
                {i < 6 ? (
                  <div className={classNames('relative w-28 h-28 shrink-0', { 'opacity-40': locked })}>
                    <img
                      src={`${NANOKA}/rank/_dependencies/textures/${id}/${id}_Rank_${i + 1}.webp`}
                      className="object-contain w-full cons"
                      onLoad={(e) => (e.currentTarget.style.display = 'block')}
                    />
                    <div className="absolute bottom-0 right-0">{icon}</div>
                  </div>
                ) : (
                  <div className="shrink-0">{icon}</div>
                )}
                <div>
                  <p className="flex items-center gap-2 text-sm font-normal text-primary-lighter">
                    {item.trace}
                    {locked && (
                      <span className="px-1.5 text-xs rounded bg-primary text-gray">
                        <i className="mr-1 fa-solid fa-lock" />
                        Locked
                      </span>
                    )}
                  </p>
                  <p className="font-semibold">{item.title}</p>
                  <p
                    className="pt-1.5 text-sm font-normal text-gray"
                    dangerouslySetInnerHTML={{ __html: formatScaleString(item, 1) }}
                  />
                </div>
              </div>
            )
          })}
        </div>
      </div>
    </div>
  )
})
