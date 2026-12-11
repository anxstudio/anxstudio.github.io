import React, { useEffect, useLayoutEffect, useRef, useState } from 'react'
import { motion, useMotionValue, useScroll, useSpring, useTransform } from 'framer-motion'
import { AIVisual, AnimationVisual, MultimediaVisual, RealtimeVisual, XRVisual } from './Visuals'

const AREAS = [
  {
    title: 'Extended Reality',
    short: 'XR',
    desc: 'Esperienze VR, AR e mixed reality. Ambienti immersivi, interazione spaziale e WebXR per portare il pubblico dentro la storia, non davanti a uno schermo.',
    tags: ['VR', 'AR', 'Mixed Reality', 'WebXR', 'Spatial UX'],
    Visual: XRVisual,
  },
  {
    title: 'Animation',
    short: 'ANIM',
    desc: 'Animazione 3D e 2D, motion design, stop motion e character animation. Studiamo il movimento come linguaggio: tempo, peso, ritmo, emozione.',
    tags: ['3D', '2D', 'Stop motion', 'Motion design', 'VFX'],
    Visual: AnimationVisual,
  },
  {
    title: 'Multimedia & Installations',
    short: 'MM',
    desc: 'Installazioni interattive, videomapping, sound design e spatial audio: spazi fisici che reagiscono a chi li attraversa.',
    tags: ['Installazioni', 'Projection mapping', 'Sound design', 'Spatial audio'],
    Visual: MultimediaVisual,
  },
  {
    title: 'Real-time & Creative Coding',
    short: 'RT',
    desc: 'Motori real-time, shader, sistemi particellari e generativi. Prototipi rapidi per testare un’idea nel momento stesso in cui nasce.',
    tags: ['Real-time 3D', 'Shaders', 'Particles', 'Generative'],
    Visual: RealtimeVisual,
  },
  {
    title: 'AI & Data Storytelling',
    short: 'AI',
    desc: 'Intelligenza artificiale e dati come materiali creativi: nuovi workflow per immagine, suono e narrazione, con l’autore sempre al centro.',
    tags: ['AI', 'Generative media', 'Data viz', 'Pipelines'],
    Visual: AIVisual,
  },
]

const Card = ({ area, index, progress, total }) => {
  const { Visual } = area
  // each card zooms gently as it passes the centre
  const center = (index + 1) / (total + 1)
  const scale = useTransform(progress, [center - 0.3, center, center + 0.3], [0.92, 1, 0.92])
  return (
    <motion.article className="r-card" style={{ scale }}>
      <div className="r-card-text">
        <div className="r-card-top mono">
          <span>{String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}</span>
          <span className="dim">R&amp;D · {area.short}</span>
        </div>
        <div>
          <span className="r-card-num" aria-hidden="true">
            {String(index + 1).padStart(2, '0')}
          </span>
          <h3 className="r-card-title">{area.title}</h3>
          <p className="r-card-desc">{area.desc}</p>
          <ul className="r-card-tags">
            {area.tags.map((t) => (
              <li key={t}>{t}</li>
            ))}
          </ul>
        </div>
      </div>
      <div className="r-card-visual">
        <Visual />
      </div>
    </motion.article>
  )
}

const Research = () => {
  const sectionRef = useRef(null)
  const trackRef = useRef(null)
  const [dist, setDist] = useState(0)
  const distMV = useMotionValue(0)

  useLayoutEffect(() => {
    const measure = () => {
      const d = Math.max(0, trackRef.current.scrollWidth - window.innerWidth)
      setDist(d)
      distMV.set(d)
    }
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(trackRef.current)
    window.addEventListener('resize', measure)
    return () => {
      ro.disconnect()
      window.removeEventListener('resize', measure)
    }
  }, [distMV])

  // Touch screens: one vertical swipe = one card, centred.
  useEffect(() => {
    if (!window.matchMedia('(hover: none) and (pointer: coarse)').matches) return
    const section = sectionRef.current
    const track = trackRef.current

    const bounds = () => {
      const top = section.getBoundingClientRect().top + window.scrollY
      return { top, end: top + section.offsetHeight - window.innerHeight }
    }
    // scroll positions where the intro, each card and the outro sit in place
    const snaps = () => {
      const { top, end } = bounds()
      const d = Math.max(1, track.scrollWidth - window.innerWidth)
      const pts = [top]
      track.querySelectorAll('.r-card').forEach((c) => {
        const p = (c.offsetLeft + c.offsetWidth / 2 - window.innerWidth / 2) / d
        pts.push(top + Math.min(1, Math.max(0, p)) * (end - top))
      })
      pts.push(end)
      return pts
    }

    // Own animation: Lenis stops its own scroll animations on touchend.
    let animating = false
    let raf = 0
    const stop = () => {
      cancelAnimationFrame(raf)
      animating = false
    }
    const go = (y) => {
      stop()
      animating = true
      const from = window.scrollY
      const max = document.documentElement.scrollHeight - window.innerHeight
      const to = Math.max(0, Math.min(max, y))
      const t0 = performance.now()
      const step = (now) => {
        const k = Math.min(1, (now - t0) / 750)
        const e = 1 - Math.pow(1 - k, 4)
        window.scrollTo(0, from + (to - from) * e)
        if (k < 1) raf = requestAnimationFrame(step)
        else animating = false
      }
      raf = requestAnimationFrame(step)
    }

    let touching = false
    let capture = false
    let startY = 0
    let lastY = 0
    let prevScroll = window.scrollY

    const onStart = (e) => {
      stop()
      touching = true
      lockY = null
      startY = lastY = e.touches[0].clientY
      const { top, end } = bounds()
      const y = window.scrollY
      capture = y >= top - 2 && y <= end + 2
    }
    const onMove = (e) => {
      lastY = e.touches[0].clientY
      if (capture && e.cancelable) e.preventDefault()
    }
    const onEnd = () => {
      touching = false
      if (!capture) return
      capture = false
      const dy = startY - lastY
      if (Math.abs(dy) < 24) return
      const pts = snaps()
      const y = window.scrollY
      let i = 0
      pts.forEach((p, k) => {
        if (Math.abs(p - y) < Math.abs(pts[i] - y)) i = k
      })
      const next = i + (dy > 0 ? 1 : -1)
      const { top, end } = bounds()
      if (next < 0) go(top - window.innerHeight * 0.75)
      else if (next >= pts.length) go(end + window.innerHeight * 0.75)
      else go(pts[next])
    }
    // momentum from outside stops at the section edge instead of flying through
    let lockY = null
    let lockUntil = 0
    const onScroll = () => {
      const y = window.scrollY
      if (!touching && !animating && window.__lenis?.isScrolling !== 'smooth') {
        const { top, end } = bounds()
        const now = performance.now()
        if (lockY !== null && now < lockUntil) {
          // swallow the rest of the fling
          if (Math.abs(y - lockY) > 1) window.scrollTo(0, lockY)
        } else if (prevScroll < top && y > top) {
          lockY = top
          lockUntil = now + 600
          window.scrollTo(0, top)
        } else if (prevScroll > end && y < end) {
          lockY = end
          lockUntil = now + 600
          window.scrollTo(0, end)
        }
      }
      prevScroll = window.scrollY
    }

    window.addEventListener('touchstart', onStart, { passive: true })
    window.addEventListener('touchmove', onMove, { passive: false })
    window.addEventListener('touchend', onEnd)
    window.addEventListener('touchcancel', onEnd)
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => {
      stop()
      window.removeEventListener('touchstart', onStart)
      window.removeEventListener('touchmove', onMove)
      window.removeEventListener('touchend', onEnd)
      window.removeEventListener('touchcancel', onEnd)
      window.removeEventListener('scroll', onScroll)
    }
  }, [])

  const { scrollYProgress } = useScroll({ target: sectionRef, offset: ['start start', 'end end'] })
  const smooth = useSpring(scrollYProgress, { stiffness: 90, damping: 24, mass: 0.4 })
  const x = useTransform([smooth, distMV], ([p, d]) => -p * d)
  const bar = useTransform(scrollYProgress, [0, 1], [0, 1])

  return (
    <section
      id="research"
      className="research"
      ref={sectionRef}
      style={{ height: `calc(100vh + ${dist}px)` }}
    >
      <div className="research-sticky">
        <motion.div className="research-track" ref={trackRef} style={{ x }}>
          <div className="research-intro">
            <p className="section-label">
              <span className="section-label-n">02</span>
              <span className="section-label-line" />
              <span>Research areas</span>
            </p>
            <h2 className="display">
              Cinque
              <br />
              <span className="t-outline">territori</span>
              <br />
              di ricerca.
            </h2>
            <p className="research-intro-p">
              Lavoriamo dove tecnologia e linguaggio visivo si incontrano. Ogni area è un
              cantiere aperto: studiamo, prototipiamo, rompiamo e ricostruiamo.
            </p>
            <p className="mono dim research-hint">Continua a scorrere →</p>
          </div>

          {AREAS.map((a, i) => (
            <Card key={a.title} area={a} index={i} total={AREAS.length} progress={scrollYProgress} />
          ))}

          <div className="research-outro">
            <p className="display-sm">
              E tutto ciò che
              <br />
              <em>ancora non ha un nome.</em>
            </p>
          </div>
        </motion.div>

        <div className="research-progress container">
          <motion.span style={{ scaleX: bar }} />
        </div>
      </div>
    </section>
  )
}

export default Research
