import React, { useEffect, useRef } from 'react'

// Interactive canvas visuals for the research areas.
// Each sketch receives a shared state object `s` (size, pointer, time) and
// returns { frame(ctx, dt), resize?, down?, up?, move? }.

const MONO = '10px "JetBrains Mono", ui-monospace, monospace'

const IS_TOUCH = typeof window !== 'undefined' && window.matchMedia('(hover: none) and (pointer: coarse)').matches

const CanvasVisual = ({ sketch, tag, touchTag, cursor }) => {
  const wrapRef = useRef(null)
  const canvasRef = useRef(null)

  useEffect(() => {
    const wrap = wrapRef.current
    const canvas = canvasRef.current
    const ctx = canvas.getContext('2d')
    const s = { w: 1, h: 1, dpr: 1, px: 0, py: 0, inside: false, down: false, touch: false, t: 0, idle: 99 }
    const inst = sketch(s)

    const resize = () => {
      s.dpr = Math.min(2, window.devicePixelRatio || 1)
      s.w = Math.max(1, wrap.clientWidth)
      s.h = Math.max(1, wrap.clientHeight)
      canvas.width = Math.round(s.w * s.dpr)
      canvas.height = Math.round(s.h * s.dpr)
      inst.resize?.()
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(wrap)

    // Cards are scaled by the scroll animation: map client px to layout px.
    const local = (e) => {
      const r = canvas.getBoundingClientRect()
      s.px = ((e.clientX - r.left) / r.width) * s.w
      s.py = ((e.clientY - r.top) / r.height) * s.h
    }
    // On touch, a tap fires on release so swiping the carousel doesn't trigger it.
    let tapStart = null
    const onDown = (e) => {
      local(e)
      s.touch = e.pointerType !== 'mouse'
      s.idle = 0
      if (s.touch) {
        tapStart = { x: e.clientX, y: e.clientY, t: performance.now() }
        return
      }
      s.down = true
      canvas.setPointerCapture?.(e.pointerId)
      inst.down?.(e)
    }
    const onMove = (e) => {
      local(e)
      s.inside = true
      s.touch = e.pointerType !== 'mouse'
      s.idle = 0
      inst.move?.(e)
    }
    const onUp = (e) => {
      if (tapStart && e.type === 'pointerup') {
        const moved = Math.hypot(e.clientX - tapStart.x, e.clientY - tapStart.y)
        if (moved < 10 && performance.now() - tapStart.t < 500) {
          local(e)
          inst.down?.(e)
        }
      }
      tapStart = null
      if (!s.down) return
      local(e)
      s.down = false
      inst.up?.(e)
    }
    const onLeave = () => {
      s.inside = false
    }
    canvas.addEventListener('pointerdown', onDown)
    canvas.addEventListener('pointermove', onMove)
    canvas.addEventListener('pointerup', onUp)
    canvas.addEventListener('pointercancel', onUp)
    canvas.addEventListener('pointerleave', onLeave)

    let raf = 0
    let running = false
    let last = 0
    const loop = (now) => {
      const dt = Math.min(0.05, (now - last) / 1000 || 0.016)
      last = now
      s.t += dt
      s.idle += dt
      ctx.setTransform(s.dpr, 0, 0, s.dpr, 0, 0)
      ctx.clearRect(0, 0, s.w, s.h)
      inst.frame(ctx, dt)
      if (running) raf = requestAnimationFrame(loop)
    }
    const io = new IntersectionObserver(([en]) => {
      if (en.isIntersecting && !running) {
        running = true
        last = performance.now()
        raf = requestAnimationFrame(loop)
      } else if (!en.isIntersecting) {
        running = false
        cancelAnimationFrame(raf)
      }
    })
    io.observe(wrap)

    return () => {
      running = false
      cancelAnimationFrame(raf)
      io.disconnect()
      ro.disconnect()
      canvas.removeEventListener('pointerdown', onDown)
      canvas.removeEventListener('pointermove', onMove)
      canvas.removeEventListener('pointerup', onUp)
      canvas.removeEventListener('pointercancel', onUp)
      canvas.removeEventListener('pointerleave', onLeave)
    }
  }, [sketch])

  return (
    <div className="v v-canvas" ref={wrapRef} data-cursor={cursor}>
      <canvas ref={canvasRef} />
      {tag && <span className="v-tag mono">{IS_TOUCH && touchTag ? touchTag : tag}</span>}
    </div>
  )
}

const lerp = (a, b, k) => a + (b - a) * k
const clamp = (v, a, b) => Math.max(a, Math.min(b, v))

/* ---------------------------------------------------------
   XR — look around with the pointer, click to teleport
   --------------------------------------------------------- */
const xrSketch = (s) => {
  let yaw = 0
  let pitch = 0
  const ripples = []
  const FLOOR = 1.25
  const cam = { x: 0, z: 0 }
  let tele = null
  const mod = (v, m) => ((v % m) + m) % m
  // keep objects in a band in front of the camera so the world feels endless
  const wrapRel = (wx, wz, zMin, zSpan, xSpan) => ({
    x: mod(wx - cam.x + xSpan / 2, xSpan) - xSpan / 2,
    z: mod(wz - cam.z - zMin, zSpan) + zMin,
  })
  const anchors = [
    { x: -2.6, y: -0.6, z: 7, r: 0.35, p: 0 },
    { x: 2.9, y: -1.1, z: 9, r: 0.45, p: 2 },
    { x: -1.4, y: -1.6, z: 12, r: 0.5, p: 4 },
    { x: 1.6, y: 0.1, z: 5.5, r: 0.25, p: 1 },
  ]

  const toCam = (p) => {
    const cy = Math.cos(yaw)
    const sy = Math.sin(yaw)
    const x1 = p.x * cy - p.z * sy
    const z1 = p.x * sy + p.z * cy
    const cp = Math.cos(pitch)
    const sp = Math.sin(pitch)
    return { x: x1, y: p.y * cp - z1 * sp, z: p.y * sp + z1 * cp }
  }
  const proj = (p) => {
    const c = toCam(p)
    if (c.z < 0.15) return null
    const f = s.h * 0.95
    return { x: s.w / 2 + (c.x * f) / c.z, y: s.h * 0.42 + (c.y * f) / c.z, z: c.z }
  }
  // screen -> floor point
  const pick = (qx, qy) => {
    const f = s.h * 0.95
    let d = { x: (qx - s.w / 2) / f, y: (qy - s.h * 0.42) / f, z: 1 }
    const cp = Math.cos(-pitch)
    const sp = Math.sin(-pitch)
    d = { x: d.x, y: d.y * cp - d.z * sp, z: d.y * sp + d.z * cp }
    const cy = Math.cos(-yaw)
    const sy = Math.sin(-yaw)
    d = { x: d.x * cy - d.z * sy, y: d.y, z: d.x * sy + d.z * cy }
    // aiming above the horizon still lands on the far floor
    const k = Math.min(16, FLOOR / Math.max(d.y, 0.0001))
    return { x: d.x * k, y: FLOOR, z: d.z * k }
  }

  const line = (ctx, a, b, alpha) => {
    const pa = proj(a)
    const pb = proj(b)
    if (!pa || !pb) return
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`
    ctx.beginPath()
    ctx.moveTo(pa.x, pa.y)
    ctx.lineTo(pb.x, pb.y)
    ctx.stroke()
  }

  const poly = (ctx, fn, n) => {
    ctx.beginPath()
    let started = false
    for (let i = 0; i <= n; i++) {
      const p = proj(fn((i / n) * Math.PI * 2))
      if (!p) {
        started = false
        continue
      }
      if (!started) ctx.moveTo(p.x, p.y)
      else ctx.lineTo(p.x, p.y)
      started = true
    }
    ctx.stroke()
  }

  const ring = (ctx, c, r, rot, tilt, alpha) => {
    ctx.strokeStyle = `rgba(255,255,255,${alpha})`
    poly(
      ctx,
      (a) => {
        const x = Math.cos(a) * r
        const y0 = Math.sin(a) * r
        const y = y0 * Math.cos(tilt)
        const z = y0 * Math.sin(tilt)
        return {
          x: c.x + x * Math.cos(rot) + z * Math.sin(rot),
          y: c.y + y,
          z: c.z - x * Math.sin(rot) + z * Math.cos(rot),
        }
      },
      48,
    )
  }

  return {
    down() {
      if (tele) return
      const hit = pick(s.px, s.py)
      if (!hit || hit.z < 0.5) return
      const to = { x: cam.x + hit.x, z: cam.z + hit.z }
      tele = { from: { ...cam }, to, t: 0 }
      ripples.push({ x: to.x, z: to.z, t: -0.35 })
    },
    frame(ctx, dt) {
      const active = s.inside && !s.touch
      const ty = active ? (s.px / s.w - 0.5) * 0.9 : Math.sin(s.t * 0.25) * 0.18
      const tp = active ? (s.py / s.h - 0.5) * 0.35 : Math.sin(s.t * 0.33) * 0.05
      yaw = lerp(yaw, ty, 1 - Math.exp(-dt * 4))
      pitch = lerp(pitch, tp, 1 - Math.exp(-dt * 4))

      // camera: slow drift forward, or a quick teleport dash
      let flash = 0
      if (tele) {
        tele.t += dt / 0.5
        const k = Math.min(1, tele.t)
        const e = k < 0.5 ? 4 * k * k * k : 1 - Math.pow(-2 * k + 2, 3) / 2
        cam.x = lerp(tele.from.x, tele.to.x, e)
        cam.z = lerp(tele.from.z, tele.to.z, e)
        flash = Math.sin(k * Math.PI)
        if (k >= 1) tele = null
      } else {
        cam.z += dt * 0.9
      }

      // glow
      const hz = proj({ x: 0, y: FLOOR, z: 60 })
      const hy = hz ? hz.y : s.h * 0.5
      const g = ctx.createRadialGradient(s.w / 2, hy, 0, s.w / 2, hy, s.w * 0.6)
      g.addColorStop(0, 'rgba(255,255,255,0.16)')
      g.addColorStop(1, 'rgba(255,255,255,0)')
      ctx.fillStyle = g
      ctx.fillRect(0, 0, s.w, s.h)

      // floor grid, moving towards the viewer
      ctx.lineWidth = 1
      const offZ = mod(cam.z, 1)
      const offX = mod(cam.x, 1)
      for (let i = 0; i < 34; i++) {
        const z = i + 1 - offZ
        line(ctx, { x: -18, y: FLOOR, z }, { x: 18, y: FLOOR, z }, 0.55 * (1 - i / 34))
      }
      for (let k = -18; k <= 18; k += 1) {
        const x = k - offX
        line(ctx, { x, y: FLOOR, z: 0.3 }, { x, y: FLOOR, z: 34 }, 0.28)
      }

      // horizon
      if (hz) {
        const hg = ctx.createLinearGradient(0, 0, s.w, 0)
        hg.addColorStop(0, 'rgba(255,255,255,0)')
        hg.addColorStop(0.5, 'rgba(255,255,255,0.9)')
        hg.addColorStop(1, 'rgba(255,255,255,0)')
        ctx.fillStyle = hg
        ctx.fillRect(0, hz.y - 0.5, s.w, 1)
      }

      // floating AR anchors
      anchors.forEach((a) => {
        const y = a.y + Math.sin(s.t * 0.8 + a.p) * 0.15
        const rel = wrapRel(a.x, a.z, 2.5, 16, 9)
        const c = { x: rel.x, y, z: rel.z }
        const fade = Math.min(1, (rel.z - 2.5) / 2, (18.5 - rel.z) / 3)
        const r = a.r
        const pts = [
          { x: c.x - r, y: c.y - r, z: c.z },
          { x: c.x + r, y: c.y - r, z: c.z },
          { x: c.x + r, y: c.y + r, z: c.z },
          { x: c.x - r, y: c.y + r, z: c.z },
        ]
        for (let i = 0; i < 4; i++) line(ctx, pts[i], pts[(i + 1) % 4], 0.5 * fade)
        line(ctx, { x: c.x, y: c.y + r, z: c.z }, { x: c.x, y: FLOOR, z: c.z }, 0.08 * fade)
      })

      // orb
      const orel = wrapRel(0, 6, 3, 18, 10)
      const of = Math.max(0, Math.min(1, (orel.z - 3) / 2.5, (21 - orel.z) / 4))
      const orb = { x: orel.x, y: -0.35 + Math.sin(s.t * 0.9) * 0.08, z: orel.z }
      ctx.lineWidth = 1.2
      ring(ctx, orb, 1, s.t * 0.6, 0.3, 0.85 * of)
      ring(ctx, orb, 1, s.t * 0.6 + Math.PI / 3, 0.3, 0.6 * of)
      ring(ctx, orb, 1, s.t * 0.6 + (2 * Math.PI) / 3, 0.3, 0.45 * of)
      ring(ctx, orb, 1, 0, Math.PI / 2, 0.25 * of)
      ctx.lineWidth = 1

      // teleport ripples
      for (let i = ripples.length - 1; i >= 0; i--) {
        const r = ripples[i]
        r.t += dt
        if (r.t > 1.4) {
          ripples.splice(i, 1)
          continue
        }
        if (r.t < 0) continue
        const k = r.t / 1.4
        const rx = r.x - cam.x
        const rz = r.z - cam.z
        ctx.strokeStyle = `rgba(255,255,255,${1 - k})`
        for (const m of [1, 0.6, 0.3]) {
          poly(ctx, (a) => ({ x: rx + Math.cos(a) * k * 3 * m, y: FLOOR, z: rz + Math.sin(a) * k * 3 * m }), 48)
        }
      }

      // dash flash
      if (flash > 0) {
        ctx.fillStyle = `rgba(255,255,255,${flash * 0.28})`
        ctx.fillRect(0, 0, s.w, s.h)
        ctx.strokeStyle = `rgba(255,255,255,${flash * 0.5})`
        for (let j = 0; j < 26; j++) {
          const a = (j / 26) * Math.PI * 2
          const r1 = Math.min(s.w, s.h) * (0.25 + ((j * 37) % 10) / 40)
          const cx = s.w / 2
          const cy = s.h * 0.42
          ctx.beginPath()
          ctx.moveTo(cx + Math.cos(a) * r1, cy + Math.sin(a) * r1)
          ctx.lineTo(cx + Math.cos(a) * r1 * (1.5 + flash), cy + Math.sin(a) * r1 * (1.5 + flash))
          ctx.stroke()
        }
      }

      // teleport arc + reticle
      if (active && !tele) {
        const hit = pick(s.px, s.py)
        if (hit) {
          const from = { x: 0.6, y: 0.75, z: 1.4 }
          ctx.setLineDash([4, 6])
          ctx.strokeStyle = 'rgba(255,255,255,0.75)'
          ctx.beginPath()
          let started = false
          for (let j = 0; j <= 30; j++) {
            const k = j / 30
            const p = proj({
              x: lerp(from.x, hit.x, k),
              y: lerp(from.y, hit.y, k) - Math.sin(k * Math.PI) * 0.9,
              z: lerp(from.z, hit.z, k),
            })
            if (!p) continue
            if (!started) ctx.moveTo(p.x, p.y)
            else ctx.lineTo(p.x, p.y)
            started = true
          }
          ctx.stroke()
          ctx.setLineDash([])
          ctx.strokeStyle = '#fff'
          poly(ctx, (a) => ({ x: hit.x + Math.cos(a) * 0.45, y: FLOOR, z: hit.z + Math.sin(a) * 0.45 }), 32)
        }
      }
    },
  }
}

/* ---------------------------------------------------------
   Animation — grab & throw, squash & stretch, onion skin
   --------------------------------------------------------- */
const animSketch = (s) => {
  const b = { x: 0, y: 0, vx: 0, vy: 0, sq: 0, sqv: 0 }
  let r = 14
  let ground = 0
  let grabbed = false
  let trail = []
  let acc = 0
  let rest = 0
  let lastP = { x: 0, y: 0, t: 0 }
  let pv = { x: 0, y: 0 }
  let frameN = 0

  const kick = (dir = Math.random() < 0.5 ? -1 : 1) => {
    b.vx = dir * s.w * (0.35 + Math.random() * 0.25)
    b.vy = -s.h * (1.6 + Math.random() * 0.4)
  }

  return {
    resize() {
      r = Math.max(10, Math.min(s.w, s.h) * 0.055)
      ground = s.h * 0.8
      if (!b.x) {
        b.x = s.w * 0.25
        b.y = ground - r
        kick(1)
      }
    },
    down() {
      if (s.touch) {
        kick(s.px < b.x ? 1 : -1)
        return
      }
      grabbed = true
      trail = []
      lastP = { x: s.px, y: s.py, t: performance.now() }
      pv = { x: 0, y: 0 }
    },
    move() {
      if (!grabbed) return
      const now = performance.now()
      const dt = Math.max(1, now - lastP.t) / 1000
      pv = { x: lerp(pv.x, (s.px - lastP.x) / dt, 0.5), y: lerp(pv.y, (s.py - lastP.y) / dt, 0.5) }
      lastP = { x: s.px, y: s.py, t: now }
    },
    up() {
      if (!grabbed) return
      grabbed = false
      const max = s.h * 5
      b.vx = clamp(pv.x, -max, max)
      b.vy = clamp(pv.y, -max, max)
    },
    frame(ctx, dt) {
      const g = s.h * 3.2
      if (grabbed) {
        const tx = clamp(s.px, r, s.w - r)
        const ty = clamp(s.py, r, ground - r)
        b.x = lerp(b.x, tx, 0.5)
        b.y = lerp(b.y, ty, 0.5)
        b.vx = 0
        b.vy = 0
      } else {
        b.vy += g * dt
        b.vx *= Math.pow(0.6, dt)
        b.x += b.vx * dt
        b.y += b.vy * dt
        if (b.y > ground - r) {
          b.y = ground - r
          if (b.vy > s.h * 0.3) b.sqv -= Math.min(14, b.vy / (s.h * 0.18))
          b.vy *= -0.74
          b.vx *= 0.9
        }
        if (b.y < r) {
          b.y = r
          b.vy = Math.abs(b.vy) * 0.6
        }
        if (b.x < r) {
          b.x = r
          b.vx = Math.abs(b.vx) * 0.8
        }
        if (b.x > s.w - r) {
          b.x = s.w - r
          b.vx = -Math.abs(b.vx) * 0.8
        }
      }
      // squash spring
      b.sqv += (-b.sq * 260 - b.sqv * 14) * dt
      b.sq += b.sqv * dt
      const settled = !grabbed && Math.abs(b.vy) < s.h * 0.35 && b.y >= ground - r - 1
      rest = settled ? rest + dt : 0
      if (rest > 0.9 && s.idle > 1.5) kick()

      // onion skin, sampled at 12 fps
      acc += dt
      if (acc > 1 / 12) {
        acc = 0
        frameN = (frameN + 1) % 24
        trail.push({ x: b.x, y: b.y })
        if (trail.length > 11) trail.shift()
      }

      // ground + shadow
      ctx.strokeStyle = 'rgba(255,255,255,0.25)'
      ctx.beginPath()
      ctx.moveTo(s.w * 0.05, ground)
      ctx.lineTo(s.w * 0.95, ground)
      ctx.stroke()
      const hgt = clamp((ground - r - b.y) / s.h, 0, 1)
      ctx.fillStyle = `rgba(255,255,255,${0.18 * (1 - hgt)})`
      ctx.beginPath()
      ctx.ellipse(b.x, ground + 3, r * (1.2 - hgt * 0.6), r * 0.22, 0, 0, Math.PI * 2)
      ctx.fill()

      trail.forEach((p, i) => {
        const a = (i + 1) / trail.length
        ctx.strokeStyle = `rgba(255,255,255,${0.08 + a * 0.22})`
        ctx.beginPath()
        ctx.arc(p.x, p.y, r, 0, Math.PI * 2)
        ctx.stroke()
      })

      // squash & stretch along velocity
      const sp = Math.hypot(b.vx, b.vy)
      const stretch = clamp(sp / (s.h * 9), 0, 0.35)
      const ang = Math.atan2(b.vy, b.vx)
      const sq = clamp(b.sq, -0.45, 0.45)
      ctx.save()
      ctx.translate(b.x, b.y)
      if (Math.abs(sq) > 0.02) {
        ctx.translate(0, r)
        ctx.scale(1 - sq * 0.9, 1 + sq)
        ctx.translate(0, -r)
      } else {
        ctx.rotate(ang)
        ctx.scale(1 + stretch, 1 - stretch * 0.6)
      }
      ctx.fillStyle = '#fff'
      ctx.beginPath()
      ctx.arc(0, 0, r, 0, Math.PI * 2)
      ctx.fill()
      ctx.restore()

      ctx.fillStyle = 'rgba(255,255,255,0.4)'
      ctx.font = MONO
      ctx.textAlign = 'right'
      ctx.fillText(`FRAME ${String(frameN + 1).padStart(2, '0')} / 24`, s.w - 20, 28)
      ctx.textAlign = 'left'
    },
  }
}

/* ---------------------------------------------------------
   Multimedia — a waveform you play with the pointer
   --------------------------------------------------------- */
const waveSketch = (s) => {
  const N = 64
  const amp = new Float32Array(N)
  const pulses = []
  let fx = 0.5
  let fy = 0.5
  return {
    down() {
      pulses.push({ x: s.px / s.w, t: 0 })
    },
    frame(ctx, dt) {
      const active = s.inside && !s.touch
      const tx = active ? s.px / s.w : 0.5 + Math.sin(s.t * 0.4) * 0.35
      const ty = active ? s.py / s.h : 0.5 + Math.sin(s.t * 0.27) * 0.2
      fx = lerp(fx, tx, 1 - Math.exp(-dt * 8))
      fy = lerp(fy, ty, 1 - Math.exp(-dt * 8))
      const freq = lerp(9, 1.5, fy)
      const pad = s.w * 0.08
      const gap = (s.w - pad * 2) / N
      const bw = Math.max(2, gap * 0.42)
      const mid = s.h * 0.5
      const maxH = s.h * 0.36

      for (let i = pulses.length - 1; i >= 0; i--) {
        pulses[i].t += dt
        if (pulses[i].t > 2) pulses.splice(i, 1)
      }

      for (let i = 0; i < N; i++) {
        const u = i / (N - 1)
        const base =
          0.18 +
          0.22 * Math.abs(Math.sin(u * freq + s.t * 3.1)) +
          0.12 * Math.abs(Math.sin(u * freq * 2.3 - s.t * 4.7))
        const near = Math.exp(-((u - fx) ** 2) / (2 * 0.09 ** 2)) * (active ? 0.75 : 0.45)
        let boost = 0
        pulses.forEach((p) => {
          const front = Math.abs(u - p.x) - p.t * 0.7
          boost += Math.exp(-(front ** 2) / (2 * 0.03 ** 2)) * Math.exp(-p.t * 1.6)
        })
        const target = clamp(base * (0.4 + near) + boost * 0.9, 0.03, 1)
        amp[i] = lerp(amp[i], target, 1 - Math.exp(-dt * 18))
        const h = amp[i] * maxH
        const x = pad + i * gap + (gap - bw) / 2
        ctx.fillStyle = `rgba(255,255,255,${0.35 + amp[i] * 0.65})`
        ctx.beginPath()
        if (ctx.roundRect) ctx.roundRect(x, mid - h, bw, h * 2, bw / 2)
        else ctx.rect(x, mid - h, bw, h * 2)
        ctx.fill()
      }

      // playhead
      const hx = pad + fx * (s.w - pad * 2)
      ctx.strokeStyle = 'rgba(255,255,255,0.35)'
      ctx.setLineDash([2, 5])
      ctx.beginPath()
      ctx.moveTo(hx, s.h * 0.08)
      ctx.lineTo(hx, s.h * 0.92)
      ctx.stroke()
      ctx.setLineDash([])
      ctx.fillStyle = 'rgba(255,255,255,0.55)'
      ctx.font = MONO
      const hz = Math.round(lerp(880, 110, fy))
      const right = hx > s.w - 90
      ctx.textAlign = right ? 'right' : 'left'
      ctx.fillText(`${hz} Hz`, hx + (right ? -8 : 8), s.h * 0.1)
      ctx.textAlign = 'left'
    },
  }
}

/* ---------------------------------------------------------
   Real-time — drag to orbit a wireframe scene
   --------------------------------------------------------- */
const PHI = (1 + Math.sqrt(5)) / 2
const ICO_V = [
  [-1, PHI, 0], [1, PHI, 0], [-1, -PHI, 0], [1, -PHI, 0],
  [0, -1, PHI], [0, 1, PHI], [0, -1, -PHI], [0, 1, -PHI],
  [PHI, 0, -1], [PHI, 0, 1], [-PHI, 0, -1], [-PHI, 0, 1],
].map(([x, y, z]) => [x / 1.9, y / 1.9, z / 1.9])
const ICO_E = []
for (let i = 0; i < 12; i++)
  for (let j = i + 1; j < 12; j++) {
    const d = Math.hypot(ICO_V[i][0] - ICO_V[j][0], ICO_V[i][1] - ICO_V[j][1], ICO_V[i][2] - ICO_V[j][2])
    if (Math.abs(d - 2 / 1.9) < 0.01) ICO_E.push([i, j])
  }
const CUBE_V = []
for (const x of [-1, 1]) for (const y of [-1, 1]) for (const z of [-1, 1]) CUBE_V.push([x, y, z])
const CUBE_E = []
for (let i = 0; i < 8; i++)
  for (let j = i + 1; j < 8; j++) {
    const d = CUBE_V[i].reduce((n, v, k) => n + (v !== CUBE_V[j][k] ? 1 : 0), 0)
    if (d === 1) CUBE_E.push([i, j])
  }
const SPHERE = Array.from({ length: 180 }, (_, i) => {
  const y = 1 - (i / 179) * 2
  const rr = Math.sqrt(1 - y * y)
  const th = i * 2.399963
  return [Math.cos(th) * rr * 1.9, y * 1.9, Math.sin(th) * rr * 1.9]
})

const rtSketch = (s) => {
  let rx = -0.4
  let ry = 0
  let vx = 0
  let vy = 0.5
  let last = null
  let fps = 60
  return {
    down() {
      last = { x: s.px, y: s.py }
      if (s.touch) vy += 6
    },
    move() {
      if (!s.down || s.touch || !last) return
      vy += (s.px - last.x) * 0.06
      vx += (s.py - last.y) * 0.06
      last = { x: s.px, y: s.py }
    },
    up() {
      last = null
    },
    frame(ctx, dt) {
      fps = lerp(fps, 1 / Math.max(dt, 0.001), 0.05)
      vy = lerp(vy, 0.5, 1 - Math.exp(-dt * 1.2))
      vx = lerp(vx, 0, 1 - Math.exp(-dt * 1.2))
      ry += vy * dt
      rx += vx * dt
      if (s.inside && !s.down && !s.touch) {
        rx = lerp(rx, -0.4 + (s.py / s.h - 0.5) * 0.8, 1 - Math.exp(-dt * 2))
      }
      const sc = Math.min(s.w, s.h) * 0.22
      const cx = s.w / 2
      const cy = s.h / 2
      const cX = Math.cos(rx)
      const sX = Math.sin(rx)
      const cY = Math.cos(ry)
      const sY = Math.sin(ry)
      const P = ([x, y, z], k = 1, spin = 0) => {
        if (spin) {
          const c = Math.cos(spin)
          const sn = Math.sin(spin)
          ;[x, z] = [x * c - z * sn, x * sn + z * c]
          ;[x, y] = [x * c - y * sn, x * sn + y * c]
        }
        x *= k
        y *= k
        z *= k
        const x1 = x * cY + z * sY
        const z1 = -x * sY + z * cY
        const y1 = y * cX - z1 * sX
        const z2 = y * sX + z1 * cX
        const persp = 4 / (4 + z2)
        return [cx + x1 * sc * persp, cy + y1 * sc * persp, z2]
      }
      const edges = (V, E, k, spin, base) => {
        const pts = V.map((v) => P(v, k, spin))
        E.forEach(([a, b]) => {
          const z = (pts[a][2] + pts[b][2]) / 2
          ctx.strokeStyle = `rgba(255,255,255,${base * (0.45 + (1 - (z + 2) / 4) * 0.55)})`
          ctx.beginPath()
          ctx.moveTo(pts[a][0], pts[a][1])
          ctx.lineTo(pts[b][0], pts[b][1])
          ctx.stroke()
        })
      }
      SPHERE.forEach((v) => {
        const [x, y, z] = P(v)
        const a = 0.15 + (1 - (z + 2) / 4) * 0.5
        ctx.fillStyle = `rgba(255,255,255,${a})`
        ctx.fillRect(x - 0.8, y - 0.8, 1.6, 1.6)
      })
      ctx.lineWidth = 1
      edges(CUBE_V, CUBE_E, 1, 0, 0.9)
      edges(ICO_V, ICO_E, 0.85, -s.t * 0.9, 0.7)

      ctx.fillStyle = 'rgba(255,255,255,0.4)'
      ctx.font = MONO
      ctx.textAlign = 'right'
      ctx.fillText(`${Math.round(fps)} FPS · ${ICO_E.length + CUBE_E.length} EDGES`, s.w - 20, 28)
      ctx.textAlign = 'left'
    },
  }
}

/* ---------------------------------------------------------
   AI — a small neural field that fires where you point
   --------------------------------------------------------- */
const aiSketch = (s) => {
  let nodes = []
  const pulses = []
  let auto = 0
  let rng = 7
  const rand = () => {
    rng = (rng * 16807) % 2147483647
    return rng / 2147483647
  }
  const fire = (n, e) => {
    if (!n || n.cool > 0 || e < 0.15) return
    n.a = Math.max(n.a, e)
    n.cool = 0.5
    n.nb.forEach((j) => pulses.push({ from: n, to: nodes[j], t: 0, e: e * 0.82 }))
  }
  const nearest = (x, y) => {
    let best = null
    let bd = Infinity
    nodes.forEach((n) => {
      const d = Math.hypot(n.x * s.w - x, n.y * s.h - y)
      if (d < bd) {
        bd = d
        best = n
      }
    })
    return [best, bd]
  }
  return {
    resize() {
      rng = 7
      pulses.length = 0
      const count = Math.round(clamp((s.w * s.h) / 4200, 40, 90))
      nodes = Array.from({ length: count }, () => ({
        x: 0.06 + rand() * 0.88,
        y: 0.08 + rand() * 0.84,
        p: rand() * 6.28,
        a: 0,
        cool: 0,
        nb: [],
      }))
      nodes.forEach((n, i) => {
        n.nb = nodes
          .map((m, j) => [j, Math.hypot((m.x - n.x) * s.w, (m.y - n.y) * s.h)])
          .filter(([j]) => j !== i)
          .sort((a, b) => a[1] - b[1])
          .slice(0, 3)
          .map(([j]) => j)
      })
    },
    down() {
      const [n] = nearest(s.px, s.py)
      if (n) {
        n.cool = 0
        fire(n, 1)
      }
    },
    frame(ctx, dt) {
      auto += dt
      if (s.inside && !s.touch) {
        const [n, d] = nearest(s.px, s.py)
        if (n && d < Math.min(s.w, s.h) * 0.12) fire(n, 0.75)
      } else if (auto > 1.1) {
        auto = 0
        fire(nodes[Math.floor(rand() * nodes.length)], 0.8)
      }

      const pos = (n) => [n.x * s.w + Math.sin(s.t * 0.6 + n.p) * 4, n.y * s.h + Math.cos(s.t * 0.5 + n.p) * 4]

      ctx.lineWidth = 1
      nodes.forEach((n) => {
        const [x, y] = pos(n)
        n.nb.forEach((j) => {
          const m = nodes[j]
          const [x2, y2] = pos(m)
          ctx.strokeStyle = `rgba(255,255,255,${0.07 + Math.max(n.a, m.a) * 0.3})`
          ctx.beginPath()
          ctx.moveTo(x, y)
          ctx.lineTo(x2, y2)
          ctx.stroke()
        })
      })

      for (let i = pulses.length - 1; i >= 0; i--) {
        const p = pulses[i]
        p.t += dt / 0.38
        if (p.t >= 1) {
          pulses.splice(i, 1)
          fire(p.to, p.e)
          continue
        }
        const [x1, y1] = pos(p.from)
        const [x2, y2] = pos(p.to)
        ctx.fillStyle = `rgba(255,255,255,${0.4 + p.e * 0.6})`
        ctx.beginPath()
        ctx.arc(lerp(x1, x2, p.t), lerp(y1, y2, p.t), 1.6 + p.e * 1.4, 0, Math.PI * 2)
        ctx.fill()
      }

      nodes.forEach((n) => {
        n.a = Math.max(0, n.a - dt * 1.4)
        n.cool = Math.max(0, n.cool - dt)
        const [x, y] = pos(n)
        if (n.a > 0.05) {
          ctx.fillStyle = `rgba(255,255,255,${n.a * 0.18})`
          ctx.beginPath()
          ctx.arc(x, y, 6 + n.a * 14, 0, Math.PI * 2)
          ctx.fill()
        }
        ctx.fillStyle = `rgba(255,255,255,${0.35 + n.a * 0.65})`
        ctx.beginPath()
        ctx.arc(x, y, 1.8 + n.a * 2.2, 0, Math.PI * 2)
        ctx.fill()
      })
    },
  }
}

export const XRVisual = () => (
  <CanvasVisual sketch={xrSketch} cursor="Teleport" tag="guardati intorno · clicca per teletrasportarti" touchTag="tocca il pavimento per teletrasportarti" />
)
export const AnimationVisual = () => (
  <CanvasVisual sketch={animSketch} cursor="Lancia" tag="afferra e lancia · squash & stretch" touchTag="tocca per lanciare la palla" />
)
export const MultimediaVisual = () => (
  <CanvasVisual sketch={waveSketch} cursor="Play" tag="suona col mouse · clicca per un impulso" touchTag="tocca per mandare un impulso" />
)
export const RealtimeVisual = () => (
  <CanvasVisual sketch={rtSketch} cursor="Orbita" tag="trascina per orbitare · real-time" touchTag="tocca per farla girare" />
)
export const AIVisual = () => (
  <CanvasVisual sketch={aiSketch} cursor="Attiva" tag="passa sopra per attivare la rete" touchTag="tocca per attivare la rete" />
)
