import React, { useState } from 'react'
import { AnimatePresence, motion, useMotionTemplate, useMotionValue, useSpring } from 'framer-motion'
import { ArrowUpRight } from 'lucide-react'
import { FadeIn, RevealLines, SectionLabel } from './ui'
import { EASE } from '../utils/motion'

const yt = (id) => `https://i.ytimg.com/vi/${id}/hqdefault.jpg`

// Education & outreach: the featured block.
const FEATURED = {
  kicker: 'Education · Guest talk',
  title: 'Il cinema immersivo e la Realtà Virtuale',
  where: 'Liceo Classico Internazionale G. Meli · Palermo',
  date: 'Marzo 2024',
  desc: 'Un seminario per gli studenti del liceo su cinema immersivo e realtà virtuale: l’intera pipeline produttiva, dalla pre-produzione alla post-produzione, con l’attrezzatura, i metodi di ripresa e le scelte creative che stanno dietro un’esperienza audiovisiva immersiva.',
  points: ['Cinema immersivo 360°', 'Realtà virtuale', 'Pipeline di produzione', 'Attrezzatura e tecnica'],
}

// Selected projects made together by the team.
const PROJECTS = [
  {
    title: 'Tobe Si',
    type: 'Esperienza VR',
    year: '2024',
    desc: 'Un viaggio in realtà virtuale ispirato ai rituali della tribù Bwiti: esplorazione, iniziazione e interazione in un mondo 3D.',
    tools: 'Unity · C# · Blender',
    href: 'https://tobesi.itch.io/tobe-si',
    img: yt('_O-tfxnrWqM'),
  },
  {
    title: 'The Choice of Life',
    type: 'Cortometraggio 360°',
    year: '2024',
    desc: 'Cinema immersivo a 360° sull’effetto domino delle scelte quotidiane, con colonna sonora originale composta in-house.',
    tools: '360° video · Spatial audio · Soundtrack',
    href: 'https://www.youtube.com/watch?v=VRNLl1tgZUI',
    img: yt('VRNLl1tgZUI'),
  },
  {
    title: 'Xuri',
    type: 'Videogame',
    year: '2024',
    desc: 'Platform atmosferico tra luce e oscurità: asset 3D modellati e animati in Blender, gameplay e interazioni in Unity.',
    tools: 'Unity · C# · Blender',
    href: 'https://alexargese.itch.io/xuri',
    img: yt('tpB_xaMh03o'),
  },
]

const Featured = () => {
  const rx = useMotionValue(0)
  const ry = useMotionValue(0)
  const mx = useMotionValue(50)
  const my = useMotionValue(50)
  const srx = useSpring(rx, { stiffness: 150, damping: 18 })
  const sry = useSpring(ry, { stiffness: 150, damping: 18 })
  const glare = useMotionTemplate`radial-gradient(circle at ${mx}% ${my}%, rgba(255,255,255,.13), transparent 50%)`

  const move = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = e.currentTarget.getBoundingClientRect()
    const px = (e.clientX - r.left) / r.width
    const py = (e.clientY - r.top) / r.height
    ry.set((px - 0.5) * 6)
    rx.set(-(py - 0.5) * 6)
    mx.set(px * 100)
    my.set(py * 100)
  }

  return (
    <motion.article
      className="featured"
      style={{ rotateX: srx, rotateY: sry, transformPerspective: 1400 }}
      onPointerMove={move}
      onPointerLeave={() => {
        rx.set(0)
        ry.set(0)
      }}
      initial={{ opacity: 0, y: 70 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1.1, ease: EASE }}
    >
      <div className="featured-media" aria-hidden="true">
        <span className="blob b1" />
        <span className="blob b2" />
        <span className="blob b3" />
      </div>
      <motion.div className="featured-glare" style={{ background: glare }} aria-hidden="true" />
      <div className="featured-body">
        <div className="featured-top mono">
          <span>{FEATURED.kicker}</span>
          <span className="status">
            {FEATURED.date}
          </span>
        </div>
        <div className="featured-main">
          <p className="featured-where mono">{FEATURED.where}</p>
          <h3 className="featured-title">{FEATURED.title}</h3>
          <p className="featured-desc">{FEATURED.desc}</p>
          <ul className="r-card-tags">
            {FEATURED.points.map((p) => (
              <li key={p}>{p}</li>
            ))}
          </ul>
        </div>
      </div>
    </motion.article>
  )
}

const Work = () => {
  const [hover, setHover] = useState(null)
  const x = useMotionValue(0)
  const y = useMotionValue(0)
  const sx = useSpring(x, { stiffness: 260, damping: 28, mass: 0.6 })
  const sy = useSpring(y, { stiffness: 260, damping: 28, mass: 0.6 })

  const track = (e) => {
    x.set(e.clientX)
    y.set(e.clientY)
  }

  const current = hover != null ? PROJECTS[hover] : null

  return (
    <section id="work" className="work section">
      <div className="container">
        <div className="now-head">
          <div>
            <SectionLabel n="04" label="Selected work" />
            <RevealLines
              as="h2"
              className="display"
              inView
              lines={['Progetti', <span className="t-outline">sul campo.</span>]}
            />
          </div>
          <FadeIn className="now-intro" delay={0.2}>
            <p>
              Realtà virtuale, cinema immersivo, videogiochi e formazione. Una selezione di lavori
              firmati dal team, il punto di partenza del lab.
            </p>
          </FadeIn>
        </div>

        <Featured />

        <div className="work-list" onPointerMove={track} onPointerLeave={() => setHover(null)}>
          <div className="work-list-head mono dim">
            <span>Progetto</span>
            <span>Tipo</span>
            <span>Anno</span>
          </div>
          {PROJECTS.map((p, i) => (
            <motion.a
              key={p.title}
              className="work-row"
              href={p.href}
              target="_blank"
              rel="noreferrer"
              data-cursor="Apri"
              onPointerEnter={(e) => e.pointerType === 'mouse' && setHover(i)}
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true, margin: '0px 0px -8% 0px' }}
              transition={{ duration: 0.9, ease: EASE, delay: i * 0.05 }}
            >
              <span className="work-row-n mono">{String(i + 1).padStart(2, '0')}</span>
              <span className="work-row-title">
                {p.title}
                {p.award && <em className="work-award mono">★ {p.award}</em>}
              </span>
              <span className="work-row-type">{p.type}</span>
              <span className="work-row-year mono">{p.year}</span>
              <span className="work-row-desc">
                {p.desc}
                <span className="mono dim">{p.tools}</span>
              </span>
              <ArrowUpRight className="work-row-arrow" size={22} />
            </motion.a>
          ))}
        </div>
      </div>

      <motion.div className="work-preview" style={{ x: sx, y: sy }} aria-hidden="true">
        <AnimatePresence>
          {current && (
            <motion.div
              key={current.title}
              className="work-preview-inner"
              initial={{ opacity: 0, scale: 0.85, clipPath: 'inset(50% 0% 50% 0%)' }}
              animate={{ opacity: 1, scale: 1, clipPath: 'inset(0% 0% 0% 0%)' }}
              exit={{ opacity: 0, scale: 0.9 }}
              transition={{ duration: 0.5, ease: EASE }}
            >
              {current.img ? (
                <img src={current.img} alt="" />
              ) : (
                <div className="work-preview-fallback">
                  <span className="blob b1" />
                  <span className="blob b2" />
                </div>
              )}
              <span className="work-preview-label mono">{current.type}</span>
            </motion.div>
          )}
        </AnimatePresence>
      </motion.div>
    </section>
  )
}

export default Work
