import { useEffect, useRef } from 'react'
import styles from './FlightPath.module.css'
import { STEP_COUNT } from './sale'

const FLIGHT_MS = 2400
/* Lets the sheet over the page disappear first. */
const TAKEOFF_DELAY = 350

const WIDTH = 370
const PLANE_X = 185.8
const PLANE_Y = 40
/** How far the line climbs away from a parked plane, and where that curve begins and ends. */
const CLIMB = 16
const CURVE_START = 24
const CURVE_END = 62
/** From the plane to the next waypoint, and between the ones after it. */
const NEXT_GAP = 84
const FAR_GAP = 44
const DASH = 8.9

const clamp = (value: number) => Math.min(1, Math.max(0, value))
const smooth = (value: number) => clamp(value) ** 2 * (3 - 2 * clamp(value))

/** Distance on the screen between the plane and a waypoint that is `steps` away from it. */
function offsetOf(steps: number) {
  const distance = Math.abs(steps)
  const offset = distance <= 1 ? distance * NEXT_GAP : NEXT_GAP + (distance - 1) * FAR_GAP
  return Math.sign(steps) * offset
}

type Props = {
  /** The plane flies to this waypoint, counted from 1. */
  step: number
  onArrive?: () => void
}

/** The sale as a flight. The plane stays in the middle and the route passes under it: the line is
    straight on the way, and bends again when the plane stops at the next waypoint. */
export function FlightPath({ step, onArrive }: Props) {
  const flownRef = useRef<SVGPathElement>(null)
  const aheadRef = useRef<SVGPathElement>(null)
  const planeRef = useRef<SVGGElement>(null)
  const waypointsRef = useRef<SVGGElement>(null)
  /** The waypoint the plane is at; between two of them while it flies. */
  const position = useRef<number | null>(null)
  const arrive = useRef(onArrive)

  useEffect(() => {
    arrive.current = onArrive
  })

  useEffect(() => {
    let frame = 0

    /** `bend` is 0 for a straight line and 1 for the full curve. */
    function draw(at: number, bend: number, push = 0) {
      position.current = at
      const planeX = PLANE_X + push
      // Nothing has been flown before the first waypoint, so the line behind it stays level.
      const bendBehind = bend * clamp(at - 1)
      const heightAt = (offset: number) =>
        PLANE_Y -
        CLIMB *
          (offset < 0 ? bendBehind : bend) *
          smooth((Math.abs(offset) - CURVE_START) / (CURVE_END - CURVE_START))
      const offsets = Array.from({ length: STEP_COUNT }, (_, index) => offsetOf(index + 1 - at))

      const line = (from: number, to: number) => {
        let path = ''
        for (let offset = from; offset < to; offset += 3) {
          path += `${path ? 'L' : 'M'}${(planeX + offset).toFixed(2)} ${heightAt(offset).toFixed(2)}`
        }
        return path && `${path}L${(planeX + to).toFixed(2)} ${heightAt(to).toFixed(2)}`
      }
      flownRef.current!.setAttribute('d', line(-planeX, 0))

      // The dashes leave room for the rings of the waypoints.
      let ahead = ''
      let from = 0
      for (const offset of offsets) {
        if (offset <= 5) continue
        if (from < WIDTH - planeX) ahead += line(from, offset - 5)
        from = offset + 5
      }
      aheadRef.current!.setAttribute('d', ahead)
      aheadRef.current!.setAttribute('stroke-dashoffset', String((at * NEXT_GAP) % DASH))

      planeRef.current!.setAttribute('transform', `translate(${planeX} ${PLANE_Y})`)
      offsets.forEach((offset, index) => {
        const waypoint = waypointsRef.current!.children[index]
        waypoint.setAttribute('cx', String(planeX + offset))
        waypoint.setAttribute('cy', String(heightAt(offset)))
        waypoint.toggleAttribute('data-reached', offset <= 1)
      })
    }

    // Opened in the middle of a sale: the plane is already there. A new sale starts with a flight.
    const from = position.current ?? (step === 1 ? 0 : step)
    if (from === step) {
      draw(step, 1)
      return
    }
    const startBend = Number.isInteger(from) && from > 0 ? 1 : 0
    draw(from, startBend)

    const isStill = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    let takeoff: number | null = null
    function fly(now: number) {
      takeoff ??= now + TAKEOFF_DELAY
      const time = isStill ? 1 : clamp((now - takeoff) / FLIGHT_MS)
      const travelled = smooth((time - 0.08) / 0.7)
      const bend = startBend * (1 - smooth(time / 0.24)) + smooth((time - 0.72) / 0.28)
      // Ends on the exact number, so the next flight starts from a waypoint.
      draw(
        travelled === 1 ? step : from + (step - from) * travelled,
        bend,
        14 * Math.sin(Math.PI * travelled),
      )
      if (time < 1) frame = requestAnimationFrame(fly)
      else arrive.current?.()
    }
    frame = requestAnimationFrame(fly)
    return () => cancelAnimationFrame(frame)
  }, [step])

  return (
    <svg className={styles.path} viewBox={`0 0 ${WIDTH} 72`} aria-hidden="true">
      <defs>
        <linearGradient id="contrail" gradientUnits="userSpaceOnUse" x1="60" x2="176" y1="0" y2="0">
          <stop stopColor="#fff" stopOpacity="0.35" />
          <stop offset="1" stopColor="#fff" />
        </linearGradient>
        <radialGradient id="plane-glow">
          <stop stopColor="#38bdf8" stopOpacity="0.5" />
          <stop offset="1" stopColor="#38bdf8" stopOpacity="0" />
        </radialGradient>
      </defs>

      <path ref={aheadRef} className={styles.ahead} />
      <path ref={flownRef} className={styles.flown} stroke="url(#contrail)" />
      <g ref={waypointsRef}>
        {Array.from({ length: STEP_COUNT }, (_, index) => (
          <circle key={index} className={styles.waypoint} r="4.2" />
        ))}
      </g>
      <g ref={planeRef}>
        <circle r="17" fill="url(#plane-glow)" />
        {/* The plane from the design, moved so that its middle is at 0,0. */}
        <path
          transform="translate(-185.8 -40)"
          fill="#fff"
          d="M196.2 40.0009C196.2 41.1009 195.1 41.7509 193.4 41.7509H187.6L184.1 49.9009C183.78 50.6009 183.05 50.8509 182.38 50.5509C181.82 50.3009 181.6 49.7509 181.82 49.1009L184 41.7509H178.7L176.9 44.5009C176.65 44.9009 176.18 45.0009 175.78 44.7809C175.42 44.5809 175.3 44.1809 175.45 43.7809L176.5 40.0009L175.45 36.2209C175.3 35.8209 175.42 35.4209 175.78 35.2209C176.18 35.0009 176.65 35.1009 176.9 35.5009L178.7 38.2509H184L181.82 30.9009C181.6 30.2509 181.82 29.7009 182.38 29.4509C183.05 29.1509 183.78 29.4009 184.1 30.1009L187.6 38.2509H193.4C195.1 38.2509 196.2 38.9009 196.2 40.0009Z"
        />
      </g>
    </svg>
  )
}
