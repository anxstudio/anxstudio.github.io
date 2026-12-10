import React, { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import LogoMark from './LogoMark'
import { SectionLabel } from './ui'

// *word* = emphasised
const TEXT =
  'Non ci limitiamo a produrre contenuti. Facciamo *ricerca.* Esploriamo tecnologie emergenti, le smontiamo, le ricombiniamo e le trasformiamo in *nuovi linguaggi* per l’immagine: realtà estesa, animazione, esperienze multimediali. Prototipi oggi, *standard di domani.*'

const parse = (text) => {
  let em = false
  return text.split(' ').map((raw) => {
    let s = raw
    if (s.startsWith('*')) {
      em = true
      s = s.slice(1)
    }
    const isEm = em
    if (s.includes('*')) {
      s = s.replace('*', '')
      em = false
    }
    return { s, em: isEm }
  })
}

const WORDS = parse(TEXT)

const Word = ({ children, progress, range, em }) => {
  const opacity = useTransform(progress, range, [0.1, 1])
  const y = useTransform(progress, range, [8, 0])
  return (
    <motion.span className={`mw ${em ? 'em' : ''}`} style={{ opacity, y }}>
      {children}
    </motion.span>
  )
}

const Manifesto = () => {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end end'] })
  const rotate = useTransform(scrollYProgress, [0, 1], [-12, 12])
  const scale = useTransform(scrollYProgress, [0, 1], [0.85, 1.15])
  const n = WORDS.length

  return (
    <section id="lab" className="manifesto" ref={ref}>
      <div className="manifesto-sticky">
        <motion.div className="manifesto-bg" style={{ rotate, scale }} aria-hidden="true">
          <LogoMark strokeWidth={1} />
        </motion.div>
        <div className="container manifesto-inner">
          <SectionLabel n="01" label="Manifesto" />
          <p className="manifesto-text">
            {WORDS.map((w, i) => {
              const start = (i / n) * 0.85
              return (
                <Word key={i} progress={scrollYProgress} range={[start, start + 0.12]} em={w.em}>
                  {w.s}
                </Word>
              )
            })}
          </p>
          <div className="manifesto-foot mono">
            <span>Digital lab</span>
            <span>→ Research</span>
            <span>→ Prototype</span>
            <span>→ Experience</span>
          </div>
        </div>
      </div>
    </section>
  )
}

export default Manifesto
