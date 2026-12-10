import React, { useRef } from 'react'
import {
  motion,
  useAnimationFrame,
  useMotionValue,
  useReducedMotion,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
} from 'framer-motion'
import { wrap } from '../utils/motion'

// A row that drifts on its own and speeds up / flips with scroll velocity.
const Row = ({ items, baseVelocity, small }) => {
  const reduce = useReducedMotion()
  const baseX = useMotionValue(0)
  const { scrollY } = useScroll()
  const velocity = useVelocity(scrollY)
  const smooth = useSpring(velocity, { damping: 50, stiffness: 400 })
  const factor = useTransform(smooth, [0, 1000], [0, 4], { clamp: false })
  const skewX = useTransform(smooth, [-2500, 2500], [10, -10])
  const x = useTransform(baseX, (v) => `${wrap(-50, 0, v)}%`)
  const dir = useRef(1)

  useAnimationFrame((_, delta) => {
    if (reduce) return
    let move = dir.current * baseVelocity * (delta / 1000)
    const f = factor.get()
    if (f < 0) dir.current = -1
    else if (f > 0) dir.current = 1
    move += dir.current * move * f
    baseX.set(baseX.get() + move)
  })

  const group = [...items, ...items]
  return (
    <div className="marquee-row">
      <motion.div className="marquee-track" style={{ x, skewX: small ? 0 : skewX }}>
        {[0, 1].map((k) => (
          <div className="marquee-group" key={k} aria-hidden={k === 1}>
            {group.map((it, i) => (
              <span key={i} className={`marquee-item ${i % 2 ? 'outline' : ''}`}>
                {it}
                <span className="marquee-sep">✦</span>
              </span>
            ))}
          </div>
        ))}
      </motion.div>
    </div>
  )
}

const Marquee = ({ rows, small = false, label }) => (
  <section className={`marquee ${small ? 'marquee-small' : ''}`} aria-label={label || 'Discipline'}>
    {label && <p className="marquee-label mono">( {label} )</p>}
    {rows.map((items, i) => (
      <Row key={i} items={items} baseVelocity={(i % 2 ? 1 : -1) * (small ? 1.5 : 2.5)} small={small} />
    ))}
  </section>
)

export default Marquee
