import { ElementIcons, NANOKA, PathMap, PathType, StatIcons, YATTA } from '@src/domain/constant'

export const getEmote = (emote: string) => `https://cdn.wanderer.moe/honkai-star-rail/emotes/${emote}.png`

export const getElementImage = (value: string) => `${NANOKA}/element/${ElementIcons[value]}`

export const getPathImage = (value: PathType) => `${NANOKA}/pathicon/${PathMap[value]}`

/** Yatta's stat icon, then Nanoka's copy, which is a .webp */
export const getStatIconSources = (stat: string) =>
  StatIcons[stat]
    ? [`${YATTA}/status/${StatIcons[stat]}`, `${NANOKA}/skillicons/${StatIcons[stat].replace('.png', '.webp')}`]
    : []
