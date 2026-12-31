import { useEffect, useRef, useState } from 'react'
import styles from './FlightPath.module.css'
import { STEP_COUNT } from './sale'

/* The bar of the stepper fills with the same times, in parts.module.css. */
const FLIGHT_MS = 1700
/* Lets the sheet over the page disappear first. */
const TAKEOFF_DELAY = 350

const WIDTH = 370
const FIRST_X = 28
const SPACING = (WIDTH - 2 * FIRST_X) / (STEP_COUNT - 1)
/** Straight bit on both sides of a waypoint. */
const FLAT = 8
const CONTRAIL = 74

/* One waypoint per step, by turns low and high. */
const waypoints = Array.from({ length: STEP_COUNT }, (_, index) => ({
  x: FIRST_X + index * SPACING,
  y: index % 2 ? 26 : 46,
}))

/* The curves between the waypoints. */
const legs = waypoints.slice(1).map((to, index) => {
  const from = waypoints[index]
  const middle = (from.x + to.x) / 2
  return {
    start: `${from.x + FLAT} ${from.y}`,
    curve: `C${middle} ${from.y} ${middle} ${to.y} ${to.x - FLAT} ${to.y}`,
  }
})
const route =
  `M-14 ${waypoints[0].y}` + legs.map(({ start, curve }) => `L${start}${curve}`).join('') +
  `L${waypoints[STEP_COUNT - 1].x} ${waypoints[STEP_COUNT - 1].y}`

/** How far along the route a waypoint is. The route only ever goes right. */
function distanceTo(path: SVGPathElement, x: number) {
  let low = 0
  let high = path.getTotalLength()
  for (let i = 0; i < 20; i++) {
    const middle = (low + high) / 2
    if (path.getPointAtLength(middle).x < x) low = middle
    else high = middle
  }
  return high
}

const ease = (t: number) => (t < 0.5 ? 4 * t ** 3 : 1 - (2 - 2 * t) ** 3 / 2)

type Props = {
  /** The plane flies to this waypoint, counted from 1. */
  step: number
  onArrive?: () => void
}

/** The sale as a flight: the plane goes to the next waypoint each time a new step begins. */
export function FlightPath({ step, onArrive }: Props) {
  const routeRef = useRef<SVGPathElement>(null)
  const planeRef = useRef<SVGGElement>(null)
  const contrailRef = useRef<SVGLinearGradientElement>(null)
  /** Where the plane is now, as a distance along the route. */
  const position = useRef<number | null>(null)
  const arrive = useRef(onArrive)
  const [reached, setReached] = useState(step === 1 ? 0 : step)

  useEffect(() => {
    arrive.current = onArrive
  })

  useEffect(() => {
    const path = routeRef.current!
    const total = path.getTotalLength()
    const target = distanceTo(path, waypoints[step - 1].x)
    let frame = 0

    function place(distance: number) {
      position.current = distance
      const { x, y } = path.getPointAtLength(distance)
      const behind = path.getPointAtLength(Math.max(0, distance - 2))
      const ahead = path.getPointAtLength(Math.min(total, distance + 2))
      const angle = (Math.atan2(ahead.y - behind.y, ahead.x - behind.x) * 180) / Math.PI
      planeRef.current!.setAttribute('transform', `translate(${x} ${y}) rotate(${angle})`)
      path.setAttribute('stroke-dasharray', `${distance} ${total + 1}`)
      contrailRef.current!.setAttribute('x1', String(x - CONTRAIL))
      contrailRef.current!.setAttribute('x2', String(x))
    }

    // Opened in the middle of a sale: the plane is already there. A new sale flies in from the left.
    const from = position.current ?? (step === 1 ? 0 : target)
    place(from)
    if (from === target) return

    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let takeoff: number | null = null
    function fly(now: number) {
      takeoff ??= now + TAKEOFF_DELAY
      const progress = isStill ? 1 : Math.min(1, Math.max(0, (now - takeoff) / FLIGHT_MS))
      place(from + (target - from) * ease(progress))
      if (progress < 1) {
        frame = requestAnimationFrame(fly)
      } else {
        setReached(step)
        arrive.current?.()
      }
    }
    frame = requestAnimationFrame(fly)
    return () => cancelAnimationFrame(frame)
  }, [step])

  return (
    <svg className={styles.path} viewBox={`0 0 ${WIDTH} 72`} aria-hidden="true">
      <defs>
        <linearGradient ref={contrailRef} id="contrail" gradientUnits="userSpaceOnUse" y1="0" y2="0">
          <stop stopColor="#fff" stopOpacity="0.4" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <radialGradient id="plane-glow">
          <stop stopColor="#38bdf8" stopOpacity="0.5" />
          <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
        </radialGradient>
      </defs>

      {legs.map(({ start, curve }) => (
        <path key={start} className={styles.ahead} d={`M${start}${curve}`} />
      ))}
      <path ref={routeRef} className={styles.flown} d={route} stroke="url(#contrail)" />
      {waypoints.map(({ x, y }, index) => (
        <circle
          key={x}
          className={styles.waypoint}
          data-reached={index < reached || undefined}
          cx={x}
          cy={y}
          r="4.2"
        />
      ))}
      <g ref={planeRef}>
        <circle r="17" fill="url(#plane-glow)" />
        {/* The plane from the design, moved so that it turns around its middle. */}
        <path
          transform="translate(-185.8 -40)"
          fill="#fff"
          d="M196.2 40.0009C196.2 41.1009 195.1 41.7509 193.4 41.7509H187.6L184.1 49.9009C183.78 50.6009 183.05 50.8509 182.38 50.5509C181.82 50.3009 181.6 49.7509 181.82 49.1009L184 41.7509H178.7L176.9 44.5009C176.65 44.9009 176.18 45.0009 175.78 44.7809C175.42 44.5809 175.3 44.1809 175.45 43.7809L176.5 40.0009L175.45 36.2209C175.3 35.8209 175.42 35.4209 175.78 35.2209C176.18 35.0009 176.65 35.1009 176.9 35.5009L178.7 38.2509H184L181.82 30.9009C181.6 30.2509 181.82 29.7009 182.38 29.4509C183.05 29.1509 183.78 29.4009 184.1 30.1009L187.6 38.2509H193.4C195.1 38.2509 196.2 38.9009 196.2 40.0009Z"
        />
      </g>
    </svg>
  )
}
