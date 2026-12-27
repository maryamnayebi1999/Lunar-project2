import { useEffect, useMemo, useRef, useState } from 'react'
import { Flame, Coins, Play, Pause, Image as ImageIcon, Check, Sparkles } from 'lucide-react'
import { useLunar, gain } from './store'
import { fa, fmtJ, todayIso, parseIso } from './jalali'
import { sfx, burst, floatEmoji, emitToast } from './fx'
import { useMusic, toggleMusic, TRACKS } from './music'
import { BANNER_SCENES, BANNER_SCENE_LIST, BannerSceneId } from './assets/art'

export type LandscapeTheme = BannerSceneId

const BLOOM_COLORS = [
  { p: '#ff9ec4', p2: '#ff6ba3', c: '#ffe88a', g: 'rgba(255,158,196,.8)' },
  { p: '#c7a4ff', p2: '#9b72f5', c: '#fff0a8', g: 'rgba(199,164,255,.8)' },
  { p: '#ffb594', p2: '#f4845f', c: '#fff4c2', g: 'rgba(255,181,148,.8)' },
  { p: '#ffe184', p2: '#f6b93b', c: '#fff8db', g: 'rgba(255,225,132,.85)' },
  { p: '#92d8ff', p2: '#5bb4f0', c: '#fff3a1', g: 'rgba(146,216,255,.8)' },
]

const ORNAMENT_COLORS = [
  { a: '#ffe4a3', b: '#f59e0b', g: 'rgba(255,212,112,.85)', shape: 'round' as const },
  { a: '#ffd1e3', b: '#ec4899', g: 'rgba(255,155,198,.8)', shape: 'drop' as const },
  { a: '#c7f0ff', b: '#38bdf8', g: 'rgba(125,211,252,.8)', shape: 'round' as const },
  { a: '#e5d4ff', b: '#a855f7', g: 'rgba(192,132,252,.8)', shape: 'lantern' as const },
  { a: '#c9ffe5', b: '#34d399', g: 'rgba(110,231,183,.78)', shape: 'drop' as const },
  { a: '#ffd4c4', b: '#f97316', g: 'rgba(251,146,60,.8)', shape: 'round' as const },
]

const GALAXY_COLORS = [
  { a: '#fff4cc', b: '#fbbf24', g: 'rgba(255,224,122,.85)', shape: 'star' as const },
  { a: '#efe1ff', b: '#c084fc', g: 'rgba(192,132,252,.82)', shape: 'moon' as const },
  { a: '#d4f4ff', b: '#67e8f9', g: 'rgba(103,232,249,.8)', shape: 'planet' as const },
  { a: '#ffd9ec', b: '#f472b6', g: 'rgba(244,114,182,.8)', shape: 'drop' as const },
]

const LOTUS_POSITIONS = [
  { left: 12, top: 44 },
  { left: 24, top: 68 },
  { left: 36, top: 38 },
  { left: 48, top: 64 },
  { left: 60, top: 42 },
  { left: 72, top: 69 },
  { left: 82, top: 46 },
  { left: 90, top: 62 },
]

function shortTitle(t: string) {
  return (t || '').split('·')[0].trim()
}

interface Ripple {
  x: number
  y: number
  r: number
  maxR: number
  alpha: number
  ring2?: boolean
}

interface KoiAgent {
  phase: number
  speed: number
  scale: number
  ax: number
  ay: number
  fx: number
  fy: number
  bodyColor: string
  spotColor: string
  tailColor: string
}

interface SparkMote {
  x: number
  y: number
  vx: number
  vy: number
  life: number
  color: string
  r: number
}

function HeroCanvasLayer({
  theme,
  reducedMotion,
  rippleSignal,
}: {
  theme: LandscapeTheme
  reducedMotion: boolean
  rippleSignal: { xPct: number; yPct: number; nonce: number } | null
}) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const ripplesRef = useRef<Ripple[]>([])
  const sparksRef = useRef<SparkMote[]>([])

  useEffect(() => {
    if (!rippleSignal || !canvasRef.current) return
    const rect = canvasRef.current.getBoundingClientRect()
    const rx = (rippleSignal.xPct / 100) * rect.width
    const ry = (rippleSignal.yPct / 100) * rect.height
    ripplesRef.current.push(
      { x: rx, y: ry, r: 6, maxR: 112, alpha: 0.78 },
      { x: rx, y: ry, r: 2, maxR: 72, alpha: 0.56, ring2: true }
    )
    for (let i = 0; i < 8; i++) {
      const ang = (Math.PI * 2 * i) / 8 + Math.random() * 0.4
      const spd = 22 + Math.random() * 44
      sparksRef.current.push({
        x: rx,
        y: ry,
        vx: Math.cos(ang) * spd,
        vy: Math.sin(ang) * spd * 0.7 - 12,
        life: 1,
        color: theme === 'bloom' ? '#fbcfe8' : theme === 'coral' ? '#a5f3fc' : '#fef08a',
        r: 1.5 + Math.random() * 1.8,
      })
    }
  }, [rippleSignal, theme])

  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    let raf = 0
    let w = 1000
    let h = 320
    let dpr = Math.min(2, window.devicePixelRatio || 1)

    const resize = () => {
      const rect = canvas.getBoundingClientRect()
      if (!rect.width || !rect.height) return
      w = rect.width
      h = rect.height
      dpr = Math.min(2, window.devicePixelRatio || 1)
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = typeof ResizeObserver !== 'undefined' ? new ResizeObserver(resize) : null
    ro?.observe(canvas)

    const kois: KoiAgent[] = [
      { phase: 0.2, speed: 0.21, scale: 1.08, ax: 0.34, ay: 0.23, fx: 0.72, fy: 1.05, bodyColor: '#fff7ed', spotColor: '#ea580c', tailColor: '#fed7aa' },
      { phase: 2.1, speed: 0.17, scale: 0.9, ax: 0.37, ay: 0.21, fx: 0.62, fy: 0.92, bodyColor: '#fef08a', spotColor: '#f59e0b', tailColor: '#fef9c3' },
      { phase: 4.0, speed: 0.23, scale: 0.78, ax: 0.29, ay: 0.24, fx: 0.86, fy: 1.22, bodyColor: '#fff1f2', spotColor: '#e11d48', tailColor: '#fecdd3' },
      { phase: 1.4, speed: 0.15, scale: 0.96, ax: 0.39, ay: 0.19, fx: 0.56, fy: 0.84, bodyColor: '#f8fafc', spotColor: '#334155', tailColor: '#e2e8f0' },
      { phase: 5.2, speed: 0.19, scale: 0.7, ax: 0.26, ay: 0.22, fx: 0.94, fy: 1.08, bodyColor: '#ffedd5', spotColor: '#f97316', tailColor: '#fff7ed' },
    ]

    const particles = Array.from({ length: 48 }, (_, i) => ({
      x: ((i * 137) % 1000) / 1000,
      y: ((i * 293) % 1000) / 1000,
      size: 1.4 + (i % 5) * 0.95,
      speed: 0.08 + (i % 7) * 0.032,
      phase: i * 0.63,
      depth: (i % 3) + 1,
    }))

    const butterflies = [
      { cx: 0.24, cy: 0.42, rx: 0.12, ry: 0.14, speed: 0.48, phase: 0.4, c1: '#fbcfe8', c2: '#f472b6' },
      { cx: 0.68, cy: 0.36, rx: 0.15, ry: 0.12, speed: 0.39, phase: 2.3, c1: '#e9d5ff', c2: '#a855f7' },
      { cx: 0.48, cy: 0.52, rx: 0.11, ry: 0.11, speed: 0.54, phase: 4.1, c1: '#fde68a', c2: '#f59e0b' },
    ]

    const stars = Array.from({ length: 62 }, (_, i) => ({
      x: ((i * 197 + 23) % 1000) / 1000,
      y: ((i * 89 + 11) % 620) / 1000,
      r: i % 8 === 0 ? 2.1 : i % 3 === 0 ? 1.35 : 0.85,
      phase: i * 0.41,
      speed: 1.1 + (i % 5) * 0.45,
    }))

    let shootingTimer = 0
    let shootingActive: { x: number; y: number; life: number } | null = null
    let lastTs = performance.now()
    let timeSec = 0

    // Articulated multi-segment S-curve Koi fish with tail wake ripples
    const drawArticulatedKoi = (koi: KoiAgent, t: number) => {
      const cx = w * 0.5 + Math.sin(t * koi.speed * koi.fx + koi.phase) * w * koi.ax
      const cy = h * 0.58 + Math.cos(t * koi.speed * koi.fy + koi.phase * 1.3) * h * koi.ay
      const dx = Math.cos(t * koi.speed * koi.fx + koi.phase) * w * koi.ax * koi.speed * koi.fx
      const dy = -Math.sin(t * koi.speed * koi.fy + koi.phase * 1.3) * h * koi.ay * koi.speed * koi.fy
      const angle = Math.atan2(dy, dx)
      const swimFreq = t * 5.6 + koi.phase * 2.4

      ctx.save()
      ctx.translate(cx, cy)
      ctx.rotate(angle)
      ctx.scale(koi.scale, koi.scale)

      // Soft surface wake rings trailing tail
      ctx.save()
      ctx.strokeStyle = 'rgba(224, 242, 254, 0.16)'
      ctx.lineWidth = 1
      ctx.beginPath()
      ctx.arc(-22, Math.sin(swimFreq - 1.4) * 3, 7 + Math.sin(swimFreq) * 1.5, 0, Math.PI * 2)
      ctx.stroke()
      ctx.restore()

      // Underwater shadow
      ctx.save()
      ctx.translate(-3, 7.5)
      ctx.fillStyle = 'rgba(2, 10, 24, 0.34)'
      ctx.beginPath()
      ctx.ellipse(0, 0, 19, 6.2, 0, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      // Pectoral fins feathering softly
      const finWave = Math.sin(swimFreq) * 0.32
      ctx.fillStyle = koi.tailColor
      ctx.globalAlpha = 0.72
      ctx.beginPath()
      ctx.ellipse(3, -7.8, 6.5, 3.2, -0.58 + finWave, 0, Math.PI * 2)
      ctx.ellipse(3, 7.8, 6.5, 3.2, 0.58 - finWave, 0, Math.PI * 2)
      ctx.fill()

      // Articulated 5-segment spine points
      const spine = [
        { x: 11, y: Math.sin(swimFreq) * 0.8, rx: 6.5, ry: 5.5 },
        { x: 4, y: Math.sin(swimFreq - 0.65) * 1.7, rx: 7.4, ry: 6.1 },
        { x: -3.5, y: Math.sin(swimFreq - 1.3) * 2.8, rx: 6.4, ry: 5.0 },
        { x: -10.5, y: Math.sin(swimFreq - 2.0) * 4.2, rx: 4.8, ry: 3.4 },
      ]

      // Flowing caudal tail fin anchored to last spine node
      const last = spine[spine.length - 1]
      const tailBend = Math.sin(swimFreq - 2.6) * 0.42
      ctx.save()
      ctx.translate(last.x - 2, last.y)
      ctx.rotate(tailBend)
      ctx.beginPath()
      ctx.moveTo(0, 0)
      ctx.quadraticCurveTo(-9, -9.5, -15, -6.5)
      ctx.quadraticCurveTo(-9.5, 0, -15, 6.5)
      ctx.quadraticCurveTo(-9, 9.5, 0, 0)
      ctx.fillStyle = koi.tailColor
      ctx.globalAlpha = 0.88
      ctx.fill()
      ctx.restore()

      // Smooth overlapped S-curve vertebrae body
      ctx.globalAlpha = 0.96
      ctx.fillStyle = koi.bodyColor
      for (let i = spine.length - 1; i >= 0; i--) {
        const seg = spine[i]
        ctx.beginPath()
        ctx.ellipse(seg.x, seg.y, seg.rx, seg.ry, 0, 0, Math.PI * 2)
        ctx.fill()
      }

      // Dorsal crimson/gold Kohaku markings following spine bend
      ctx.fillStyle = koi.spotColor
      ctx.beginPath()
      ctx.ellipse(spine[1].x + 1, spine[1].y - 0.6, 5.2, 3.6, 0.18, 0, Math.PI * 2)
      ctx.fill()
      ctx.beginPath()
      ctx.ellipse(spine[2].x - 1, spine[2].y + 0.8, 3.8, 2.5, -0.2, 0, Math.PI * 2)
      ctx.fill()

      // Eyes & specular head glint
      ctx.fillStyle = '#0f172a'
      ctx.beginPath()
      ctx.arc(spine[0].x + 3.2, spine[0].y - 2.6, 1.0, 0, Math.PI * 2)
      ctx.arc(spine[0].x + 3.2, spine[0].y + 2.6, 1.0, 0, Math.PI * 2)
      ctx.fill()
      ctx.fillStyle = 'rgba(255,255,255,0.52)'
      ctx.beginPath()
      ctx.ellipse(spine[0].x, spine[0].y - 1.5, 5.5, 1.3, 0, 0, Math.PI * 2)
      ctx.fill()

      ctx.restore()
    }

    const drawButterfly = (bf: (typeof butterflies)[number], t: number) => {
      const bx = (bf.cx + Math.sin(t * bf.speed + bf.phase) * bf.rx) * w
      const by = (bf.cy + Math.cos(t * bf.speed * 1.45 + bf.phase) * bf.ry) * h
      const dx = Math.cos(t * bf.speed + bf.phase) * bf.rx * bf.speed * w
      const dy = -Math.sin(t * bf.speed * 1.45 + bf.phase) * bf.ry * bf.speed * 1.45 * h
      const ang = Math.atan2(dy, dx)
      const flap = 0.35 + Math.abs(Math.sin(t * 9.5 + bf.phase)) * 0.72

      ctx.save()
      ctx.translate(bx, by)
      ctx.rotate(ang + Math.PI * 0.5)

      // Upper wings
      ctx.fillStyle = bf.c1
      ctx.globalAlpha = 0.85
      ctx.beginPath()
      ctx.ellipse(-4.5 * flap, -2, 6 * flap, 4.5, -0.35, 0, Math.PI * 2)
      ctx.ellipse(4.5 * flap, -2, 6 * flap, 4.5, 0.35, 0, Math.PI * 2)
      ctx.fill()

      // Lower accent wings
      ctx.fillStyle = bf.c2
      ctx.globalAlpha = 0.78
      ctx.beginPath()
      ctx.ellipse(-3.2 * flap, 3, 4.2 * flap, 3.2, 0.3, 0, Math.PI * 2)
      ctx.ellipse(3.2 * flap, 3, 4.2 * flap, 3.2, -0.3, 0, Math.PI * 2)
      ctx.fill()

      // Body
      ctx.fillStyle = '#312e81'
      ctx.globalAlpha = 0.9
      ctx.fillRect(-0.8, -4.5, 1.6, 9)
      ctx.restore()
    }

    const render = (nowTs: number) => {
      const dt = Math.min(0.05, Math.max(0.008, (nowTs - lastTs) / 1000))
      lastTs = nowTs
      if (!reducedMotion && !document.hidden) timeSec += dt

      ctx.clearRect(0, 0, w, h)

      if (theme === 'koi') {
        // Volumetric water caustic wave ribbons + pond surface sparkles
        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        for (let wave = 0; wave < 3; wave++) {
          ctx.beginPath()
          const baseY = h * (0.38 + wave * 0.16)
          ctx.moveTo(0, baseY)
          for (let x = 0; x <= w; x += 36) {
            const y = baseY + Math.sin(x * 0.012 + timeSec * (0.85 + wave * 0.25) + wave) * 10
            ctx.lineTo(x, y)
          }
          ctx.strokeStyle = `rgba(125, 211, 252, ${0.09 - wave * 0.018})`
          ctx.lineWidth = 2.2
          ctx.stroke()
        }
        ctx.restore()

        kois.forEach(k => drawArticulatedKoi(k, timeSec))

        // Drifting golden pond fireflies
        particles.slice(0, 20).forEach(p => {
          const px = ((p.x + Math.sin(timeSec * 0.36 + p.phase) * 0.045) % 1) * w
          const py = ((p.y + Math.cos(timeSec * 0.42 + p.phase) * 0.05) % 1) * h
          const alpha = 0.22 + 0.62 * (0.5 + 0.5 * Math.sin(timeSec * 2.2 + p.phase))
          const fg = ctx.createRadialGradient(px, py, 0, px, py, p.size * 3.2)
          fg.addColorStop(0, `rgba(254, 240, 138, ${alpha})`)
          fg.addColorStop(1, 'rgba(254, 240, 138, 0)')
          ctx.fillStyle = fg
          ctx.beginPath()
          ctx.arc(px, py, p.size * 3.2, 0, Math.PI * 2)
          ctx.fill()
        })
      } else if (theme === 'bloom') {
        // Golden sunbeams + soft drifting mist veil
        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        for (let i = 0; i < 4; i++) {
          const bx = w * (0.4 + i * 0.1) + Math.sin(timeSec * 0.25 + i) * 12
          const g = ctx.createLinearGradient(bx, 0, bx - 105, h)
          g.addColorStop(0, `rgba(255, 244, 214, ${0.1 + 0.035 * Math.sin(timeSec + i)})`)
          g.addColorStop(1, 'rgba(255, 244, 214, 0)')
          ctx.fillStyle = g
          ctx.beginPath()
          ctx.moveTo(bx - 14, 0)
          ctx.lineTo(bx + 30, 0)
          ctx.lineTo(bx - 70, h)
          ctx.lineTo(bx - 145, h)
          ctx.closePath()
          ctx.fill()
        }
        ctx.restore()

        // Tumbling 3D-fluttering sakura petals
        particles.slice(0, 26).forEach((p, idx) => {
          const px = ((p.x + timeSec * p.speed * 0.13 + Math.sin(timeSec * 1.15 + p.phase) * 0.032) % 1) * w
          const py = ((p.y + timeSec * p.speed * 0.24) % 1) * h
          const pitch = Math.cos(timeSec * 2.2 + p.phase)
          ctx.save()
          ctx.translate(px, py)
          ctx.rotate(timeSec * 1.1 + p.phase)
          ctx.scale(1, 0.35 + Math.abs(pitch) * 0.65)
          ctx.fillStyle = idx % 2 === 0 ? 'rgba(255, 198, 224, 0.78)' : 'rgba(255, 244, 194, 0.68)'
          ctx.beginPath()
          ctx.ellipse(0, 0, p.size * 1.35, p.size * 0.7, 0, 0, Math.PI * 2)
          ctx.fill()
          ctx.restore()
        })

        // Animated Bezier Butterflies
        butterflies.forEach(bf => drawButterfly(bf, timeSec))
      } else if (theme === 'village') {
        // Twinkling alpine stars + soft crescent glow + chimney mist wisps + 3-depth parallax snowfall
        stars.slice(0, 28).forEach(st => {
          const alpha = 0.25 + 0.72 * (0.5 + 0.5 * Math.sin(timeSec * st.speed + st.phase))
          ctx.fillStyle = `rgba(255, 250, 224, ${alpha})`
          ctx.beginPath()
          ctx.arc(st.x * w, st.y * h * 0.68, st.r * 0.9, 0, Math.PI * 2)
          ctx.fill()
        })

        // Soft warm hearth amber glow orbs
        const glowX = w * 0.42
        const glowY = h * 0.72
        const hearthG = ctx.createRadialGradient(glowX, glowY, 4, glowX, glowY, 95)
        hearthG.addColorStop(0, `rgba(251, 191, 36, ${0.14 + 0.04 * Math.sin(timeSec * 2.1)})`)
        hearthG.addColorStop(1, 'rgba(251, 191, 36, 0)')
        ctx.fillStyle = hearthG
        ctx.beginPath()
        ctx.arc(glowX, glowY, 95, 0, Math.PI * 2)
        ctx.fill()

        // Parallax 3-depth snow
        particles.forEach(p => {
          const depthMul = p.depth === 1 ? 0.45 : p.depth === 2 ? 0.72 : 1.05
          const px = ((p.x + Math.sin(timeSec * 0.65 + p.phase) * 0.025 + timeSec * 0.012 * depthMul) % 1) * w
          const py = ((p.y + timeSec * p.speed * 0.5 * depthMul) % 1) * h
          const op = p.depth === 1 ? 0.28 : p.depth === 2 ? 0.52 : 0.8
          ctx.fillStyle = `rgba(241, 247, 255, ${op})`
          ctx.beginPath()
          ctx.arc(px, py, p.size * 0.45 * depthMul, 0, Math.PI * 2)
          ctx.fill()
        })
      } else if (theme === 'galaxy') {
        // Multi-ribbon flowing aurora borealis + subtle constellation mesh + meteors
        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        for (let b = 0; b < 2; b++) {
          const grad = ctx.createLinearGradient(0, h * (0.06 + b * 0.12), w, h * (0.52 + b * 0.08))
          grad.addColorStop(0, 'rgba(168, 85, 247, 0)')
          grad.addColorStop(0.32, `rgba(192, 132, 252, ${0.14 + 0.05 * Math.sin(timeSec * 0.85 + b)})`)
          grad.addColorStop(0.62, b === 0 ? `rgba(52, 211, 153, ${0.11 + 0.04 * Math.cos(timeSec * 0.7)})` : `rgba(244, 114, 182, 0.12)`)
          grad.addColorStop(1, 'rgba(56, 189, 248, 0)')
          ctx.fillStyle = grad
          ctx.beginPath()
          ctx.moveTo(0, h * (0.36 + b * 0.08))
          for (let x = 0; x <= w; x += 36) {
            const y = h * (0.2 + b * 0.09) + Math.sin(x * 0.0085 + timeSec * (0.65 - b * 0.18) + b * 2) * 20
            ctx.lineTo(x, y)
          }
          ctx.lineTo(w, h * 0.62)
          ctx.lineTo(0, h * 0.62)
          ctx.closePath()
          ctx.fill()
        }
        ctx.restore()

        // Luminous constellation links among brightest stars
        const bright = stars.slice(0, 12)
        ctx.strokeStyle = 'rgba(221, 214, 254, 0.16)'
        ctx.lineWidth = 0.8
        for (let i = 0; i < bright.length - 1; i++) {
          const ax = bright[i].x * w
          const ay = bright[i].y * h
          const bx = bright[i + 1].x * w
          const by = bright[i + 1].y * h
          if (Math.hypot(bx - ax, by - ay) < w * 0.24) {
            ctx.beginPath()
            ctx.moveTo(ax, ay)
            ctx.lineTo(bx, by)
            ctx.stroke()
          }
        }

        stars.forEach(st => {
          const alpha = 0.25 + 0.75 * (0.5 + 0.5 * Math.sin(timeSec * st.speed + st.phase))
          ctx.fillStyle = `rgba(245, 236, 255, ${alpha})`
          ctx.beginPath()
          ctx.arc(st.x * w, st.y * h, st.r, 0, Math.PI * 2)
          ctx.fill()
        })

        if (!reducedMotion) {
          shootingTimer += dt
          if (shootingTimer > 4.2 && !shootingActive) {
            shootingTimer = 0
            shootingActive = { x: w * (0.35 + Math.random() * 0.55), y: h * 0.08, life: 1 }
          }
          if (shootingActive) {
            ctx.save()
            const len = 82
            const tailG = ctx.createLinearGradient(
              shootingActive.x,
              shootingActive.y,
              shootingActive.x + len,
              shootingActive.y - len * 0.45
            )
            tailG.addColorStop(0, `rgba(255, 248, 224, ${shootingActive.life})`)
            tailG.addColorStop(1, 'rgba(255, 248, 224, 0)')
            ctx.strokeStyle = tailG
            ctx.lineWidth = 2.2
            ctx.beginPath()
            ctx.moveTo(shootingActive.x, shootingActive.y)
            ctx.lineTo(shootingActive.x + len, shootingActive.y - len * 0.45)
            ctx.stroke()
            ctx.fillStyle = `rgba(255,255,255,${shootingActive.life})`
            ctx.beginPath()
            ctx.arc(shootingActive.x, shootingActive.y, 2.5, 0, Math.PI * 2)
            ctx.fill()
            ctx.restore()
            shootingActive.x -= 430 * dt
            shootingActive.y += 195 * dt
            shootingActive.life -= dt * 1.25
            if (shootingActive.life <= 0) shootingActive = null
          }
        }
      } else if (theme === 'coral') {
        // Underwater sunbeams + swaying botanical sea kelp silhouettes + helical air bubbles
        ctx.save()
        ctx.globalCompositeOperation = 'screen'
        for (let i = 0; i < 4; i++) {
          const xTop = w * (0.22 + i * 0.17) + Math.sin(timeSec * 0.48 + i) * 20
          const beamG = ctx.createLinearGradient(xTop, 0, xTop - 42, h)
          beamG.addColorStop(0, 'rgba(165, 243, 252, 0.15)')
          beamG.addColorStop(1, 'rgba(165, 243, 252, 0)')
          ctx.fillStyle = beamG
          ctx.beginPath()
          ctx.moveTo(xTop - 18, 0)
          ctx.lineTo(xTop + 26, 0)
          ctx.lineTo(xTop + 72, h)
          ctx.lineTo(xTop - 72, h)
          ctx.closePath()
          ctx.fill()
        }
        ctx.restore()

        // Swaying edge kelp fronds
        ctx.save()
        ctx.fillStyle = 'rgba(13, 148, 136, 0.28)'
        for (let k = 0; k < 4; k++) {
          const kx = k < 2 ? 22 + k * 24 : w - 22 - (k - 2) * 24
          const sway = Math.sin(timeSec * 1.4 + k * 1.2) * 14
          ctx.beginPath()
          ctx.moveTo(kx - 7, h)
          ctx.quadraticCurveTo(kx + sway, h * 0.68, kx + sway * 1.3, h * 0.42)
          ctx.quadraticCurveTo(kx + 8 + sway, h * 0.72, kx + 7, h)
          ctx.fill()
        }
        ctx.restore()

        particles.slice(0, 28).forEach(p => {
          const px = ((p.x + Math.sin(timeSec * 1.5 + p.phase) * 0.018) % 1) * w
          const py = ((1 - ((p.y + timeSec * p.speed * 0.62) % 1)) * h)
          ctx.strokeStyle = 'rgba(224, 247, 250, 0.62)'
          ctx.lineWidth = 1
          ctx.fillStyle = 'rgba(165, 243, 252, 0.18)'
          ctx.beginPath()
          ctx.arc(px, py, p.size * 0.9, 0, Math.PI * 2)
          ctx.fill()
          ctx.stroke()
        })
      }

      // Expanding multi-wave water ripples & sparks on click
      if (ripplesRef.current.length) {
        ripplesRef.current = ripplesRef.current.filter(rp => {
          rp.r += (rp.ring2 ? 56 : 80) * dt
          rp.alpha -= 0.7 * dt
          if (rp.alpha <= 0 || rp.r >= rp.maxR) return false
          ctx.strokeStyle = `rgba(224, 242, 254, ${Math.max(0, rp.alpha)})`
          ctx.lineWidth = rp.ring2 ? 1.1 : 1.8
          ctx.beginPath()
          ctx.ellipse(rp.x, rp.y, rp.r, rp.r * 0.44, 0, 0, Math.PI * 2)
          ctx.stroke()
          return true
        })
      }

      if (sparksRef.current.length) {
        sparksRef.current = sparksRef.current.filter(sp => {
          sp.x += sp.vx * dt
          sp.y += sp.vy * dt
          sp.life -= dt * 1.4
          if (sp.life <= 0) return false
          ctx.globalAlpha = Math.max(0, sp.life)
          ctx.fillStyle = sp.color
          ctx.beginPath()
          ctx.arc(sp.x, sp.y, sp.r, 0, Math.PI * 2)
          ctx.fill()
          ctx.globalAlpha = 1
          return true
        })
      }

      if (!reducedMotion) raf = requestAnimationFrame(render)
    }

    raf = requestAnimationFrame(render)
    return () => {
      cancelAnimationFrame(raf)
      ro?.disconnect()
    }
  }, [theme, reducedMotion])

  return <canvas ref={canvasRef} className="hero-fx-canvas" data-testid="hero-fx-canvas" aria-hidden="true" />
}

export function LandscapeBanner({ onOpenZone: _onOpenZone }: { onOpenZone?: (zoneId: string, tabId: string) => void }) {
  const [s, up] = useLunar()
  const music = useMusic()
  const storedTheme = s.settings?.landscapeTheme
  const initialTheme: LandscapeTheme =
    storedTheme && storedTheme in BANNER_SCENES ? (storedTheme as LandscapeTheme) : 'bloom'
  const [theme, setTheme] = useState<LandscapeTheme>(initialTheme)
  const [pickerOpen, setPickerOpen] = useState(false)
  const [now, setNow] = useState(new Date())
  const [hoveredId, setHoveredId] = useState<number | null>(null)
  const [justToggledId, setJustToggledId] = useState<number | null>(null)
  const [parallax, setParallax] = useState({ x: 0, y: 0 })
  const [rippleSignal, setRippleSignal] = useState<{ xPct: number; yPct: number; nonce: number } | null>(null)
  const pickerRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (storedTheme && storedTheme in BANNER_SCENES && storedTheme !== theme) {
      setTheme(storedTheme as LandscapeTheme)
    }
  }, [storedTheme])

  useEffect(() => {
    const id = setInterval(() => setNow(new Date()), 1000)
    return () => clearInterval(id)
  }, [])

  useEffect(() => {
    if (!pickerOpen) return
    const onDocDown = (e: MouseEvent) => {
      if (pickerRef.current && !pickerRef.current.contains(e.target as Node)) {
        setPickerOpen(false)
      }
    }
    document.addEventListener('mousedown', onDocDown)
    return () => document.removeEventListener('mousedown', onDocDown)
  }, [pickerOpen])

  const t = todayIso()
  const h = now.getHours()
  const greeting = h < 5 ? 'شب‌بخیر، رویا جان' : h < 11 ? 'صبح‌بخیر، رویا جان' : h < 17 ? 'روز‌بخیر، رویا جان' : h < 20 ? 'عصر‌بخیر، رویا جان' : 'شب‌بخیر، رویا جان'

  const habits = s.habits || []
  const displayHabits = habits.slice(0, 8)
  const doneHabits = habits.filter((hab: any) => hab.log?.[t]).length
  const totalHabits = habits.length
  const allDone = totalHabits > 0 && doneHabits === totalHabits
  const pStart = s.roya?.project180?.startDate || t
  const pDay = Math.max(1, Math.min(180, Math.floor((parseIso(t).getTime() - parseIso(pStart).getTime()) / 864e5) + 1))
  const curTrack = TRACKS.find(tr => tr.id === music.trackId) || TRACKS[0]
  const sceneMeta = BANNER_SCENES[theme]
  const reducedMotion = Boolean(s.settings?.reduce)

  const changeTheme = (newTheme: LandscapeTheme) => {
    setTheme(newTheme)
    setHoveredId(null)
    setPickerOpen(false)
    up(d => {
      d.settings.landscapeTheme = newTheme
    })
    sfx.tap()
  }

  const toggleHabit = (habId: number, e: any, xPct?: number, yPct?: number) => {
    const target = habits.find((x: any) => x.id === habId)
    const willBeDone = !target?.log?.[t]
    up(d => {
      const item = d.habits.find((x: any) => x.id === habId)
      if (item) {
        if (item.log?.[t]) delete item.log[t]
        else item.log[t] = true
      }
    })
    setJustToggledId(habId)
    window.setTimeout(() => setJustToggledId(prev => (prev === habId ? null : prev)), 700)
    if (xPct !== undefined && yPct !== undefined) {
      setRippleSignal({ xPct, yPct, nonce: Date.now() })
    }
    sfx.done()
    const rect = e.currentTarget?.getBoundingClientRect?.()
    const x = e.clientX || (rect ? rect.left + rect.width / 2 : 240)
    const y = e.clientY || (rect ? rect.top + rect.height / 2 : 160)
    burst(x, y, sceneMeta.accent, willBeDone ? 20 : 10)
    if (willBeDone) {
      floatEmoji(x, y, theme === 'bloom' ? '🌸' : theme === 'koi' ? '🪷' : theme === 'coral' ? '🫧' : '✨', 4)
      gain(5)
      if (target?.title) emitToast('+۵ XP برای ثبت عادت', shortTitle(target.title), 'xp')
    }
  }

  const statusText = useMemo(() => {
    if (allDone) {
      if (theme === 'bloom') return 'تمام شکوفه‌ها باز شدند'
      if (theme === 'koi') return 'همهٔ نیلوفرها در برکه شکفتند'
      if (theme === 'coral') return 'تمام مرواریدهای مرجانی روشن شدند'
      if (theme === 'village') return 'همهٔ چراغ‌ها و ستاره روشن شدند'
      return 'تمام ستاره‌های امشب می‌درخشند'
    }
    return `${fa(doneHabits)} از ${fa(totalHabits)} ${sceneMeta.subtitle}`
  }, [allDone, doneHabits, totalHabits, theme, sceneMeta.subtitle])

  const hoveredHabit = displayHabits.find((hab: any) => hab.id === hoveredId)
  const catenaryY = (u: number, y0 = 16, sag = 42) => y0 + sag * (1 - Math.pow(2 * u - 1, 2))
  const count = Math.max(1, displayHabits.length)

  return (
    <div
      className={`landscape-hero theme-${theme}${allDone ? ' all-lit' : ''}`}
      onPointerMove={e => {
        if (reducedMotion) return
        const r = e.currentTarget.getBoundingClientRect()
        const nx = (e.clientX - r.left) / r.width - 0.5
        const ny = (e.clientY - r.top) / r.height - 0.5
        setParallax({ x: Math.round(nx * -14), y: Math.round(ny * -8) })
      }}
      onPointerLeave={() => setParallax({ x: 0, y: 0 })}
      onClick={e => {
        if ((e.target as HTMLElement).closest('button,.scene-picker-popover')) return
        const r = e.currentTarget.getBoundingClientRect()
        const xPct = ((e.clientX - r.left) / Math.max(1, r.width)) * 100
        const yPct = ((e.clientY - r.top) / Math.max(1, r.height)) * 100
        setRippleSignal({ xPct, yPct, nonce: Date.now() })
      }}
    >
      {/* Full-bleed Painterly Artwork + Live Canvas Simulation Layer */}
      <div className="landscape-canvas" aria-hidden="true">
        <div
          className={'hero-parallax-stage' + (reducedMotion ? '' : ' is-breathing')}
          style={{
            transform: `translate3d(${parallax.x}px, ${parallax.y}px, 0) scale(${sceneMeta.scale})`,
          }}
        >
          <img
            src={sceneMeta.src}
            alt=""
            className="landscape-art-img"
            referrerPolicy="no-referrer"
            style={{ objectPosition: sceneMeta.pos }}
          />
        </div>
        <div className="landscape-atmosphere-glow" />
        <div className="landscape-scrim" />
        <HeroCanvasLayer theme={theme} reducedMotion={reducedMotion} rippleSignal={rippleSignal} />
      </div>

      {/* Foreground Overlay Content */}
      <div className="landscape-content">
        <div className="landscape-topbar">
          <div className="landscape-title-wrap">
            <h2 className="editorial-greeting">{greeting}</h2>
            <p className="landscape-subtitle-clean">
              <span>{fmtJ(t, true)}</span>
              <span aria-hidden="true">·</span>
              <span>روز {fa(pDay)} از ۱۸۰</span>
              <span aria-hidden="true">·</span>
              <strong className="bloom-count">{statusText}</strong>
            </p>
          </div>

          <div className="landscape-controls-bar" ref={pickerRef}>
            <span className="l-metric-item" title="استمرار روزانه">
              <Flame size={14} className="ic-flame" />
              <span className="num">{fa(s.streak || 1)}</span>
            </span>
            <span className="l-metric-item" title="سکه و امتیاز">
              <Coins size={14} className="ic-coin" />
              <span className="num">{fa(s.coins || 0)}</span>
            </span>

            <button
              type="button"
              className={'l-action-btn music-btn' + (music.playing ? ' active' : '')}
              onClick={() => toggleMusic()}
              title={music.playing ? 'مکث موسیقی' : 'پخش موسیقی'}
            >
              {music.playing ? <Pause size={13} /> : <Play size={13} />}
              <span className="ell">{curTrack.title}</span>
              {music.playing && (
                <span className="playing-eq" aria-hidden="true">
                  <i />
                  <i />
                  <i />
                </span>
              )}
            </button>

            <button
              type="button"
              className="l-action-btn view-picker-btn"
              onClick={() => {
                setPickerOpen(v => !v)
                sfx.tap()
              }}
              aria-expanded={pickerOpen}
              aria-label="تغییر منظره هدر"
            >
              <img src={sceneMeta.src} alt="" className="view-btn-thumb" referrerPolicy="no-referrer" />
              <span>{sceneMeta.fa}</span>
              <ImageIcon size={13} />
            </button>

            {pickerOpen && (
              <div className="scene-picker-popover glass" role="dialog" aria-label="انتخاب منظره">
                <div className="picker-head">
                  <b>منظرهٔ تو</b>
                  <small>۵ فضای زنده با انیمیشن اختصاصی</small>
                </div>
                <div className="scene-thumbs-grid">
                  {BANNER_SCENE_LIST.map(sc => {
                    const active = sc.id === theme
                    return (
                      <button
                        key={sc.id}
                        type="button"
                        className={'scene-thumb-card' + (active ? ' active' : '')}
                        onClick={() => changeTheme(sc.id)}
                      >
                        <div className="scene-thumb-img-wrap">
                          <img src={sc.src} alt="" referrerPolicy="no-referrer" style={{ objectPosition: sc.pos }} />
                          {active && (
                            <span className="scene-thumb-check">
                              <Check size={12} strokeWidth={3} />
                            </span>
                          )}
                        </div>
                        <span className="scene-thumb-title ell">{sc.fa}</span>
                      </button>
                    )
                  })}
                </div>
              </div>
            )}
          </div>
        </div>

        {/* Interactive Living Scene Habits Overlay */}
        {theme === 'bloom' && (
          <div className="scene-garden" aria-label="باغچه عادت‌های امروز">
            {displayHabits.map((hab: any, idx: number) => {
              const isDone = Boolean(hab.log?.[t])
              const pal = BLOOM_COLORS[idx % BLOOM_COLORS.length]
              const stemH = 38 + ((idx * 17) % 24)
              const swayDur = 3.2 + (idx % 4) * 0.55
              const pop = justToggledId === hab.id
              return (
                <button
                  key={hab.id}
                  type="button"
                  className={'flower-btn' + (isDone ? ' bloomed' : ' bud') + (pop ? ' pop' : '')}
                  onClick={e => toggleHabit(hab.id, e)}
                  onMouseEnter={() => setHoveredId(hab.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  onFocus={() => setHoveredId(hab.id)}
                  onBlur={() => setHoveredId(null)}
                  style={{ ['--sway-dur' as any]: `${swayDur}s`, ['--sway-del' as any]: `${-idx * 0.45}s`, ['--glow' as any]: pal.g }}
                  title={`${shortTitle(hab.title)} — ${isDone ? 'شکوفا شده' : 'برای تیک زدن کلیک کن'}`}
                  aria-label={`${shortTitle(hab.title)} (${isDone ? 'انجام شد' : 'انجام نشده'})`}
                >
                  <svg viewBox="0 0 64 98" className="flower-svg" style={{ height: 58 + stemH * 0.52 }}>
                    <path
                      d={`M 32 96 Q ${idx % 2 === 0 ? 27 : 37} ${96 - stemH * 0.5} 32 ${96 - stemH}`}
                      fill="none"
                      stroke={isDone ? '#48a87e' : '#3a7c66'}
                      strokeWidth="3"
                      strokeLinecap="round"
                    />
                    <path d={`M 31 ${96 - stemH * 0.36} Q 18 ${96 - stemH * 0.46} 14 ${96 - stemH * 0.54} Q 25 ${96 - stemH * 0.5} 31 ${96 - stemH * 0.38} Z`} fill="#4fb384" opacity="0.92" />
                    <path d={`M 33 ${96 - stemH * 0.25} Q 46 ${96 - stemH * 0.36} 50 ${96 - stemH * 0.42} Q 40 ${96 - stemH * 0.4} 33 ${96 - stemH * 0.27} Z`} fill="#3fa176" opacity="0.9" />
                    {isDone ? (
                      <g transform={`translate(32, ${96 - stemH})`} className="flower-head-bloom">
                        <circle r="22" fill={pal.g} opacity="0.55" className="l-halo-pulse" />
                        {[0, 72, 144, 216, 288].map(ang => (
                          <ellipse key={ang} cx="0" cy="-10" rx="7.5" ry="11" fill={pal.p} stroke={pal.p2} strokeWidth="0.6" transform={`rotate(${ang})`} />
                        ))}
                        <circle r="6" fill={pal.c} />
                        <circle r="2.6" fill="#fff" opacity="0.7" cx="-1.5" cy="-1.5" />
                      </g>
                    ) : (
                      <g transform={`translate(32, ${96 - stemH})`} className="flower-head-bud">
                        <path d="M 0 -13 C 8 -8 8 4 0 6 C -8 4 -8 -8 0 -13 Z" fill={pal.p} opacity="0.6" />
                        <path d="M -5 5 Q 0 -3 5 5 Q 0 9 -5 5 Z" fill="#469e74" />
                      </g>
                    )}
                  </svg>
                  <span className="scene-label ell">{shortTitle(hab.title)}</span>
                </button>
              )
            })}
          </div>
        )}

        {theme === 'koi' && (
          <div className="scene-pond-lotuses" aria-label="نیلوفرهای عادت امروز">
            {displayHabits.map((hab: any, idx: number) => {
              const isDone = Boolean(hab.log?.[t])
              const pos = LOTUS_POSITIONS[idx % LOTUS_POSITIONS.length]
              const pop = justToggledId === hab.id
              return (
                <button
                  key={hab.id}
                  type="button"
                  className={'pond-lotus-btn' + (isDone ? ' open' : ' closed') + (pop ? ' pop' : '')}
                  style={{ left: `${pos.left}%`, top: `${pos.top}%` }}
                  onClick={e => toggleHabit(hab.id, e, pos.left, pos.top)}
                  onMouseEnter={() => setHoveredId(hab.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  aria-label={`${shortTitle(hab.title)} (${isDone ? 'نیلوفر شکفته' : 'غنچه‌مانده'})`}
                >
                  <svg viewBox="0 0 68 68" className="lotus-svg">
                    {/* Lily pad */}
                    <path d="M 34 34 L 58 24 A 27 27 0 1 1 54 16 Z" fill={isDone ? '#15803d' : '#166534'} stroke="#86efac" strokeOpacity="0.35" strokeWidth="1" />
                    {/* Luminous glow when open */}
                    {isDone && <circle cx="34" cy="34" r="24" fill="rgba(254, 240, 138, 0.36)" className="l-halo-pulse" />}
                    {isDone ? (
                      <g transform="translate(34, 34)">
                        {[0, 45, 90, 135, 180, 225, 270, 315].map(ang => (
                          <ellipse key={ang} cx="0" cy="-9" rx="5.2" ry="11" fill="#fdf2f8" stroke="#f9a8d4" strokeWidth="0.6" transform={`rotate(${ang})`} />
                        ))}
                        {[22.5, 67.5, 112.5, 157.5, 202.5, 247.5, 292.5, 337.5].map(ang => (
                          <ellipse key={ang} cx="0" cy="-7" rx="3.8" ry="8" fill="#fbcfe8" transform={`rotate(${ang})`} />
                        ))}
                        <circle r="4.5" fill="#fde047" />
                      </g>
                    ) : (
                      <g transform="translate(34, 34)">
                        <path d="M 0 -10 C 6 -5 6 5 0 7 C -6 5 -6 -5 0 -10 Z" fill="#f9a8d4" opacity="0.65" />
                      </g>
                    )}
                  </svg>
                  <span className="scene-label ell">{shortTitle(hab.title)}</span>
                </button>
              )
            })}
          </div>
        )}

        {theme === 'coral' && (
          <div className="scene-coral-pearls" aria-label="مروارید عادت‌های امروز">
            {displayHabits.map((hab: any, idx: number) => {
              const isDone = Boolean(hab.log?.[t])
              const pop = justToggledId === hab.id
              return (
                <button
                  key={hab.id}
                  type="button"
                  className={'coral-pearl-btn' + (isDone ? ' lit' : '') + (pop ? ' pop' : '')}
                  onClick={e => toggleHabit(hab.id, e)}
                  onMouseEnter={() => setHoveredId(hab.id)}
                  onMouseLeave={() => setHoveredId(null)}
                  style={{ ['--sway-del' as any]: `${-idx * 0.4}s` }}
                  aria-label={`${shortTitle(hab.title)} (${isDone ? 'روشن' : 'خاموش'})`}
                >
                  <svg viewBox="0 0 60 60" className="pearl-svg">
                    {isDone && <circle cx="30" cy="28" r="24" fill="rgba(94, 234, 212, 0.34)" className="l-halo-pulse" />}
                    {/* Shell back */}
                    <path d="M 10 38 Q 30 14 50 38 Q 30 48 10 38 Z" fill={isDone ? '#f472b6' : '#64748b'} opacity="0.85" />
                    {/* Radiant Pearl */}
                    <circle cx="30" cy="30" r={isDone ? 9.5 : 6.5} fill={isDone ? '#fffbe6' : '#cbd5e1'} />
                    {isDone && <circle cx="27" cy="27" r="2.6" fill="#fff" opacity="0.85" />}
                    {/* Shell lip */}
                    <path d="M 12 40 Q 30 50 48 40 Q 30 44 12 40 Z" fill="#fbcfe8" opacity="0.9" />
                  </svg>
                  <span className="scene-label ell">{shortTitle(hab.title)}</span>
                </button>
              )
            })}
          </div>
        )}

        {(theme === 'village' || theme === 'galaxy') && (
          <div className="scene-catenary" aria-label="ریسه عادت‌های امروز">
            <svg viewBox="0 0 1000 108" preserveAspectRatio="none" className="catenary-wire-svg" aria-hidden="true">
              <path
                d="M 0 16 Q 500 104 1000 16"
                fill="none"
                stroke={theme === 'village' ? 'rgba(255,244,210,.65)' : 'rgba(233,213,255,.58)'}
                strokeWidth="2"
              />
              {Array.from({ length: 19 }, (_, i) => {
                const u = (i + 0.5) / 19
                const x = u * 1000
                const y = catenaryY(u, 16, 44)
                return (
                  <g key={i}>
                    <circle
                      cx={x}
                      cy={y + 1.5}
                      r={allDone ? 5.5 : 4}
                      fill={theme === 'village' ? '#fde68a' : '#e9d5ff'}
                      opacity={allDone ? 0.65 : 0.35}
                      className="l-twinkle"
                      style={{ animationDelay: `${i * 0.18}s`, animationDuration: '2.4s' }}
                    />
                    <circle cx={x} cy={y + 1.5} r="2" fill={theme === 'village' ? '#fff7d6' : '#f5e8ff'} />
                  </g>
                )
              })}
            </svg>

            <div className="catenary-ornaments">
              {displayHabits.map((hab: any, idx: number) => {
                const isDone = Boolean(hab.log?.[t])
                const u = count === 1 ? 0.5 : 0.11 + (idx / (count - 1)) * 0.78
                const dropY = catenaryY(u, 16, 44)
                const wireLen = 14 + (idx % 3) * 9
                const pal = theme === 'village' ? ORNAMENT_COLORS[idx % ORNAMENT_COLORS.length] : GALAXY_COLORS[idx % GALAXY_COLORS.length]
                const pop = justToggledId === hab.id
                return (
                  <button
                    key={hab.id}
                    type="button"
                    className={'ornament-btn' + (isDone ? ' lit' : '') + (pop ? ' swing-kick' : '')}
                    style={{
                      left: `${u * 100}%`,
                      top: `${dropY}px`,
                      ['--sway-dur' as any]: `${3.4 + (idx % 4) * 0.5}s`,
                      ['--sway-del' as any]: `${-idx * 0.6}s`,
                      ['--glow' as any]: pal.g,
                    }}
                    onClick={e => toggleHabit(hab.id, e)}
                    onMouseEnter={() => setHoveredId(hab.id)}
                    onMouseLeave={() => setHoveredId(null)}
                    onFocus={() => setHoveredId(hab.id)}
                    onBlur={() => setHoveredId(null)}
                    title={`${shortTitle(hab.title)} — ${isDone ? 'روشن شد' : 'برای روشن کردن کلیک کن'}`}
                    aria-label={`${shortTitle(hab.title)} (${isDone ? 'روشن' : 'خاموش'})`}
                  >
                    <span className="orn-thread" style={{ height: wireLen }} />
                    <svg viewBox="0 0 44 48" className="orn-svg">
                      <defs>
                        <radialGradient id={`og-${theme}-${idx}`} cx="35%" cy="30%" r="70%">
                          <stop offset="0%" stopColor={isDone ? '#fffbe6' : 'rgba(255,255,255,.45)'} />
                          <stop offset="48%" stopColor={isDone ? pal.a : 'rgba(180,198,235,.28)'} />
                          <stop offset="100%" stopColor={isDone ? pal.b : 'rgba(40,54,94,.52)'} />
                        </radialGradient>
                      </defs>
                      {isDone && <circle cx="22" cy="27" r="20" fill={pal.g} opacity="0.56" className="l-halo-pulse" />}
                      <rect x="17" y="4" width="10" height="5" rx="1.5" fill={isDone ? '#ffd978' : '#94a3b8'} />

                      {pal.shape === 'round' && (
                        <>
                          <circle cx="22" cy="26" r="15" fill={`url(#og-${theme}-${idx})`} stroke={isDone ? 'rgba(255,255,255,.82)' : 'rgba(255,255,255,.28)'} strokeWidth="1.2" />
                          <ellipse cx="16.5" cy="19.5" rx="3.8" ry="5.5" fill="#fff" opacity={isDone ? 0.52 : 0.25} transform="rotate(-28 16.5 19.5)" />
                        </>
                      )}
                      {pal.shape === 'drop' && (
                        <>
                          <path d="M 22 9 C 35 16 36 32 22 44 C 8 32 9 16 22 9 Z" fill={`url(#og-${theme}-${idx})`} stroke={isDone ? 'rgba(255,255,255,.82)' : 'rgba(255,255,255,.28)'} strokeWidth="1.2" />
                          <ellipse cx="17" cy="22" rx="3" ry="5" fill="#fff" opacity={isDone ? 0.48 : 0.22} transform="rotate(-20 17 22)" />
                        </>
                      )}
                      {pal.shape === 'lantern' && (
                        <>
                          <path d="M 12 14 L 32 14 L 35 28 L 22 42 L 9 28 Z" fill={`url(#og-${theme}-${idx})`} stroke={isDone ? 'rgba(255,255,255,.82)' : 'rgba(255,255,255,.28)'} strokeWidth="1.2" />
                          <rect x="16" y="20" width="12" height="10" rx="2" fill={isDone ? '#fffbe6' : 'rgba(255,255,255,.12)'} opacity="0.72" />
                        </>
                      )}
                      {pal.shape === 'star' && (
                        <path d="M 22 8 L 26 20 L 39 21 L 29 29 L 32 42 L 22 35 L 12 42 L 15 29 L 5 21 L 18 20 Z" fill={`url(#og-${theme}-${idx})`} stroke={isDone ? '#fffbe6' : 'rgba(255,255,255,.32)'} strokeWidth="1.2" />
                      )}
                      {pal.shape === 'moon' && (
                        <path d="M 26 11 A 14 14 0 1 0 26 41 A 11 11 0 1 1 26 11 Z" fill={`url(#og-${theme}-${idx})`} stroke={isDone ? '#fffbe6' : 'rgba(255,255,255,.32)'} strokeWidth="1.2" />
                      )}
                      {pal.shape === 'planet' && (
                        <>
                          <circle cx="22" cy="26" r="10.5" fill={`url(#og-${theme}-${idx})`} stroke={isDone ? '#fffbe6' : 'rgba(255,255,255,.3)'} strokeWidth="1.1" />
                          <ellipse cx="22" cy="26" rx="18" ry="5" fill="none" stroke={isDone ? '#e9d5ff' : 'rgba(255,255,255,.32)'} strokeWidth="2" transform="rotate(-18 22 26)" />
                        </>
                      )}
                    </svg>
                    <span className="scene-label ell orn-lbl">{shortTitle(hab.title)}</span>
                  </button>
                )
              })}
            </div>
          </div>
        )}

        {/* Quiet Floating Hover Caption */}
        {hoveredHabit && (
          <div className="scene-hover-caption" role="status">
            <Sparkles size={13} />
            <span>{shortTitle(hoveredHabit.title)}</span>
            <span aria-hidden="true">·</span>
            <b className={hoveredHabit.log?.[t] ? 'gold' : ''}>
              {hoveredHabit.log?.[t] ? 'انجام شد' : 'برای تیک زدن کلیک کن'}
            </b>
          </div>
        )}
      </div>
    </div>
  )
}
