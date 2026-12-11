import React, { useEffect, useState } from 'react'
import { AnimatePresence, motion, useMotionValueEvent, useScroll } from 'framer-motion'
import { EASE, EASE_IN_OUT, scrollToId } from '../utils/motion'

const LINKS = [
  ['lab', 'Lab'],
  ['research', 'Research'],
  ['method', 'Method'],
  ['work', 'Work'],
  ['team', 'Team'],
]

const Navbar = ({ ready }) => {
  const [active, setActive] = useState('home')
  const [open, setOpen] = useState(false)
  const [hidden, setHidden] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const { scrollY } = useScroll()

  useMotionValueEvent(scrollY, 'change', (v) => {
    const prev = scrollY.getPrevious() ?? 0
    setHidden(v > prev && v > 240 && !open)
    setScrolled(v > 40)
  })

  useEffect(() => {
    const sections = document.querySelectorAll('section[id]')
    const io = new IntersectionObserver(
      (entries) => {
        entries.forEach((e) => {
          if (e.isIntersecting) setActive(e.target.id)
        })
      },
      { rootMargin: '-45% 0px -45% 0px' },
    )
    sections.forEach((s) => io.observe(s))
    return () => io.disconnect()
  }, [])

  useEffect(() => {
    if (open) window.__lenis?.stop()
    else window.__lenis?.start()
  }, [open])

  const go = (id) => {
    setOpen(false)
    setTimeout(() => scrollToId(id), open ? 350 : 0)
  }

  return (
    <>
      <motion.header
        className={`navbar ${scrolled ? 'is-scrolled' : ''}`}
        initial={{ y: -100, opacity: 0 }}
        animate={{ y: ready && !hidden ? 0 : -100, opacity: ready ? 1 : 0 }}
        transition={{ duration: 0.8, ease: EASE }}
      >
        <div className="navbar-inner container">
          <button className="nav-logo" onClick={() => go('home')} aria-label="ANX Studio — home">
            <img src="/logo_horizontal_white.png" alt="ANX Studio" />
          </button>

          <nav className="nav-links" aria-label="Sezioni">
            {LINKS.map(([id, label]) => (
              <button
                key={id}
                className={active === id ? 'active' : ''}
                onClick={() => go(id)}
              >
                <span className="nav-link-clip">
                  <span className="nav-link-roll" data-text={label}>
                    {label}
                  </span>
                </span>
              </button>
            ))}
          </nav>

          <button className="nav-cta" onClick={() => go('contact')}>
            <span className="pulse-dot" /> Contact
          </button>

          <button
            className={`nav-toggle ${open ? 'open' : ''}`}
            onClick={() => setOpen((v) => !v)}
            aria-label="Apri menu"
            aria-expanded={open}
          >
            <span />
            <span />
          </button>
        </div>
      </motion.header>

      <AnimatePresence>
        {open && (
          <motion.div
            className="mobile-menu"
            initial={{ clipPath: 'circle(0% at 100% 0%)' }}
            animate={{ clipPath: 'circle(150% at 100% 0%)' }}
            exit={{ clipPath: 'circle(0% at 100% 0%)' }}
            transition={{ duration: 0.7, ease: EASE_IN_OUT }}
          >
            <nav>
              {[...LINKS, ['contact', 'Contact']].map(([id, label], i) => (
                <motion.button
                  key={id}
                  onClick={() => go(id)}
                  initial={{ y: 60, opacity: 0 }}
                  animate={{ y: 0, opacity: 1 }}
                  transition={{ delay: 0.2 + i * 0.06, duration: 0.7, ease: EASE }}
                >
                  <span className="mono dim">0{i + 1}</span>
                  {label}
                </motion.button>
              ))}
            </nav>
            <p className="mono dim mobile-menu-foot">anxstudio.digitallab@gmail.com</p>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  )
}

export default Navbar
