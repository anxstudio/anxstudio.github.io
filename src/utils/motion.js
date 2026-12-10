// Shared easing curves and helpers
export const EASE = [0.16, 1, 0.3, 1] // expo-out
export const EASE_IN_OUT = [0.76, 0, 0.24, 1]

export const scrollToId = (id) => {
  const el = document.getElementById(id)
  if (!el) return
  if (window.__lenis) {
    window.__lenis.scrollTo(el, { duration: 1.6 })
  } else {
    el.scrollIntoView({ behavior: 'smooth', block: 'start' })
  }
}

export const wrap = (min, max, v) => {
  const r = max - min
  return ((((v - min) % r) + r) % r) + min
}
