import heroSky from './images/lunar_hero_sky_1798222729900.jpg'
import magicRoom from './images/lunar_magic_room_1798222730461.jpg'
import sceneStudy from './images/lunar_scene_study_1798222733094.jpg'
import sceneLibrary from './images/lunar_scene_library_1798222732364.jpg'
import sceneVanity from './images/lunar_scene_vanity_1798222732594.jpg'
import sceneBed from './images/lunar_scene_bed_1798222731194.jpg'

export const ART = {
  heroSky,
  magicRoom,
  sceneStudy,
  sceneLibrary,
  sceneVanity,
  sceneBed,
}

export const ZONE_ART: Record<string, { src: string; zoom?: number; pos?: string }> = {
  study: { src: sceneStudy, zoom: 1.02, pos: 'center' },
  shelf: { src: sceneLibrary, zoom: 1.44, pos: 'center' },
  bed: { src: sceneBed, zoom: 1.02, pos: 'center' },
  vanity: { src: sceneVanity, zoom: 1.02, pos: 'center' },
  desk: { src: sceneStudy, zoom: 1.15, pos: 'bottom right' },
  moon: { src: heroSky, zoom: 1.45, pos: '24% 38%' },
}
