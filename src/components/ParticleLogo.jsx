import React, { useEffect, useRef } from 'react'
import { LOGO_PATHS, LOGO_VB } from '../utils/logo'

// Thousands of particles that assemble into the ANX mark, push away from the
// pointer and scatter as the hero scrolls out.
const ParticleLogo = ({ progress, active }) => {
  const canvasRef = useRef(null)
  const activeRef = useRef(active)

  useEffect(() => {
    activeRef.current = active
  }, [active])

  useEffect(() => {
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const reduce = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let w = 0
    let h = 0
    let raf = 0
    let visible = true
    let particles = []
    const mouse = { x: -9999, y: -9999, on: false }

    const build = () => {
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      w = canvas.clientWidth
      h = canvas.clientHeight
      canvas.width = Math.round(w * dpr)
      canvas.height = Math.round(h * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)

      const mobile = w < 820
      const ratio = LOGO_VB.h / LOGO_VB.w
      const logoH = mobile
        ? Math.min(h * 0.5, w * 0.78 * ratio)
        : Math.min(h * 0.84, w * 0.4 * ratio)
      const s = logoH / LOGO_VB.h
      const logoW = LOGO_VB.w * s
      const cx = mobile ? w / 2 : w * 0.72
      const cy = mobile ? h * 0.3 : h * 0.5
      const ox = cx - logoW / 2
      const oy = cy - logoH / 2

      // Rasterise the mark off-screen and sample its pixels
      const off = document.createElement('canvas')
      off.width = Math.max(1, Math.ceil(logoW))
      off.height = Math.max(1, Math.ceil(logoH))
      const o = off.getContext('2d', { willReadFrequently: true })
      o.setTransform(s, 0, 0, s, -LOGO_VB.x * s, -LOGO_VB.y * s)
      o.strokeStyle = '#fff'
      o.lineWidth = 8
      o.lineJoin = 'miter'
      o.miterLimit = 6
      LOGO_PATHS.forEach((d) => o.stroke(new Path2D(d)))
      const { data } = o.getImageData(0, 0, off.width, off.height)

      let filled = 0
      for (let i = 3; i < data.length; i += 4) if (data[i] > 128) filled++
      const target = mobile ? 1500 : 3000
      const gap = Math.max(1.4, Math.sqrt(filled / target))

      const pts = []
      for (let y = 0; y < off.height; y += gap) {
        for (let x = 0; x < off.width; x += gap) {
          const idx = ((y | 0) * off.width + (x | 0)) * 4 + 3
          if (data[idx] > 128) {
            pts.push([ox + x + (Math.random() - 0.5) * gap, oy + y + (Math.random() - 0.5) * gap])
          }
        }
      }

      const prev = particles.filter((p) => !p.dust)
      particles = pts.map((pt, i) => {
        const ang = Math.random() * Math.PI * 2
        const old = prev[i]
        const sx = Math.random() * w
        const sy = Math.random() * h
        return {
          hx: pt[0],
          hy: pt[1],
          sx,
          sy,
          x: reduce ? pt[0] : old ? old.x : sx,
          y: reduce ? pt[1] : old ? old.y : sy,
          vx: 0,
          vy: 0,
          dx: Math.cos(ang),
          dy: Math.sin(ang),
          sd: 0.3 + Math.random(),
          s: Math.random() < 0.07 ? 2.2 : 0.7 + Math.random() * 1.1,
          a: 0.25 + Math.random() * 0.75,
          ph: Math.random() * Math.PI * 2,
          k: 0.008 + Math.random() * 0.022,
        }
      })

      const dustN = mobile ? 50 : 130
      for (let i = 0; i < dustN; i++) {
        particles.push({
          dust: true,
          x: Math.random() * w,
          y: Math.random() * h,
          vx: (Math.random() - 0.5) * 0.15,
          vy: -0.04 - Math.random() * 0.18,
          s: 0.6 + Math.random() * 1.2,
          a: 0.08 + Math.random() * 0.3,
        })
      }
    }

    const R = 120
    const tick = (t) => {
      raf = requestAnimationFrame(tick)
      if (!visible) return
      const time = t * 0.001
      const raw = progress ? progress.get() : 0
      const sp = Math.min(1, Math.max(0, raw))
      const assembled = activeRef.current
      const burst = sp * sp * 1.6

      ctx.clearRect(0, 0, w, h)
      ctx.fillStyle = '#fff'

      for (let i = 0; i < particles.length; i++) {
        const p = particles[i]
        if (p.dust) {
          if (!reduce) {
            p.x += p.vx
            p.y += p.vy
            if (p.y < -5) {
              p.y = h + 5
              p.x = Math.random() * w
            }
            if (p.x < -5) p.x = w + 5
            if (p.x > w + 5) p.x = -5
          }
          ctx.globalAlpha = p.a
          ctx.fillRect(p.x, p.y, p.s, p.s)
          continue
        }

        let tx
        let ty
        if (!assembled) {
          tx = p.sx
          ty = p.sy
        } else {
          const wob = reduce ? 0 : 1.6
          tx = p.hx + p.dx * burst * p.sd * w * 0.5 + Math.sin(time * 0.7 + p.ph) * wob
          ty = p.hy + p.dy * burst * p.sd * h * 0.5 + Math.cos(time * 0.9 + p.ph) * wob
        }

        if (reduce) {
          p.x = tx
          p.y = ty
        } else {
          if (mouse.on) {
            const mx = p.x - mouse.x
            const my = p.y - mouse.y
            const d2 = mx * mx + my * my
            if (d2 < R * R) {
              const d = Math.sqrt(d2) || 1
              const f = (1 - d / R) * 2.2
              p.vx += (mx / d) * f
              p.vy += (my / d) * f
            }
          }
          p.vx += (tx - p.x) * p.k
          p.vy += (ty - p.y) * p.k
          p.vx *= 0.88
          p.vy *= 0.88
          p.x += p.vx
          p.y += p.vy
        }

        const twinkle = reduce ? 1 : 0.7 + 0.3 * Math.sin(time * 2.2 + p.ph)
        ctx.globalAlpha = p.a * twinkle * (1 - sp * 0.65)
        ctx.fillRect(p.x, p.y, p.s, p.s)
      }
      ctx.globalAlpha = 1
    }

    build()
    raf = requestAnimationFrame(tick)

    let lastW = w
    let lastH = h
    let rt
    const onResize = () => {
      clearTimeout(rt)
      rt = setTimeout(() => {
        const nw = canvas.clientWidth
        const nh = canvas.clientHeight
        // ignore small height jumps from mobile URL bars
        if (nw !== lastW || Math.abs(nh - lastH) > 140) {
          lastW = nw
          lastH = nh
          build()
        }
      }, 180)
    }
    const onMove = (e) => {
      const r = canvas.getBoundingClientRect()
      mouse.x = e.clientX - r.left
      mouse.y = e.clientY - r.top
      mouse.on = e.pointerType === 'mouse'
    }
    const onLeave = () => {
      mouse.on = false
    }
    const io = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting
    })
    io.observe(canvas)
    window.addEventListener('resize', onResize)
    window.addEventListener('pointermove', onMove)
    document.addEventListener('pointerleave', onLeave)

    return () => {
      cancelAnimationFrame(raf)
      clearTimeout(rt)
      io.disconnect()
      window.removeEventListener('resize', onResize)
      window.removeEventListener('pointermove', onMove)
      document.removeEventListener('pointerleave', onLeave)
    }
  }, [progress])

  return <canvas ref={canvasRef} className="particle-canvas" aria-hidden="true" />
}

export default ParticleLogo
