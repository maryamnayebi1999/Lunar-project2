import { useEffect, useState } from 'react'

export type TrackId = 'moonlight' | 'academia' | 'focus' | 'lullaby'

export interface TrackMeta {
  id: TrackId
  title: string
  sub: string
  icon: string
  bpm: number
  scale: number[]
  chords: number[][]
  wave: OscillatorType
  tempoMs: number
}

export const TRACKS: TrackMeta[] = [
  {
    id: 'moonlight',
    title: 'مهتاب بنفش',
    sub: 'پد کیهانی و چنگ ملایم شبانه',
    icon: '🌙',
    bpm: 64,
    // D minor pentatonic / Dorian ethereal tones
    scale: [293.66, 349.23, 392.0, 440.0, 523.25, 587.33, 659.25],
    chords: [
      [146.83, 220.0, 261.63, 349.23],
      [130.81, 196.0, 246.94, 329.63],
      [116.54, 174.61, 220.0, 293.66],
      [130.81, 196.0, 261.63, 392.0],
    ],
    wave: 'sine',
    tempoMs: 920,
  },
  {
    id: 'academia',
    title: 'کتابخانهٔ نیمه‌شب',
    sub: 'پیانوی نمدی دارک آکادمیا',
    icon: '🕯️',
    bpm: 58,
    // A minor 9th / Warm Lo-Fi chords
    scale: [220.0, 261.63, 293.66, 329.63, 392.0, 440.0, 493.88, 523.25],
    chords: [
      [110.0, 164.81, 196.0, 246.94, 261.63],
      [146.83, 220.0, 261.63, 329.63],
      [130.81, 196.0, 246.94, 329.63],
      [123.47, 174.61, 220.0, 293.66],
    ],
    wave: 'triangle',
    tempoMs: 1050,
  },
  {
    id: 'focus',
    title: 'تمرکز ۴۳۲ هرتز',
    sub: 'موج آلفای عمیق برای مطالعهٔ پزشکی و کد',
    icon: '🔭',
    bpm: 52,
    scale: [216.0, 270.0, 324.0, 432.0, 486.0, 540.0],
    chords: [
      [108.0, 162.0, 216.0, 324.0],
      [121.5, 182.25, 243.0, 324.0],
      [135.0, 162.0, 216.0, 270.0],
      [108.0, 162.0, 243.0, 324.0],
    ],
    wave: 'sine',
    tempoMs: 1200,
  },
  {
    id: 'lullaby',
    title: 'ستاره‌باران آرام',
    sub: 'چلستای شبانه و ریلکسیشن قبل خواب',
    icon: '✨',
    bpm: 60,
    scale: [261.63, 329.63, 392.0, 493.88, 523.25, 659.25],
    chords: [
      [130.81, 196.0, 246.94, 329.63],
      [110.0, 164.81, 246.94, 329.63],
      [174.61, 220.0, 261.63, 329.63],
      [146.83, 196.0, 246.94, 293.66],
    ],
    wave: 'sine',
    tempoMs: 980,
  },
]

let ctx: AudioContext | null = null
let master: GainNode | null = null
let delayNode: DelayNode | null = null
let bufferSource: AudioBufferSourceNode | null = null
let stepTimer: number | null = null
let sleepTimer: number | null = null
let extAudio: HTMLAudioElement | null = null
const bufferCache: Record<string, AudioBuffer> = {}

export const musicState = {
  playing: false,
  mode: 'synth' as 'synth' | 'radio',
  trackId: 'moonlight' as TrackId,
  name: 'مهتاب بنفش',
  open: false,
  min: false,
  vol: 0.65,
  sleepAt: 0,
  error: '',
}

const subs = new Set<() => void>()
export function notifyMusic() {
  subs.forEach(f => f())
}

export function useMusic() {
  const [, bump] = useState(0)
  useEffect(() => {
    const f = () => bump(n => n + 1)
    subs.add(f)
    return () => {
      subs.delete(f)
    }
  }, [])
  return musicState
}

export function ensureAudio(): AudioContext | null {
  if (typeof window === 'undefined') return null
  const AC = window.AudioContext || (window as any).webkitAudioContext
  if (!AC) return null
  if (!ctx) {
    ctx = new AC()
    master = ctx.createGain()
    master.gain.value = musicState.vol

    // Atmospheric warm reverb/echo delay bus
    delayNode = ctx.createDelay(1.2)
    delayNode.delayTime.value = 0.42
    const fb = ctx.createGain()
    fb.gain.value = 0.38
    const filter = ctx.createBiquadFilter()
    filter.type = 'lowpass'
    filter.frequency.value = 2400
    delayNode.connect(filter)
    filter.connect(fb)
    fb.connect(delayNode)
    filter.connect(master)

    master.connect(ctx.destination)
  }
  return ctx
}

export async function resumeAudio(): Promise<AudioContext | null> {
  const c = ensureAudio()
  if (c && c.state === 'suspended') {
    try {
      await c.resume()
    } catch {}
  }
  return c
}

// Global user interaction unlock
if (typeof window !== 'undefined') {
  const unlock = () => {
    resumeAudio()
  }
  window.addEventListener('pointerdown', unlock, { passive: true })
  window.addEventListener('keydown', unlock, { passive: true })
}

/**
 * Procedurally generates a seamless 10-second stereo ambient bed buffer
 * containing rich multi-layered chords, gentle binaural panning, and warmth.
 */
function getTrackLoopBuffer(c: AudioContext, track: TrackMeta): AudioBuffer {
  if (bufferCache[track.id]) return bufferCache[track.id]
  const sampleRate = c.sampleRate || 44100
  const duration = 10.0 // 10 seconds seamless loop
  const numFrames = Math.floor(sampleRate * duration)
  const buffer = c.createBuffer(2, numFrames, sampleRate)
  const left = buffer.getChannelData(0)
  const right = buffer.getChannelData(1)

  const chords = track.chords
  const chordDur = duration / chords.length

  for (let i = 0; i < numFrames; i++) {
    const t = i / sampleRate
    const chordIdx = Math.floor(t / chordDur) % chords.length
    const currentChord = chords[chordIdx]
    const nextChord = chords[(chordIdx + 1) % chords.length]

    // Smooth crossfade during the final 35% of each chord segment
    const localT = (t % chordDur) / chordDur
    const blend = localT > 0.65 ? (localT - 0.65) / 0.35 : 0
    const fadeNext = Math.sin(blend * Math.PI * 0.5)
    const fadeCurr = Math.cos(blend * Math.PI * 0.5)

    let sumL = 0
    let sumR = 0

    const accumulateChord = (chord: number[], weight: number) => {
      if (weight <= 0.001) return
      for (let fIdx = 0; fIdx < chord.length; fIdx++) {
        const freq = chord[fIdx]
        const pan = fIdx % 2 === 0 ? 0.35 : -0.35
        const detuneL = 1.0 - 0.0014 * fIdx
        const detuneR = 1.0 + 0.0014 * fIdx

        const s1L = Math.sin(2 * Math.PI * (freq * detuneL) * t)
        const s1R = Math.sin(2 * Math.PI * (freq * detuneR) * t)
        const s2L = Math.sin(2 * Math.PI * (freq * 0.5) * t) * 0.38
        const s2R = Math.sin(2 * Math.PI * (freq * 0.5) * t) * 0.38

        const noteSampleL = (s1L + s2L) * 0.042 * weight
        const noteSampleR = (s1R + s2R) * 0.042 * weight

        sumL += noteSampleL * (1 - pan)
        sumR += noteSampleR * (1 + pan)
      }
    }

    accumulateChord(currentChord, fadeCurr)
    accumulateChord(nextChord, fadeNext)

    // Gentle global loop windowing for seamless boundary loop wrap
    const loopEnvelope = Math.sin((i / numFrames) * Math.PI)
    const env = 0.7 + 0.3 * loopEnvelope
    left[i] = sumL * env
    right[i] = sumR * env
  }

  bufferCache[track.id] = buffer
  return buffer
}

function playNote(freq: number, dur: number, gainPeak: number, wave: OscillatorType, attack = 0.05) {
  const c = ensureAudio()
  if (!c || !master) return
  const now = c.currentTime + 0.01
  const osc = c.createOscillator()
  const osc2 = c.createOscillator()
  const g = c.createGain()
  const lp = c.createBiquadFilter()

  osc.type = wave
  osc.frequency.setValueAtTime(freq, now)

  osc2.type = 'triangle'
  osc2.frequency.setValueAtTime(freq * 1.003, now)

  lp.type = 'lowpass'
  lp.frequency.setValueAtTime(2600, now)
  lp.frequency.exponentialRampToValueAtTime(700, now + dur)

  g.gain.setValueAtTime(0.0001, now)
  g.gain.linearRampToValueAtTime(gainPeak, now + attack)
  g.gain.exponentialRampToValueAtTime(0.0001, now + dur)

  osc.connect(lp)
  osc2.connect(lp)
  lp.connect(g)
  g.connect(master)
  if (delayNode) g.connect(delayNode)

  osc.start(now)
  osc2.start(now)
  osc.stop(now + dur + 0.08)
  osc2.stop(now + dur + 0.08)
}

function playPadChord(freqs: number[], dur: number) {
  freqs.forEach((f, idx) => {
    playNote(f, dur, idx === 0 ? 0.16 : 0.09, 'sine', 0.8)
  })
}

let stepCount = 0

function scheduleLoop(track: TrackMeta) {
  if (stepTimer) window.clearInterval(stepTimer)
  stepCount = 0

  const c = ensureAudio()
  if (c && master) {
    try {
      // Stop previous ambient loop buffer if playing
      if (bufferSource) {
        try {
          bufferSource.stop()
          bufferSource.disconnect()
        } catch {}
        bufferSource = null
      }
      // Start continuous ambient bed
      const buf = getTrackLoopBuffer(c, track)
      bufferSource = c.createBufferSource()
      bufferSource.buffer = buf
      bufferSource.loop = true

      const bedGain = c.createGain()
      bedGain.gain.setValueAtTime(0.85, c.currentTime)
      bufferSource.connect(bedGain)
      bedGain.connect(master)
      bufferSource.start(0)
    } catch {}
  }

  const tick = () => {
    if (!musicState.playing || musicState.mode !== 'synth') return
    const t = TRACKS.find(x => x.id === musicState.trackId) || track

    if (stepCount % 4 === 0) {
      const chordIdx = Math.floor(stepCount / 4) % t.chords.length
      playPadChord(t.chords[chordIdx], (t.tempoMs * 3.8) / 1000)
    }

    // Melodic harp & bell notes
    if (stepCount % 4 === 0 || Math.random() < 0.75) {
      const note = t.scale[(stepCount * 3 + Math.floor(Math.random() * 3)) % t.scale.length]
      playNote(note, 2.4, 0.22, t.wave, 0.04)
    }

    // High celestial bell shimmer
    if (stepCount % 4 === 2 && Math.random() < 0.6) {
      const shimmer = t.scale[Math.floor(Math.random() * t.scale.length)] * 2
      setTimeout(() => {
        if (musicState.playing && musicState.mode === 'synth') {
          playNote(shimmer, 1.8, 0.12, 'sine', 0.03)
        }
      }, t.tempoMs * 0.45)
    }
    stepCount++
  }

  tick()
  stepTimer = window.setInterval(tick, track.tempoMs)
}

export function stopRadio() {
  if (extAudio) {
    extAudio.pause()
    extAudio.src = ''
  }
}

export async function playSynth(trackId?: TrackId) {
  stopRadio()
  if (trackId) musicState.trackId = trackId
  const tr = TRACKS.find(t => t.id === musicState.trackId) || TRACKS[0]
  musicState.mode = 'synth'
  musicState.name = tr.title
  musicState.open = true
  musicState.error = ''
  musicState.playing = true

  await resumeAudio()
  scheduleLoop(tr)
  notifyMusic()
}

export function playRadio(name: string, url: string) {
  if (stepTimer) {
    window.clearInterval(stepTimer)
    stepTimer = null
  }
  if (bufferSource) {
    try {
      bufferSource.stop()
      bufferSource.disconnect()
    } catch {}
    bufferSource = null
  }
  if (typeof Audio === 'undefined') return
  extAudio = extAudio || new Audio()
  musicState.mode = 'radio'
  musicState.name = name
  musicState.open = true
  musicState.error = ''
  extAudio.src = url
  extAudio.volume = musicState.vol
  extAudio
    .play()
    .then(() => {
      musicState.playing = true
      notifyMusic()
    })
    .catch(() => {
      musicState.error = 'استریم آنلاین در دسترس نبود؛ قطعهٔ داخلی مهتاب پخش شد.'
      playSynth(musicState.trackId)
    })
  notifyMusic()
}

export function toggleMusic(trackId?: TrackId) {
  if (musicState.playing && (!trackId || trackId === musicState.trackId)) {
    pauseMusic()
  } else if (musicState.mode === 'radio' && extAudio?.src && !trackId) {
    extAudio
      .play()
      .then(() => {
        musicState.playing = true
        notifyMusic()
      })
      .catch(() => playSynth(musicState.trackId))
  } else {
    playSynth(trackId || musicState.trackId)
  }
}

export function pauseMusic() {
  musicState.playing = false
  if (stepTimer) {
    window.clearInterval(stepTimer)
    stepTimer = null
  }
  if (bufferSource) {
    try {
      bufferSource.stop()
      bufferSource.disconnect()
    } catch {}
    bufferSource = null
  }
  if (extAudio) extAudio.pause()
  notifyMusic()
}

export function toggleMinMusic() {
  musicState.min = !musicState.min
  notifyMusic()
}

export function closeMusic() {
  pauseMusic()
  musicState.open = false
  notifyMusic()
}

export function setMusicVolume(v: number) {
  musicState.vol = Math.max(0.02, Math.min(1, v))
  if (master && ctx) master.gain.setTargetAtTime(musicState.vol, ctx.currentTime, 0.05)
  if (extAudio) extAudio.volume = musicState.vol
  notifyMusic()
}

export function setSleepTimer(minutes: number) {
  if (sleepTimer) window.clearTimeout(sleepTimer)
  musicState.sleepAt = minutes ? Date.now() + minutes * 60000 : 0
  if (minutes > 0) {
    sleepTimer = window.setTimeout(() => {
      pauseMusic()
      musicState.sleepAt = 0
      notifyMusic()
    }, minutes * 60000)
  }
  notifyMusic()
}
