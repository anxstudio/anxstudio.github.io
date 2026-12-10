import React, { useCallback, useEffect, useState } from 'react'
import Lenis from 'lenis'
import { motion, useReducedMotion, useScroll, useSpring } from 'framer-motion'

import Preloader from './components/Preloader'
import Cursor from './components/Cursor'
import Navbar from './components/Navbar'
import Hero from './components/Hero'
import Manifesto from './components/Manifesto'
import Marquee from './components/Marquee'
import Research from './components/Research'
import Method from './components/Method'
import NowInLab from './components/NowInLab'
import Team from './components/Team'
import Contact from './components/Contact'
import Footer from './components/Footer'

const DISCIPLINES = [
  'Extended Reality',
  '3D Animation',
  'Multimedia',
  'Real-time',
  'Creative Coding',
  'Motion Design',
  'Interactive Installations',
  'Spatial Audio',
]

const TOOLKIT = [
  'Unity',
  'Blender',
  'After Effects',
  'DaVinci Resolve',
  'WebXR',
  'WebGL',
  'Python',
  'Stop Motion',
  'Generative AI',
]

const App = () => {
  const reduce = useReducedMotion()
  const [ready, setReady] = useState(false)
  const { scrollYProgress } = useScroll()
  const progress = useSpring(scrollYProgress, { stiffness: 120, damping: 30 })

  // Smooth scroll (disabled for reduced motion)
  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual'
    window.scrollTo(0, 0)
    if (reduce) return
    const lenis = new Lenis({
      duration: 1.15,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
    })
    window.__lenis = lenis
    let id
    const raf = (t) => {
      lenis.raf(t)
      id = requestAnimationFrame(raf)
    }
    id = requestAnimationFrame(raf)
    return () => {
      cancelAnimationFrame(id)
      lenis.destroy()
      window.__lenis = null
    }
  }, [reduce])

  // Lock scroll while the preloader is on screen
  useEffect(() => {
    const root = document.documentElement
    if (!ready) {
      root.classList.add('is-loading')
      window.__lenis?.stop()
    } else {
      root.classList.remove('is-loading')
      window.__lenis?.start()
    }
  }, [ready])

  const onLoaded = useCallback(() => setReady(true), [])

  return (
    <div className="app">
      <Preloader onDone={onLoaded} />
      <Cursor />
      <div className="grain" aria-hidden="true" />
      <motion.div className="scroll-progress" style={{ scaleX: progress }} aria-hidden="true" />

      <Navbar ready={ready} />

      <main>
        <Hero ready={ready} />
        <Manifesto />
        <Marquee rows={[DISCIPLINES, [...DISCIPLINES].reverse()]} />
        <Research />
        <Method />
        <Marquee rows={[TOOLKIT]} small label="Toolkit" />
        <NowInLab />
        <Team />
        <Contact />
      </main>

      <Footer />
    </div>
  )
}

export default App
