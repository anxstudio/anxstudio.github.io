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

const CardContent = ({ area, index, total }) => {
  const { Visual } = area
  return (
    <>
      <div className="r-card-text">
        <div className="r-card-top mono">
          <span>
            {String(index + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
          </span>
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
    </>
  )
}

const PinnedCard = ({ area, index, progress, total }) => {
  // each card zooms gently as it passes the centre
  const center = (index + 1) / (total + 1)
  const scale = useTransform(progress, [center - 0.3, center, center + 0.3], [0.92, 1, 0.92])
  return (
    <motion.article className="r-card" style={{ scale }}>
      <CardContent area={area} index={index} total={total} />
    </motion.article>
  )
}

const Intro = ({ hint }) => (
  <>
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
      Lavoriamo dove tecnologia e linguaggio visivo si incontrano. Ogni area è un cantiere
      aperto: studiamo, prototipiamo, rompiamo e ricostruiamo.
    </p>
    {hint && <p className="mono dim research-hint">{hint}</p>}
  </>
)

// Desktop: vertical scroll drives a pinned horizontal track.
const ResearchPinned = () => {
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
            <Intro hint="Continua a scorrere →" />
          </div>

          {AREAS.map((a, i) => (
            <PinnedCard key={a.title} area={a} index={i} total={AREAS.length} progress={scrollYProgress} />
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

// Touch screens: the page scrolls normally, the cards are a native swipe carousel.
const ResearchCarousel = () => {
  const railRef = useRef(null)
  const [active, setActive] = useState(0)
  const [swiped, setSwiped] = useState(false)

  const onScroll = () => {
    const rail = railRef.current
    const cards = rail.querySelectorAll('.r-card')
    const mid = rail.scrollLeft + rail.clientWidth / 2
    let best = 0
    cards.forEach((c, i) => {
      const cm = c.offsetLeft + c.offsetWidth / 2
      if (Math.abs(cm - mid) < Math.abs(cards[best].offsetLeft + cards[best].offsetWidth / 2 - mid)) best = i
    })
    setActive(best)
    if (rail.scrollLeft > 20) setSwiped(true)
  }

  const goTo = (i) => {
    const rail = railRef.current
    const c = rail.querySelectorAll('.r-card')[i]
    if (!c) return
    rail.scrollTo({ left: c.offsetLeft + c.offsetWidth / 2 - rail.clientWidth / 2, behavior: 'smooth' })
  }

  return (
    <section id="research" className="research research--carousel section">
      <div className="container">
        <Intro />
      </div>

      <div className="r-carousel-head container mono">
        <span>
          {String(active + 1).padStart(2, '0')} / {String(AREAS.length).padStart(2, '0')}
        </span>
        <span className={`r-swipe-hint ${swiped ? 'is-hidden' : ''}`}>
          Scorri di lato <span aria-hidden="true">→</span>
        </span>
      </div>

      <div className="r-carousel" ref={railRef} onScroll={onScroll}>
        {AREAS.map((a, i) => (
          <article className="r-card" key={a.title}>
            <CardContent area={a} index={i} total={AREAS.length} />
          </article>
        ))}
      </div>

      <div className="r-dots container">
        {AREAS.map((a, i) => (
          <button
            key={a.title}
            className={i === active ? 'is-active' : ''}
            onClick={() => goTo(i)}
            aria-label={`Vai a ${a.title}`}
          >
            <span />
          </button>
        ))}
      </div>
    </section>
  )
}

const useTouchLayout = () => {
  const query = '(hover: none) and (pointer: coarse)'
  const [touch, setTouch] = useState(() => typeof window !== 'undefined' && window.matchMedia(query).matches)
  useEffect(() => {
    const mq = window.matchMedia(query)
    const on = () => setTouch(mq.matches)
    mq.addEventListener('change', on)
    return () => mq.removeEventListener('change', on)
  }, [])
  return touch
}

const Research = () => (useTouchLayout() ? <ResearchCarousel /> : <ResearchPinned />)

export default Research
