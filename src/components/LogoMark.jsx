import React from 'react'
import { motion } from 'framer-motion'
import { LOGO_PATHS, LOGO_VB } from '../utils/logo'

// The ANX hourglass mark, redrawn as strokes so it can be "drawn" on screen.
const LogoMark = ({ className, draw = false, duration = 1.6, delay = 0, strokeWidth = 8 }) => {
  const ease = [0.65, 0, 0.35, 1]
  const anim = (d, dur) =>
    draw
      ? {
          initial: { pathLength: 0, opacity: 0 },
          animate: { pathLength: 1, opacity: 1 },
          transition: { duration: dur, delay: d, ease },
        }
      : {}

  return (
    <svg
      className={className}
      viewBox={`${LOGO_VB.x} ${LOGO_VB.y} ${LOGO_VB.w} ${LOGO_VB.h}`}
      fill="none"
      aria-hidden="true"
    >
      <motion.path
        d={LOGO_PATHS[0]}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        strokeLinejoin="miter"
        strokeMiterlimit={6}
        {...anim(delay, duration)}
      />
      <motion.path
        d={LOGO_PATHS[1]}
        stroke="currentColor"
        strokeWidth={strokeWidth}
        {...anim(delay + duration * 0.65, duration * 0.4)}
      />
    </svg>
  )
}

export default LogoMark
