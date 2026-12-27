import heroSky from './images/lunar_hero_sky_1798222729900.jpg'
import magicRoom from './images/lunar_magic_room_1798222730461.jpg'
import sceneStudy from './images/lunar_scene_study_1798222733094.jpg'
import sceneLibrary from './images/lunar_scene_library_1798222732364.jpg'
import sceneVanity from './images/lunar_scene_vanity_1798222732594.jpg'
import sceneBed from './images/lunar_scene_bed_1798222731194.jpg'

import bannerBloom from './images/banner_meadow_bloom_1798360776496.jpg'
import bannerKoi from './images/banner_koi_pond_1798360777460.jpg'
import bannerVillage from './images/banner_winter_village_1798360778100.jpg'
import bannerGalaxy from './images/banner_galaxy_moon_1798360777531.jpg'
import bannerCoral from './images/banner_coral_reef_1798360778214.jpg'
import orchardGrove from './images/orchard_sakura_grove_1798360778905.jpg'

export type BannerSceneId = 'bloom' | 'koi' | 'village' | 'galaxy' | 'coral'

export interface BannerSceneMeta {
  id: BannerSceneId
  fa: string
  en: string
  subtitle: string
  src: string
  pos: string
  scale: number
  accent: string
}

export const BANNER_SCENES: Record<BannerSceneId, BannerSceneMeta> = {
  bloom: {
    id: 'bloom',
    fa: 'باغچهٔ بهاری',
    en: 'Meadow',
    subtitle: 'شکوفهٔ بازشده',
    src: bannerBloom,
    pos: 'center 62%',
    scale: 1.08,
    accent: '#ff9ec4',
  },
  koi: {
    id: 'koi',
    fa: 'برکه نیلوفر و کوی',
    en: 'Koi Pond',
    subtitle: 'نیلوفر شکفته',
    src: bannerKoi,
    pos: 'center center',
    scale: 1.04,
    accent: '#7dd3fc',
  },
  village: {
    id: 'village',
    fa: 'دهکدهٔ زمستانی',
    en: 'Winter Village',
    subtitle: 'چراغ ریسه روشن',
    src: bannerVillage,
    pos: 'center 58%',
    scale: 1.08,
    accent: '#ffd978',
  },
  galaxy: {
    id: 'galaxy',
    fa: 'آسمان شب و ماه',
    en: 'Night Sky',
    subtitle: 'ستاره درخشان',
    src: bannerGalaxy,
    pos: 'center 82%',
    scale: 1.24,
    accent: '#d8b4fe',
  },
  coral: {
    id: 'coral',
    fa: 'صخره مرجانی',
    en: 'Coral Reef',
    subtitle: 'مروارید روشن',
    src: bannerCoral,
    pos: 'center 56%',
    scale: 1.04,
    accent: '#5eead4',
  },
}

export const BANNER_SCENE_LIST: BannerSceneMeta[] = [
  BANNER_SCENES.bloom,
  BANNER_SCENES.koi,
  BANNER_SCENES.village,
  BANNER_SCENES.galaxy,
  BANNER_SCENES.coral,
]

export const ART = {
  heroSky,
  magicRoom,
  sceneStudy,
  sceneLibrary,
  sceneVanity,
  sceneBed,
  orchardGrove,
}

export const ZONE_ART: Record<string, { src: string; zoom?: number; pos?: string }> = {
  study: { src: sceneStudy, zoom: 1.02, pos: 'center' },
  shelf: { src: sceneLibrary, zoom: 1.44, pos: 'center' },
  bed: { src: sceneBed, zoom: 1.02, pos: 'center' },
  vanity: { src: sceneVanity, zoom: 1.02, pos: 'center' },
  desk: { src: sceneStudy, zoom: 1.15, pos: 'bottom right' },
  moon: { src: heroSky, zoom: 1.45, pos: '24% 38%' },
}
