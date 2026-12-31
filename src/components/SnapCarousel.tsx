import { useLayoutEffect, useRef, type CSSProperties, type ReactNode } from 'react'
import styles from './SnapCarousel.module.css'

type Props = {
  label: string
  /** Shown first, in the middle. */
  active: number
  onChange: (index: number) => void
  /** Card width on a normal phone, in px. Narrow phones get a smaller card. */
  cardWidth: number
  dots?: boolean
  children: ReactNode[]
}

/** Cards to swipe through, with the edges of the next ones in view. */
export function SnapCarousel({ label, active, onChange, cardWidth, dots, children }: Props) {
  const rowRef = useRef<HTMLUListElement>(null)
  const first = useRef(active)

  function offsetOf(index: number) {
    const row = rowRef.current!
    const card = row.children[index] as HTMLElement
    return card.offsetLeft - (row.clientWidth - card.offsetWidth) / 2
  }

  useLayoutEffect(() => {
    rowRef.current!.scrollLeft = offsetOf(first.current)
  }, [])

  function show(index: number) {
    const smooth = window.matchMedia('(prefers-reduced-motion: no-preference)').matches
    rowRef.current!.scrollTo({ left: offsetOf(index), behavior: smooth ? 'smooth' : 'instant' })
  }

  function updateActive() {
    const { scrollLeft } = rowRef.current!
    const distances = children.map((_, index) => Math.abs(offsetOf(index) - scrollLeft))
    const nearest = distances.indexOf(Math.min(...distances))
    if (nearest !== active) onChange(nearest)
  }

  return (
    <div role="group" aria-label={label}>
      <ul
        ref={rowRef}
        className={styles.row}
        style={{ '--card-width': `${cardWidth}px` } as CSSProperties}
        onScroll={updateActive}
      >
        {children.map((card, index) => (
          // The order never changes.
          <li key={index} data-active={index === active || undefined} onClick={() => show(index)}>
            {card}
          </li>
        ))}
      </ul>
      {dots && (
        <div className={styles.dots}>
          {children.map((_, index) => (
            <button
              key={index}
              type="button"
              aria-label={`Show ${index + 1} of ${children.length}`}
              aria-current={index === active || undefined}
              onClick={() => show(index)}
            />
          ))}
        </div>
      )}
    </div>
  )
}
