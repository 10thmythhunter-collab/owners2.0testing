import { useId, useRef, useState, type CSSProperties, type PointerEvent } from 'react'
import styles from './ThemeToggle.module.css'

/* Based on "Liquid Glass Theme Toggle" by @pedro21062014 (21st.dev), icons from Lucide. */

type Props = {
  isDark: boolean
  onChange: (isDark: boolean) => void
}

/* A finger always moves a little during a tap, so shorter moves don't count as a drag. */
const DRAG_THRESHOLD = 4

const KNOB_WIDTH = 46
const TRACK_PADDING = 3

/** Sun and moon switch. Tap it or drag the knob, which turns to glass while it is held. */
export function ThemeToggle({ isDark, onChange }: Props) {
  const [isPressed, setIsPressed] = useState(false)
  const [dragProgress, setDragProgress] = useState<number | null>(null)
  const startX = useRef(0)
  const dragEndedAt = useRef(-Infinity)
  const lensId = `lens-${useId().replace(/[^\w-]/g, '')}`

  const progress = dragProgress ?? (isDark ? 1 : 0)

  function handlePointerDown(event: PointerEvent<HTMLButtonElement>) {
    if (event.button !== 0) return
    event.currentTarget.setPointerCapture(event.pointerId)
    startX.current = event.clientX
    setIsPressed(true)
  }

  function handlePointerMove(event: PointerEvent<HTMLButtonElement>) {
    if (!isPressed) return
    if (dragProgress === null && Math.abs(event.clientX - startX.current) < DRAG_THRESHOLD) return
    const track = event.currentTarget.getBoundingClientRect()
    const edge = TRACK_PADDING + KNOB_WIDTH / 2
    const position = (event.clientX - track.left - edge) / (track.width - 2 * edge)
    setDragProgress(Math.min(1, Math.max(0, position)))
  }

  function handlePointerUp(event: PointerEvent<HTMLButtonElement>) {
    if (dragProgress !== null) {
      dragEndedAt.current = event.timeStamp
      if (dragProgress >= 0.5 !== isDark) onChange(!isDark)
    }
    release()
  }

  function release() {
    setIsPressed(false)
    setDragProgress(null)
  }

  return (
    <button
      type="button"
      role="switch"
      aria-checked={isDark}
      className={styles.track}
      style={{ '--progress': progress, '--lens': `url(#${lensId})` } as CSSProperties}
      data-night={progress > 0.5 || undefined}
      data-pressed={isPressed || undefined}
      data-dragging={dragProgress !== null || undefined}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      onPointerCancel={release}
      onClick={(event) => {
        // Taps and the keyboard end up here; so does the click that follows a drag.
        if (event.timeStamp - dragEndedAt.current > 300) onChange(!isDark)
      }}
    >
      <svg className={styles.lens} aria-hidden="true">
        <filter id={lensId} x="-20%" y="-20%" width="140%" height="140%">
          <feTurbulence type="fractalNoise" baseFrequency="0.015 0.03" numOctaves="1" seed="3" result="noise" />
          <feDisplacementMap in="SourceGraphic" in2="noise" scale="6" xChannelSelector="R" yChannelSelector="G" />
        </filter>
      </svg>

      <span className={styles.hints}>
        <Sun />
        <Moon />
      </span>
      <span className={styles.knob}>
        <Sun />
        <Moon />
      </span>
    </button>
  )
}

const iconProps = {
  viewBox: '0 0 24 24',
  fill: 'none',
  stroke: 'currentColor',
  strokeWidth: 2,
  strokeLinecap: 'round',
  strokeLinejoin: 'round',
  'aria-hidden': true,
} as const

function Sun() {
  return (
    <svg className={styles.sun} {...iconProps}>
      <circle cx="12" cy="12" r="4" />
      <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
    </svg>
  )
}

function Moon() {
  return (
    <svg className={styles.moon} {...iconProps}>
      <path d="M12 3a6 6 0 0 0 9 9 9 9 0 1 1-9-9Z" />
    </svg>
  )
}
