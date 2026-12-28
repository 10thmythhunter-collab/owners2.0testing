import { useEffect, useRef, useState } from 'react'

/* The card fades in first; matches the bars' delay in CostChartCard.module.css. */
const INTRO_DELAY_MS = 450
const INTRO_MS = 1400
const CHANGE_MS = 300

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Counts up from zero on first show, then moves quickly to every new target. */
export function useAnimatedNumber(target: number) {
  const [value, setValue] = useState(prefersReducedMotion ? target : 0)
  const current = useRef(value)

  useEffect(() => {
    const from = current.current
    if (from === target) return
    const duration = from === 0 ? INTRO_MS : CHANGE_MS
    let start: number | undefined
    let frame = requestAnimationFrame(function tick(now) {
      start ??= from === 0 ? now + INTRO_DELAY_MS : now
      const progress = prefersReducedMotion ? 1 : Math.min(1, Math.max(0, now - start) / duration)
      current.current = from + (target - from) * (1 - (1 - progress) ** 3)
      setValue(current.current)
      if (progress < 1) frame = requestAnimationFrame(tick)
    })
    return () => cancelAnimationFrame(frame)
  }, [target])

  return value
}
