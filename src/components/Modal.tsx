import { useId, useRef, type ReactNode } from 'react'
import styles from './Modal.module.css'
import { useDialog } from './useDialog'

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

  useDialog(overlayRef, dialogRef)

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
