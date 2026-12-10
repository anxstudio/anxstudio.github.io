import React from 'react'

// Small generative, CSS/SVG-only visuals for the research areas.

export const XRVisual = () => (
  <div className="v v-xr">
    <div className="v-xr-horizon" />
    <div className="v-xr-floor" />
    <div className="v-xr-orb">
      <span className="r r1" />
      <span className="r r2" />
      <span className="r r3" />
    </div>
  </div>
)

const BOUNCE = (() => {
  const pts = []
  const ground = 210
  for (let i = 0; i <= 24; i++) {
    const t = i / 24
    const x = 40 + 320 * t
    const amp = 150 * (1 - t * 0.55)
    const y = ground - Math.abs(Math.sin(t * Math.PI * 2.5)) * amp
    pts.push([x, y])
  }
  return pts
})()
const BOUNCE_PATH = BOUNCE.map((p, i) => `${i ? 'L' : 'M'}${p[0].toFixed(1)} ${p[1].toFixed(1)}`).join(' ')

export const AnimationVisual = () => (
  <div className="v v-anim">
    <svg viewBox="0 0 400 240" preserveAspectRatio="xMidYMid meet">
      <line x1="20" x2="380" y1="224" y2="224" stroke="rgba(255,255,255,.25)" />
      <path d={BOUNCE_PATH} fill="none" stroke="rgba(255,255,255,.18)" strokeDasharray="3 6" />
      {BOUNCE.filter((_, i) => i % 2 === 0).map(([x, y], i) => (
        <circle key={i} cx={x} cy={y} r="12" fill="none" stroke="rgba(255,255,255,.22)" />
      ))}
      <circle r="13" fill="#fff">
        <animateMotion dur="3.2s" repeatCount="indefinite" path={BOUNCE_PATH} />
      </circle>
    </svg>
    <span className="v-tag mono">onion skin · 24 fps</span>
  </div>
)

export const MultimediaVisual = () => (
  <div className="v v-wave">
    {Array.from({ length: 44 }).map((_, i) => (
      <span
        key={i}
        style={{
          '--d': `${-((i * 137) % 100) / 70}s`,
          '--h': `${30 + Math.abs(Math.sin(i * 0.45)) * 70}%`,
        }}
      />
    ))}
  </div>
)

const Cube = ({ className }) => (
  <div className={`cube ${className}`}>
    {['front', 'back', 'right', 'left', 'top', 'bottom'].map((f) => (
      <span key={f} className={`face ${f}`} />
    ))}
  </div>
)

export const RealtimeVisual = () => (
  <div className="v v-cube">
    <div className="cube-scene">
      <Cube className="outer" />
      <Cube className="inner" />
    </div>
    <span className="v-tag mono">60 fps · real-time</span>
  </div>
)

export const AIVisual = () => {
  const cols = 16
  const rows = 10
  return (
    <div className="v v-dots" style={{ '--cols': cols }}>
      {Array.from({ length: cols * rows }).map((_, i) => {
        const x = i % cols
        const y = Math.floor(i / cols)
        const d = Math.hypot(x - cols / 2, y - rows / 2)
        return <span key={i} style={{ '--d': `${d * 0.12}s` }} />
      })}
    </div>
  )
}
