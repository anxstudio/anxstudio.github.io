import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion'
import { ArrowDownRight } from 'lucide-react'
import ParticleLogo from './ParticleLogo'
import { Magnetic, RevealLines } from './ui'
import { EASE, scrollToId } from '../utils/motion'

const WORDS = ['Extended Reality', 'Animazione 3D', 'Multimedia', 'Real-time 3D', 'Installazioni interattive']

const INDEX = [
  ['01', 'XR / VR / AR'],
  ['02', 'Animation'],
  ['03', 'Multimedia'],
]

const Hero = ({ ready }) => {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start start', 'end start'] })
  const y = useTransform(scrollYProgress, [0, 1], [0, -180])
  const opacity = useTransform(scrollYProgress, [0, 0.55], [1, 0])
  const blur = useTransform(scrollYProgress, [0, 0.6], ['blur(0px)', 'blur(10px)'])
  const [i, setI] = useState(0)

  useEffect(() => {
    if (!ready) return
    const id = setInterval(() => setI((v) => (v + 1) % WORDS.length), 2400)
    return () => clearInterval(id)
  }, [ready])

  const fade = (delay) => ({
    initial: { opacity: 0, y: 24 },
    animate: ready ? { opacity: 1, y: 0 } : { opacity: 0, y: 24 },
    transition: { duration: 1.1, ease: EASE, delay },
  })

  return (
    <section id="home" className="hero" ref={ref}>
      <ParticleLogo progress={scrollYProgress} active={ready} />
      <div className="hero-vignette" aria-hidden="true" />

      <motion.div className="hero-content container" style={{ y, opacity, filter: blur }}>
        <motion.p className="eyebrow" {...fade(0.15)}>
          <span className="pulse-dot" /> ANX Studio · Research &amp; Development
        </motion.p>

        <RevealLines
          as="h1"
          className="hero-title"
          active={ready}
          delay={0.25}
          lines={[
            <span className="t-thin">Digital</span>,
            <>
              R&amp;D <span className="t-outline">Lab</span>
            </>,
          ]}
        />

        <motion.div className="hero-rotator" {...fade(0.75)}>
          <span className="mono">Ricerca e sviluppo in</span>
          <span className="rotator-window">
            <AnimatePresence mode="wait" initial={false}>
              <motion.span
                key={WORDS[i]}
                className="rotator-word"
                initial={{ y: '100%', opacity: 0 }}
                animate={{ y: '0%', opacity: 1 }}
                exit={{ y: '-100%', opacity: 0 }}
                transition={{ duration: 0.5, ease: EASE }}
              >
                {WORDS[i]}
              </motion.span>
            </AnimatePresence>
          </span>
        </motion.div>

        <motion.p className="hero-lead" {...fade(0.95)}>
          ANX Studio è un laboratorio digitale che sperimenta, prototipa e sviluppa nuovi
          linguaggi per l’immagine in movimento: realtà estesa, animazione e media interattivi.
        </motion.p>

        <motion.div className="hero-ctas" {...fade(1.1)}>
          <Magnetic>
            <button className="btn btn-solid" onClick={() => scrollToId('research')}>
              Esplora il lab <ArrowDownRight size={16} />
            </button>
          </Magnetic>
          <Magnetic>
            <button className="btn btn-ghost" onClick={() => scrollToId('contact')}>
              Collabora con noi
            </button>
          </Magnetic>
        </motion.div>
      </motion.div>

      <motion.div className="hero-bottom container" style={{ opacity }}>
        <motion.button
          className="scroll-cue"
          onClick={() => scrollToId('lab')}
          data-cursor="Scroll"
          {...fade(1.3)}
        >
          <span className="scroll-cue-line" />
          <span className="mono">Scroll to explore</span>
        </motion.button>
        <motion.ul className="hero-index" {...fade(1.4)}>
          {INDEX.map(([n, l]) => (
            <li key={n}>
              <span className="mono dim">{n}</span> {l}
            </li>
          ))}
        </motion.ul>
      </motion.div>
    </section>
  )
}

export default Hero
