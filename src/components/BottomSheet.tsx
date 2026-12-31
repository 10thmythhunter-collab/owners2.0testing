import { useId, useRef, useState, type PointerEvent, type ReactNode } from 'react'
import styles from './BottomSheet.module.css'
import { useDialog } from './useDialog'

type Props = {
  title: ReactNode
  subtitle?: ReactNode
  /** Above the title. */
  icon?: ReactNode
  /** The main action. Stays in view under the scrolling content. */
  action: ReactNode
  onClose: () => void
  children?: ReactNode
}

/* Same as the `sheet-out` animation. */
const CLOSE_MS = 260
const DISMISS_DISTANCE = 90

/** iOS-style sheet over a blurred page. Closes with a tap outside, Escape or a swipe down on its
    top edge. Render it as a direct child of the page, next to its content. */
export function BottomSheet({ title, subtitle, icon, action, onClose, children }: Props) {
  const titleId = useId()
  const overlayRef = useRef<HTMLDivElement>(null)
  const sheetRef = useRef<HTMLDivElement>(null)
  const dragStart = useRef<number | null>(null)
  const [drag, setDrag] = useState(0)
  const [isClosing, setIsClosing] = useState(false)
  useDialog(overlayRef, sheetRef)

  function close() {
    if (isClosing) return
    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches
    setIsClosing(true)
    window.setTimeout(onClose, reducedMotion ? 0 : CLOSE_MS)
  }

  function startDrag(event: PointerEvent<HTMLDivElement>) {
    event.currentTarget.setPointerCapture(event.pointerId)
    dragStart.current = event.clientY
  }

  function moveDrag(event: PointerEvent<HTMLDivElement>) {
    if (dragStart.current !== null) setDrag(Math.max(0, event.clientY - dragStart.current))
  }

  function endDrag() {
    if (dragStart.current === null) return
    dragStart.current = null
    if (drag > DISMISS_DISTANCE) close()
    else setDrag(0)
  }

  return (
    <div
      ref={overlayRef}
      className={styles.overlay}
      data-bottom-sheet
      data-closing={isClosing || undefined}
      onClick={(event) => event.target === event.currentTarget && close()}
      onKeyDown={(event) => event.key === 'Escape' && close()}
    >
      <div
        ref={sheetRef}
        className={styles.sheet}
        style={{ transform: drag ? `translateY(${drag}px)` : undefined }}
        data-dragging={(drag > 0 && !isClosing) || undefined}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <div
          className={styles.handle}
          onPointerDown={startDrag}
          onPointerMove={moveDrag}
          onPointerUp={endDrag}
          onPointerCancel={endDrag}
        />
        <div className={styles.content}>
          <header className={styles.header}>
            {icon}
            <h2 id={titleId}>{title}</h2>
            {subtitle && <p>{subtitle}</p>}
          </header>
          {children}
        </div>
        <div className={styles.action}>{action}</div>
      </div>
    </div>
  )
}
