import React, { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { FadeIn, Magnetic, RevealLines, SectionLabel } from './ui'

const EMAIL = 'anxstudio.digitallab@gmail.com'

const Contact = () => {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end end'] })
  const scale = useTransform(scrollYProgress, [0, 1], [0.6, 1.25])
  const opacity = useTransform(scrollYProgress, [0, 0.6], [0, 0.6])

  return (
    <section id="contact" className="contact section" ref={ref}>
      <motion.div className="contact-glow" style={{ scale, opacity }} aria-hidden="true" />
      <div className="container contact-inner">
        <SectionLabel n="06" label="Contact" />
        <RevealLines
          as="h2"
          className="contact-title"
          inView
          lines={['Let’s build', <span className="t-outline">what’s next.</span>]}
        />
        <div className="contact-row">
          <FadeIn className="contact-copy">
            <p>
              Collaborazioni, ricerca, produzioni, residenze. Se hai un progetto che ha bisogno
              di sperimentazione — o un’idea che non sai ancora come realizzare — parliamone.
            </p>
            <a className="contact-email" href={`mailto:${EMAIL}`} data-cursor="Write">
              {EMAIL}
            </a>
          </FadeIn>
          <Magnetic strength={0.4}>
            <a className="contact-orb" href={`mailto:${EMAIL}`} aria-label="Scrivici una email">
              <span>Scrivici</span>
              <ArrowUpRight size={22} />
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  )
}

export default Contact
