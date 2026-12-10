import React, { useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll } from 'framer-motion'
import { RevealLines, SectionLabel } from './ui'
import { EASE } from '../utils/motion'

const STEPS = [
  {
    k: 'Explore',
    t: 'Ricerca',
    d: 'Analizziamo il contesto, studiamo reference, tecnologie e linguaggi. Ogni progetto parte da una domanda, non da una risposta.',
  },
  {
    k: 'Prototype',
    t: 'Prototipazione',
    d: 'Proof of concept rapidi, test di interazione e look development. Sbagliamo presto, per arrivare prima.',
  },
  {
    k: 'Build',
    t: 'Sviluppo',
    d: 'Pipeline di produzione, ottimizzazione real-time, animazione e sound: il prototipo diventa esperienza.',
  },
  {
    k: 'Release',
    t: 'Rilascio',
    d: 'Visori, web, installazioni, schermi. Documentiamo ciò che impariamo e lo riportiamo dentro il lab.',
  },
]

const Method = () => {
  const [active, setActive] = useState(0)
  const listRef = useRef(null)
  const { scrollYProgress } = useScroll({ target: listRef, offset: ['start 60%', 'end 60%'] })

  return (
    <section id="method" className="method section">
      <div className="container method-grid">
        <div className="method-left">
          <SectionLabel n="03" label="Method" />
          <RevealLines
            as="h2"
            className="display"
            inView
            lines={['Dalla domanda', <span className="t-outline">all’esperienza.</span>]}
          />
          <div className="method-counter" aria-hidden="true">
            <AnimatePresence mode="popLayout" initial={false}>
              <motion.span
                key={active}
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                exit={{ y: '-100%', opacity: 0 }}
                transition={{ duration: 0.6, ease: EASE }}
              >
                0{active + 1}
              </motion.span>
            </AnimatePresence>
            <small className="mono">/ 04 — {STEPS[active].k}</small>
          </div>
        </div>

        <div className="method-list" ref={listRef}>
          <div className="method-rail">
            <motion.span style={{ scaleY: scrollYProgress }} />
          </div>
          {STEPS.map((s, i) => (
            <motion.div
              key={s.k}
              className={`method-step ${active === i ? 'is-active' : ''}`}
              onViewportEnter={() => setActive(i)}
              viewport={{ amount: 0.6 }}
              initial={{ opacity: 0, x: 40 }}
              whileInView={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.9, ease: EASE }}
            >
              <span className="method-dot" />
              <p className="mono dim">
                0{i + 1} — {s.k}
              </p>
              <h3>{s.t}</h3>
              <p className="method-desc">{s.d}</p>
            </motion.div>
          ))}
        </div>
      </div>
    </section>
  )
}

export default Method
