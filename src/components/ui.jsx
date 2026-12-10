import React, { useRef } from 'react'
import { motion, useInView, useReducedMotion, useSpring } from 'framer-motion'
import { EASE } from '../utils/motion'

// Lines that slide up from behind a mask.
export const RevealLines = ({
  lines,
  as: Tag = 'div',
  className,
  delay = 0,
  stagger = 0.09,
  active = true,
  inView = false,
}) => {
  const reduce = useReducedMotion()
  const ref = useRef(null)
  const seen = useInView(ref, { once: true, margin: '0px 0px -12% 0px' })
  const show = reduce || (inView ? seen : active)

  return (
    <Tag className={className} ref={ref}>
      {lines.map((line, i) => (
        <span className="line-mask" key={i}>
          <motion.span
            className="line-inner"
            initial={reduce ? false : { y: '115%', rotate: 2 }}
            animate={show ? { y: '0%', rotate: 0 } : { y: '115%', rotate: 2 }}
            transition={{ duration: 1.15, ease: EASE, delay: delay + i * stagger }}
          >
            {line}
          </motion.span>
        </span>
      ))}
    </Tag>
  )
}

// Fade + rise when entering the viewport.
export const FadeIn = ({ children, delay = 0, y = 30, className, as = 'div' }) => {
  const Comp = motion[as]
  return (
    <Comp
      className={className}
      initial={{ opacity: 0, y }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '0px 0px -10% 0px' }}
      transition={{ duration: 1, ease: EASE, delay }}
    >
      {children}
    </Comp>
  )
}

// Element that leans toward the pointer.
export const Magnetic = ({ children, strength = 0.3, className = '' }) => {
  const ref = useRef(null)
  const cfg = { stiffness: 220, damping: 16, mass: 0.4 }
  const x = useSpring(0, cfg)
  const y = useSpring(0, cfg)

  const move = (e) => {
    if (e.pointerType !== 'mouse') return
    const r = ref.current.getBoundingClientRect()
    x.set((e.clientX - (r.left + r.width / 2)) * strength)
    y.set((e.clientY - (r.top + r.height / 2)) * strength)
  }
  const leave = () => {
    x.set(0)
    y.set(0)
  }

  return (
    <motion.div
      ref={ref}
      className={`magnetic ${className}`}
      style={{ x, y }}
      onPointerMove={move}
      onPointerLeave={leave}
    >
      {children}
    </motion.div>
  )
}

export const SectionLabel = ({ n, label }) => (
  <FadeIn className="section-label" y={12}>
    <span className="section-label-n">{n}</span>
    <span className="section-label-line" />
    <span>{label}</span>
  </FadeIn>
)
