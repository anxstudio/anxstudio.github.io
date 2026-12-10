import React, { useEffect, useRef, useState } from 'react'
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion'
import LogoMark from './LogoMark'
import { EASE_IN_OUT } from '../utils/motion'

const Preloader = ({ onDone }) => {
  const reduce = useReducedMotion()
  const [count, setCount] = useState(0)
  const [exit, setExit] = useState(false)
  const doneRef = useRef(onDone)
  useEffect(() => {
    doneRef.current = onDone
  }, [onDone])

  useEffect(() => {
    const dur = reduce ? 250 : 2100
    const start = performance.now()
    let id
    let timer
    const tick = (now) => {
      const p = Math.min(1, (now - start) / dur)
      const eased = 1 - Math.pow(1 - p, 3)
      setCount(Math.round(eased * 100))
      if (p < 1) {
        id = requestAnimationFrame(tick)
      } else {
        timer = setTimeout(() => {
          setExit(true)
          doneRef.current?.()
        }, reduce ? 0 : 280)
      }
    }
    id = requestAnimationFrame(tick)
    return () => {
      cancelAnimationFrame(id)
      clearTimeout(timer)
    }
  }, [reduce])

  return (
    <AnimatePresence>
      {!exit && (
        <motion.div
          className="preloader"
          initial={{ clipPath: 'inset(0% 0% 0% 0%)' }}
          exit={{ clipPath: 'inset(0% 0% 100% 0%)' }}
          transition={{ duration: 1.05, ease: EASE_IN_OUT }}
        >
          <motion.div
            className="preloader-inner"
            exit={{ y: -80, opacity: 0 }}
            transition={{ duration: 0.8, ease: EASE_IN_OUT }}
          >
            <LogoMark className="preloader-mark" draw duration={1.5} strokeWidth={5} />
            <div className="preloader-word">
              {'ANX STUDIO'.split('').map((c, i) => (
                <motion.span
                  key={i}
                  initial={{ opacity: 0, y: 14 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.5 + i * 0.05, duration: 0.6 }}
                >
                  {c === ' ' ? ' ' : c}
                </motion.span>
              ))}
            </div>
          </motion.div>

          <div className="preloader-footer">
            <span className="mono">Digital R&amp;D Lab — booting</span>
            <span className="preloader-count">{String(count).padStart(3, '0')}</span>
          </div>
          <div className="preloader-bar">
            <span style={{ transform: `scaleX(${count / 100})` }} />
          </div>
        </motion.div>
      )}
    </AnimatePresence>
  )
}

export default Preloader
