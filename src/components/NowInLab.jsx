import React from 'react'
import { motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion'
import { FadeIn, RevealLines, SectionLabel } from './ui'
import { EASE } from '../utils/motion'

// Teasers for the new, still unannounced projects.
const SLOTS = [
  { code: 'R&D—01', area: 'Extended Reality', bars: [62, 38] },
  { code: 'R&D—02', area: 'Animation', bars: [44, 56] },
  { code: 'R&D—03', area: 'Multimedia', bars: [70, 24] },
]

const TiltCard = ({ slot, index }) => {
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const mx = useMotionValue(50)
  const my = useMotionValue(50)
  const srx = useSpring(rx, { stiffness: 150, damping: 15 })
  const sry = useSpring(ry, { stiffness: 150, damping: 15 })
  const glare = useMotionTemplate`radial-gradient(circle at ${mx}% ${my}%, rgba(255,255,255,.16), transparent 55%)`

  const move = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    ry.set((px - 0.5) * 14)
    rx.set(-(py - 0.5) * 14)
    mx.set(px * 100)
    my.set(py * 100)
  }
  const leave = () => {
    rx.set(0)
    ry.set(0)
  }

  return (
    <motion.article
      className="lab-card"
      data-cursor="Soon"
      style={{ rotateX: srx, rotateY: sry }}
      onPointerMove={move}
      onPointerLeave={leave}
      initial={{ opacity: 0, y: 80 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1.1, ease: EASE, delay: index * 0.12 }}
    >
      <div className="lab-card-media" aria-hidden="true">
        <span className="blob b1" />
        <span className="blob b2" />
        <span className="blob b3" />
        <span className="scan" />
      </div>
      <motion.div className="lab-card-glare" style={{ background: glare }} aria-hidden="true" />
      <div className="lab-card-body">
        <div className="lab-card-top mono">
          <span>{slot.code}</span>
          <span className="status">
            <span className="pulse-dot" /> In sviluppo
          </span>
        </div>
        <div>
          <p className="mono dim">{slot.area}</p>
          <div className="redacted" aria-label="Titolo riservato">
            {slot.bars.map((b, i) => (
              <span key={i} style={{ width: `${b}%` }} />
            ))}
          </div>
          <p className="lab-card-note">Progetto riservato · reveal in arrivo</p>
        </div>
      </div>
    </motion.article>
  )
}

const NowInLab = () => (
  <section id="now" className="now section">
    <div className="container">
      <div className="now-head">
        <div>
          <SectionLabel n="04" label="Now in the lab" />
          <RevealLines
            as="h2"
            className="display"
            inView
            lines={['Nuovi progetti', <span className="t-outline">in incubazione.</span>]}
          />
        </div>
        <FadeIn className="now-intro" delay={0.2}>
          <p>
            Il lab ha preso una nuova direzione. Stiamo lavorando a progetti inediti tra XR,
            animazione e multimedia: ancora sotto riserbo, presto qui.
          </p>
        </FadeIn>
      </div>

      <div className="lab-grid">
        {SLOTS.map((s, i) => (
          <TiltCard key={s.code} slot={s} index={i} />
        ))}
      </div>
    </div>
  </section>
)

export default NowInLab
