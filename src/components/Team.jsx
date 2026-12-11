import React, { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Github, Globe2, Instagram, Linkedin } from 'lucide-react'
import { RevealLines, SectionLabel } from './ui'
import { EASE } from '../utils/motion'

const TEAM = [
  {
    first: 'Alice',
    last: 'Cavasino',
    role: 'Cinema and Digital Media Engineer',
    claim: 'Creativity with digital approach',
    background: [
      'Research Fellow · Politecnico di Torino',
      'MSc Cinema & Media Engineering · Politecnico di Torino',
      'Immersive media · University of Plymouth',
    ],
    details: ['VR & XR', 'Direzione della fotografia', '3D & projection mapping'],
    links: {
      portfolio: 'https://alicecavasinoportfolio.wordpress.com/',
      instagram: 'https://instagram.com/alice_cavasino_',
      linkedin: 'https://www.linkedin.com/in/alice-cavasino-086a52260/',
    },
  },
  {
    first: 'Alex',
    last: 'Argese',
    role: 'Data Science & Cinema and Digital Media Engineer',
    claim: 'Digital approach with creativity',
    background: [
      'Research Fellow, AI & Immersive Technologies · Politecnico di Torino',
      'R&D Engineer · INRIA',
      'MSc Data Science Engineering · EURECOM',
      'MSc Cinema & Media Engineering · Politecnico di Torino',
    ],
    details: ['AI & data storytelling', 'Immersive media', 'Creative coding'],
    links: {
      portfolio: 'https://alexargese.github.io/',
      instagram: 'https://instagram.com/alex_argese',
      github: 'https://github.com/AlexArgese',
      linkedin: 'https://www.linkedin.com/in/alex-argese-870228276/',
    },
  },
]

const ICONS = {
  portfolio: [Globe2, 'Portfolio'],
  instagram: [Instagram, 'Instagram'],
  github: [Github, 'GitHub'],
  linkedin: [Linkedin, 'LinkedIn'],
}

const Member = ({ m, index }) => {
  const ref = useRef(null)
  const { scrollYProgress } = useScroll({ target: ref, offset: ['start end', 'end start'] })
  const cardY = useTransform(scrollYProgress, [0, 1], [index ? 60 : 0, index ? -60 : 0])

  return (
    <motion.article
      className="member"
      ref={ref}
      style={{ y: cardY }}
      initial={{ opacity: 0, clipPath: 'inset(0% 0% 100% 0% round 28px)' }}
      whileInView={{ opacity: 1, clipPath: 'inset(0% 0% 0% 0% round 28px)' }}
      viewport={{ once: true, margin: '0px 0px -12% 0px' }}
      transition={{ duration: 1.3, ease: EASE, delay: index * 0.1 }}
    >
      <div className="member-top mono">
        <span>0{index + 1}</span>
        <span className="dim">Co-founder</span>
      </div>
      <h3 className="member-name">
        <span>{m.first}</span>
        <span className="t-outline">{m.last}</span>
      </h3>
      <p className="member-role">{m.role}</p>
      <p className="member-claim mono">“{m.claim}”</p>
      <ul className="member-bg">
        {m.background.map((b) => (
          <li key={b}>{b}</li>
        ))}
      </ul>
      <ul className="member-tags">
        {m.details.map((d) => (
          <li key={d}>{d}</li>
        ))}
      </ul>
      <div className="member-links">
        {Object.entries(m.links).map(([k, href]) => {
          const [Icon, label] = ICONS[k]
          return (
            <a
              key={k}
              href={href}
              target="_blank"
              rel="noreferrer"
              aria-label={`${m.first} ${m.last} — ${label}`}
              data-cursor={label}
            >
              <Icon size={17} />
            </a>
          )
        })}
      </div>
    </motion.article>
  )
}

const Team = () => (
  <section id="team" className="team section">
    <div className="container">
      <SectionLabel n="05" label="Team" />
      <RevealLines
        as="h2"
        className="display"
        inView
        lines={['Due menti,', <span className="t-outline">un solo lab.</span>]}
      />
      <p className="team-intro">
        Ingegneria del cinema e dei media digitali, data science e direzione visiva: due
        prospettive complementari, la stessa ossessione per ciò che viene dopo.
      </p>
      <div className="team-grid">
        {TEAM.map((m, i) => (
          <Member key={m.last} m={m} index={i} />
        ))}
      </div>
    </div>
  </section>
)

export default Team
