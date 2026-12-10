import React, { useLayoutEffect, useRef, useState } from 'react'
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
