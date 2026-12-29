import { useEffect, useId, useRef, type ReactNode } from 'react'
import styles from './Modal.module.css'

type Props = {
  title: string
  onClose: () => void
  /** For tall cards without a text field: sits in the middle of the screen. */
  centered?: boolean
  children: ReactNode
}

/** Card over a blurred page. Render it as a direct child of the page, next to its content. */
export function Modal({ title, onClose, centered, children }: Props) {
  const titleId = useId()
  const overlayRef = useRef<HTMLDivElement>(null)
  const dialogRef = useRef<HTMLDivElement>(null)

  // The page behind can't be scrolled, tapped or reached with the keyboard.
  useEffect(() => {
    const overlay = overlayRef.current!
    const opener = document.activeElement
    const behind = [...overlay.parentElement!.children].filter((element) => element !== overlay)
    const scrollers = [document.documentElement, document.querySelector<HTMLElement>('[data-scroller]')]

    for (const element of behind) element.toggleAttribute('inert', true)
    for (const scroller of scrollers) scroller?.style.setProperty('overflow', 'hidden')
    dialogRef.current!.focus({ preventScroll: true })

    return () => {
      for (const element of behind) element.toggleAttribute('inert', false)
      for (const scroller of scrollers) scroller?.style.removeProperty('overflow')
      if (opener instanceof HTMLElement) opener.focus({ preventScroll: true })
    }
  }, [])

  return (
    <div
      ref={overlayRef}
      className={centered ? `${styles.overlay} ${styles.centered}` : styles.overlay}
      onClick={(event) => event.target === event.currentTarget && onClose()}
      onKeyDown={(event) => event.key === 'Escape' && onClose()}
    >
      <div
        ref={dialogRef}
        className={styles.dialog}
        role="dialog"
        aria-modal="true"
        aria-labelledby={titleId}
        tabIndex={-1}
      >
        <button type="button" className={styles.close} onClick={onClose}>
          Close
        </button>
        <h2 id={titleId} className={styles.title}>
          {title}
        </h2>
        {children}
      </div>
    </div>
  )
}
