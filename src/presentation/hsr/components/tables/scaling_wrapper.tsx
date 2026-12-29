import { calcScaling } from '@src/core/utils/calculator'
import { formatScaleString } from '@src/core/utils/data_format'
import { splitParts } from '@src/core/utils/split_parts'
import { ITalentDisplay, TalentScalingStyle } from '@src/domain/conditional'
import { Element, NANOKA, YATTA } from '@src/domain/constant'
import { Tooltip } from '@src/presentation/components/tooltip'
import { FallbackImage } from '@src/presentation/components/fallback_image'
import classNames from 'classnames'
import _ from 'lodash'
import { observer } from 'mobx-react-lite'

interface ScalingWrapperProps {
  children: React.ReactNode | React.ReactNode[]
  icon: string
  talent: ITalentDisplay
  element: Element
  level?: number
  upgraded: number
}

interface TalentIconProps {
  icon: string
  element: Element
  talent?: ITalentDisplay
  size?: string
  tooltipSize?: string
  level?: number
  showLevel?: boolean
  showUpgrade?: boolean
  upgraded?: number
  active?: boolean
  type?: string
  energy?: number
  hideTip?: boolean
}

export const TalentIcon = observer(
  ({
    talent,
    icon,
    element,
    size,
    tooltipSize,
    level,
    showLevel,
    upgraded,
    showUpgrade,
    type,
    active = true,
    energy,
    hideTip,
  }: TalentIconProps) => {
    const iconColor = {
      [Element.FIRE]: 'bg-hsr-fire ring-hsr-fire',
      [Element.ICE]: 'bg-hsr-ice ring-hsr-ice',
      [Element.LIGHTNING]: 'bg-hsr-lightning ring-hsr-lightning',
      [Element.PHYSICAL]: 'bg-hsr-physical ring-hsr-physical',
      [Element.WIND]: 'bg-hsr-wind ring-hsr-wind',
      [Element.QUANTUM]: 'bg-hsr-quantum ring-hsr-quantum',
      [Element.IMAGINARY]: 'bg-hsr-imaginary ring-hsr-imaginary',
      [Element.NONE]: 'bg-rose-600 ring-rose-500',
    }

    const formattedString = formatScaleString(talent, level + (upgraded || 0))

    // Use Yatta, fallback to Nanoka. A name ending in "undefined" is an ability with no icon, so nothing is asked for
    const baseName = _.split(talent?.image || icon, '.')[0]
    const sources = _.endsWith(baseName, '_undefined')
      ? []
      : [`${YATTA}/skill/${baseName}.png`, `${NANOKA}/skillicons/${baseName}.webp`]

    if (!talent)
      return (
        <div
          className={classNames(
            'p-[5%] rounded-full bg-opacity-35 ring-2 ring-offset-2 ring-offset-primary-darker bg-primary-light ring-primary-lighter opacity-50',
            size || 'w-12 h-12',
          )}
        />
      )

    // an element, not a component declared in here: that would rebuild the image on every render
    const iconElement = (
      <div className="relative">
        <div
          className={classNames(
            'p-[5%] rounded-full bg-opacity-35 ring-2 ring-offset-2 duration-200 ring-offset-primary-darker flex justify-center items-center shrink-0',
            active ? iconColor[element] : 'bg-primary-light ring-primary-lighter opacity-50',
            size || 'w-12 h-12',
            { 'group-hover:ring-offset-4': !hideTip },
          )}
        >
          <FallbackImage sources={sources} className="text-2xl" />
        </div>
        {hideTip && showUpgrade && !!upgraded && (
          <div className="absolute flex items-center justify-center px-1.5 py-0.5 text-xs rounded-full -bottom-2 -right-2 bg-cyan-600 text-white">
            +{upgraded}
          </div>
        )}
      </div>
    )

    if (hideTip) return iconElement

    return (
      <Tooltip
        title={
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <p className="text-xs font-normal opacity-75 text-gray">{type}</p>
              <p>{talent?.title}</p>
            </div>
            <div className="flex flex-col items-end">
              {!!level && (
                <p className="text-xs font-normal text-gray">
                  Level:{' '}
                  <span className="text-desc">
                    {level} {!!upgraded && <span className="text-blue">(+{upgraded})</span>}
                  </span>
                </p>
              )}
              {!!energy && (
                <p className="text-xs font-normal text-gray">
                  Energy: <span className="text-desc"></span>
                </p>
              )}
              {!!talent.participantId && (
                <p className="text-xs font-normal text-gray">
                  Participant ID: <span className="text-desc">{talent.participantId}</span>
                </p>
              )}
            </div>
          </div>
        }
        body={<p dangerouslySetInnerHTML={{ __html: formattedString }} />}
        style={tooltipSize || 'w-[35vw]'}
      >
        <div className="relative group">
          {iconElement}
          {!!level && showLevel && (
            <div
              className={classNames(
                'absolute flex items-center justify-center px-1.5 py-0.5 text-xs rounded-full -bottom-1 -right-3 text-white',
                upgraded ? 'bg-cyan-600' : 'bg-primary-light',
              )}
            >
              {level + (upgraded || 0)}
            </div>
          )}
          {!showLevel && showUpgrade && !!upgraded && (
            <div className="absolute flex items-center justify-center px-1.5 py-0.5 text-xs rounded-full -bottom-2 -right-2 bg-cyan-600 text-white">
              +{upgraded}
            </div>
          )}
        </div>
      </Tooltip>
    )
  },
)

export const ScalingWrapper = observer(({ children, icon, talent, element, level, upgraded }: ScalingWrapperProps) => {
  // abilities written into one text: the one named like the whole (or the first) leads, the rest are listed underneath
  const split = talent ? splitParts(talent) : []
  const main = _.find(split, (item) => item.title === talent.title) || _.head(split)
  const others = _.without(split, main)

  return (
    <div className="flex w-full">
      <div className="flex flex-col items-center justify-center w-1/5 px-2 py-5 min-h-[132px]">
        <TalentIcon talent={main} icon={icon} element={element} level={level} upgraded={upgraded} type={main?.trace} />
        <p className="w-full mt-2 text-xs text-center text-primary-lighter">{main?.trace}</p>
        <p className="w-full font-bold text-center min-h-5">{main?.title}</p>
        {level && (
          <p className="text-xs text-gray">
            Level <span className={upgraded ? 'text-blue font-bold' : 'text-gray'}>{level + upgraded}</span>
          </p>
        )}
        {talent?.participantId && (
          <p className="text-xs font-normal text-gray opacity-80">
            &lt; Participant ID: <span className="text-desc">{talent.participantId}</span> &gt;
          </p>
        )}
        {_.map(others, (part) =>
          // its own picture if it has one, otherwise just the name, so the same picture isn't shown twice
          part.image !== main.image ? (
            <div className="flex flex-col items-center mt-3" key={part.title}>
              <TalentIcon
                talent={part}
                icon={icon}
                element={element}
                level={level}
                upgraded={upgraded}
                type={part.trace}
                size="w-9 h-9"
              />
              <p className="w-full mt-2 text-xs font-bold text-center">{part.title}</p>
            </div>
          ) : (
            <Tooltip
              key={part.title}
              title={part.title}
              body={<p dangerouslySetInnerHTML={{ __html: formatScaleString(part, level + (upgraded || 0)) }} />}
              style="w-[35vw]"
            >
              <p className="mt-2 text-xs font-bold text-center underline decoration-dotted underline-offset-4">
                {part.title}
              </p>
            </Tooltip>
          ),
        )}
      </div>
      <div className="w-4/5 space-y-0.5">{children}</div>
    </div>
  )
})
