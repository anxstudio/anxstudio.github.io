import React, { useRef } from 'react'
import { motion, useScroll, useTransform } from 'framer-motion'
import { Github, Globe2, Instagram, Linkedin } from 'lucide-react'
import alex from '../assets/alex.png'
import alice from '../assets/alice.png'
import { RevealLines, SectionLabel } from './ui'
import { EASE } from '../utils/motion'

const TEAM = [
  {
    name: 'Alice Cavasino',
    role: 'Cinema and Digital Media Engineer',
    claim: 'Creativity with digital approach',
    details: ['Visual storytelling', 'VR & XR', 'Photography'],
    img: alice,
    links: {
      portfolio: 'https://alicecavasinoportfolio.wordpress.com/',
      instagram: 'https://instagram.com/alice_cavasino_',
      linkedin: 'https://www.linkedin.com/in/alice-cavasino-086a52260/',
    },
  },
  {
    name: 'Alex Argese',
    role: 'Data Science & Cinema and Digital Media Engineer',
    claim: 'Digital approach with creativity',
    details: ['Data storytelling', 'Immersive media', 'Creative coding'],
    img: alex,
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
  const imgY = useTransform(scrollYProgress, [0, 1], ['-8%', '8%'])
  const cardY = useTransform(scrollYProgress, [0, 1], [index ? 80 : 0, index ? -80 : 0])

  return (
    <motion.article className="member" ref={ref} style={{ y: cardY }}>
      <motion.div
        className="member-photo"
        initial={{ clipPath: 'inset(100% 0% 0% 0%)' }}
        whileInView={{ clipPath: 'inset(0% 0% 0% 0%)' }}
        viewport={{ once: true, margin: '0px 0px -15% 0px' }}
        transition={{ duration: 1.4, ease: EASE }}
      >
        <motion.img src={m.img} alt={m.name} style={{ y: imgY }} loading="lazy" />
        <span className="member-index mono">0{index + 1}</span>
      </motion.div>
      <div className="member-info">
        <h3 className="member-name">{m.name}</h3>
        <p className="member-role">{m.role}</p>
        <p className="member-claim mono">“{m.claim}”</p>
        <ul className="member-tags">
          {m.details.map((d) => (
            <li key={d}>{d}</li>
          ))}
        </ul>
        <div className="member-links">
          {Object.entries(m.links).map(([k, href]) => {
            const [Icon, label] = ICONS[k]
            return (
              <a key={k} href={href} target="_blank" rel="noreferrer" aria-label={`${m.name} — ${label}`} data-cursor={label}>
                <Icon size={17} />
              </a>
            )
          })}
        </div>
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
          <Member key={m.name} m={m} index={i} />
        ))}
      </div>
    </div>
  </section>
)

export default Team
