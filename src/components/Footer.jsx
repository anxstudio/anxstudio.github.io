import React from 'react'
import { motion } from 'framer-motion'
import { EASE, scrollToId } from '../utils/motion'

const Footer = () => (
  <footer className="footer">
    <div className="container footer-grid">
      <div className="footer-brand">
        <img src="/logo_horizontal_white.png" alt="ANX Studio" />
        <p>Digital R&amp;D Lab where art and imagination meet innovation and technology.</p>
      </div>
      <div className="footer-col">
        <p className="mono dim">Lab</p>
        {[
          ['lab', 'Manifesto'],
          ['research', 'Research'],
          ['method', 'Method'],
          ['work', 'Work'],
          ['team', 'Team'],
        ].map(([id, l]) => (
          <button key={id} onClick={() => scrollToId(id)}>
            {l}
          </button>
        ))}
      </div>
      <div className="footer-col">
        <p className="mono dim">Social</p>
        <a href="https://instagram.com/anxstudio_digitallab" target="_blank" rel="noreferrer">
          Instagram
        </a>
        <a href="https://github.com/anxstudio" target="_blank" rel="noreferrer">
          GitHub
        </a>
        <a href="mailto:anxstudio.digitallab@gmail.com">Email</a>
      </div>
      <div className="footer-col">
        <p className="mono dim">Status</p>
        <p className="footer-status">
          <span className="pulse-dot" /> Lab operativo — nuovi progetti in sviluppo
        </p>
        <button onClick={() => scrollToId('home')} className="footer-top">
          Back to top ↑
        </button>
      </div>
    </div>

    <div className="footer-giant" aria-hidden="true">
      {'ANX STUDIO'.split('').map((c, i) => (
        <motion.span
          key={i}
          initial={{ y: '100%' }}
          whileInView={{ y: '0%' }}
          viewport={{ once: true }}
          transition={{ duration: 1.1, ease: EASE, delay: i * 0.04 }}
        >
          {c === ' ' ? ' ' : c}
        </motion.span>
      ))}
    </div>

    <div className="container footer-bottom mono dim">
      <span>© {new Date().getFullYear()} ANX Studio · All rights reserved</span>
      <span>XR · Animation · Multimedia</span>
    </div>
  </footer>
)

export default Footer
