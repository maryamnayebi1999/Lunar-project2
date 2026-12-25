import { useEffect, useRef } from 'react'

export function Stars() {
  const ref = useRef<HTMLCanvasElement>(null)
  useEffect(() => {
    const c = ref.current!
    const ctx = c.getContext('2d')!
    let w = 0
    let h = 0
    let raf = 0
    let px = 0
    let py = 0
    let tx = 0
    let ty = 0
    const dpr = Math.min(2, devicePixelRatio || 1)
    const size = () => {
      w = innerWidth
      h = innerHeight
      c.width = w * dpr
      c.height = h * dpr
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    const onMove = (e: PointerEvent) => {
      tx = (e.clientX / Math.max(1, w) - 0.5) * 2
      ty = (e.clientY / Math.max(1, h) - 0.5) * 2
    }
    size()
    addEventListener('resize', size)
    addEventListener('pointermove', onMove, { passive: true })

    const isReduced = () =>
      document.documentElement.classList.contains('reduce') ||
      window.matchMedia?.('(prefers-reduced-motion: reduce)').matches

    const colors = ['#ffffff', '#e8d7ff', '#cde8ff', '#ffe9b8', '#ffd2ee']
    const stars = Array.from({ length: 135 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: Math.random() < 0.14 ? Math.random() * 1.5 + 1.4 : Math.random() * 1.05 + 0.35,
      p: Math.random() * Math.PI * 2,
      s: 0.45 + Math.random() * 1.4,
      z: 0.25 + Math.random() * 0.85,
      c: colors[i % colors.length],
      flare: i % 16 === 0,
      constNode: i < 24,
    }))

    // Rising golden stardust / firefly motes
    const motes = Array.from({ length: 24 }, (_, i) => ({
      x: Math.random(),
      y: Math.random(),
      r: 0.9 + Math.random() * 1.8,
      vy: 0.006 + Math.random() * 0.012,
      sway: 0.4 + Math.random() * 1.1,
      phase: Math.random() * Math.PI * 2,
      hue: i % 3 === 0 ? '#ffd978' : i % 3 === 1 ? '#ff9ad5' : '#c9a8ff',
    }))

    // Soft drifting nebula puffs
    const nebulae = [
      { x: 0.2, y: 0.22, r: 0.34, c: 'rgba(138, 76, 255, 0.10)', sp: 0.09 },
      { x: 0.78, y: 0.68, r: 0.38, c: 'rgba(255, 118, 198, 0.08)', sp: 0.07 },
      { x: 0.62, y: 0.16, r: 0.28, c: 'rgba(84, 152, 255, 0.08)', sp: 0.11 },
    ]

    let met: { x: number; y: number; l: number; vx: number; vy: number; tail: number; col: string } | null = null
    let last = 0

    const draw = (t: number) => {
      raf = requestAnimationFrame(draw)
      if (document.hidden || t - last < 33) return
      last = t
      const reduce = isReduced()
      const sec = t / 1000
      px += (tx - px) * 0.045
      py += (ty - py) * 0.045
      ctx.clearRect(0, 0, w, h)

      // Layered ambient nebulae
      for (const n of nebulae) {
        const nx = (n.x + (reduce ? 0 : Math.sin(sec * n.sp) * 0.045)) * w - px * 10
        const ny = (n.y + (reduce ? 0 : Math.cos(sec * n.sp * 0.8) * 0.035)) * h - py * 8
        const rad = n.r * Math.max(w, h)
        const g = ctx.createRadialGradient(nx, ny, 0, nx, ny, rad)
        g.addColorStop(0, n.c)
        g.addColorStop(1, 'rgba(0,0,0,0)')
        ctx.globalAlpha = 1
        ctx.fillStyle = g
        ctx.fillRect(0, 0, w, h)
      }

      // Compute projected positions for stars
      const projected: { x: number; y: number; s: (typeof stars)[number]; tw: number }[] = []
      for (const s of stars) {
        const twinkle = reduce ? 0.72 : 0.28 + 0.72 * (0.5 + 0.5 * Math.sin(sec * s.s + s.p))
        const ox = s.x * w - px * 18 * s.z
        const oy = s.y * h - py * 14 * s.z
        const x = ((ox % w) + w) % w
        const y = ((oy % h) + h) % h
        projected.push({ x, y, s, tw: twinkle })
      }

      // Delicate animated constellation lines among anchor stars
      const nodes = projected.slice(0, 24)
      ctx.lineWidth = 0.75
      for (let i = 0; i < nodes.length; i++) {
        for (let j = i + 1; j < nodes.length; j++) {
          const dx = nodes[i].x - nodes[j].x
          const dy = nodes[i].y - nodes[j].y
          const d = Math.hypot(dx, dy)
          if (d < Math.min(w, h) * 0.24) {
            const fade = (1 - d / (Math.min(w, h) * 0.24)) * 0.16 * (nodes[i].tw + nodes[j].tw) * 0.5
            ctx.globalAlpha = fade
            ctx.strokeStyle = '#dfd0ff'
            ctx.beginPath()
            ctx.moveTo(nodes[i].x, nodes[i].y)
            ctx.lineTo(nodes[j].x, nodes[j].y)
            ctx.stroke()
          }
        }
      }

      // Draw stars + flares
      for (const p of projected) {
        const { x, y, s, tw } = p
        ctx.globalAlpha = tw * s.z
        ctx.fillStyle = s.c
        ctx.beginPath()
        ctx.arc(x, y, s.r, 0, Math.PI * 2)
        ctx.fill()
        if (s.flare && tw > 0.58) {
          const len = s.r * (3.6 + tw * 2.2)
          ctx.globalAlpha = (tw - 0.45) * 0.55
          const fg = ctx.createRadialGradient(x, y, 0, x, y, s.r * 4.5)
          fg.addColorStop(0, s.c)
          fg.addColorStop(1, 'rgba(255,255,255,0)')
          ctx.fillStyle = fg
          ctx.beginPath()
          ctx.arc(x, y, s.r * 4.5, 0, Math.PI * 2)
          ctx.fill()
          ctx.fillStyle = s.c
          ctx.fillRect(x - len, y - 0.5, len * 2, 1)
          ctx.fillRect(x - 0.5, y - len, 1, len * 2)
        }
      }

      // Rising warm firefly stardust motes
      if (!reduce) {
        for (const m of motes) {
          m.y -= m.vy * 0.033
          if (m.y < -0.04) {
            m.y = 1.04
            m.x = Math.random()
          }
          const mx = m.x * w + Math.sin(sec * m.sway + m.phase) * 18 - px * 22
          const my = m.y * h - py * 14
          const alpha = 0.25 + 0.55 * (0.5 + 0.5 * Math.sin(sec * 2 + m.phase))
          const mg = ctx.createRadialGradient(mx, my, 0, mx, my, m.r * 4)
          mg.addColorStop(0, m.hue)
          mg.addColorStop(1, 'rgba(255,255,255,0)')
          ctx.globalAlpha = alpha * 0.65
          ctx.fillStyle = mg
          ctx.beginPath()
          ctx.arc(mx, my, m.r * 4, 0, Math.PI * 2)
          ctx.fill()
          ctx.globalAlpha = alpha
          ctx.fillStyle = '#fff'
          ctx.beginPath()
          ctx.arc(mx, my, m.r * 0.65, 0, Math.PI * 2)
          ctx.fill()
        }
      }

      // Shooting stars with luminous tapered trails
      if (!reduce) {
        if (!met && Math.random() < 0.008) {
          const cols = ['rgba(255,217,120,0.85)', 'rgba(255,168,224,0.85)', 'rgba(175,222,255,0.85)']
          met = {
            x: Math.random() * w * 0.72 + w * 0.22,
            y: Math.random() * h * 0.36,
            l: 0,
            vx: -(300 + Math.random() * 140),
            vy: 140 + Math.random() * 90,
            tail: 120 + Math.random() * 55,
            col: cols[Math.floor(Math.random() * cols.length)],
          }
        }
        if (met) {
          met.l += 0.025
          const hx = met.x + met.l * met.vx
          const hy = met.y + met.l * met.vy
          const len = Math.hypot(met.vx, met.vy)
          const tx2 = hx - (met.vx / len) * met.tail
          const ty2 = hy - (met.vy / len) * met.tail
          const g = ctx.createLinearGradient(hx, hy, tx2, ty2)
          g.addColorStop(0, '#ffffff')
          g.addColorStop(0.28, met.col)
          g.addColorStop(1, 'rgba(255,255,255,0)')
          const fade = Math.sin(Math.min(1, met.l) * Math.PI)
          ctx.globalAlpha = fade
          ctx.strokeStyle = g
          ctx.lineWidth = 2.4
          ctx.lineCap = 'round'
          ctx.beginPath()
          ctx.moveTo(hx, hy)
          ctx.lineTo(tx2, ty2)
          ctx.stroke()

          // Glowing head bloom
          const hg = ctx.createRadialGradient(hx, hy, 0, hx, hy, 10)
          hg.addColorStop(0, '#ffffff')
          hg.addColorStop(0.4, met.col)
          hg.addColorStop(1, 'rgba(255,255,255,0)')
          ctx.fillStyle = hg
          ctx.beginPath()
          ctx.arc(hx, hy, 10, 0, Math.PI * 2)
          ctx.fill()
          if (met.l >= 1) met = null
        }
      }
      ctx.globalAlpha = 1
    }
    raf = requestAnimationFrame(draw)
    return () => {
      cancelAnimationFrame(raf)
      removeEventListener('resize', size)
      removeEventListener('pointermove', onMove)
    }
  }, [])
  return <canvas ref={ref} className="stars" aria-hidden="true" />
}
