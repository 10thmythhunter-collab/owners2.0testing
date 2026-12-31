import { useEffect, useRef, useState } from 'react'
import ringIcon from '../assets/sell/face-id-ring.svg'
import scanIcon from '../assets/sell/face-id-scan.svg'
import styles from './FaceIdPrompt.module.css'
import { useDialog } from './useDialog'

const SCAN_MS = 1400
const SIGNED_MS = 900

/** Plays the Face ID confirmation, then calls `onDone`. A picture of it only: nothing is verified. */
export function FaceIdPrompt({ onDone }: { onDone: () => void }) {
  const overlayRef = useRef<HTMLDivElement>(null)
  const boxRef = useRef<HTMLDivElement>(null)
  const done = useRef(onDone)
  const [isSigned, setIsSigned] = useState(false)
  useDialog(overlayRef, boxRef)

  useEffect(() => {
    done.current = onDone
  })

  useEffect(() => {
    const signed = window.setTimeout(() => setIsSigned(true), SCAN_MS)
    const finished = window.setTimeout(() => done.current(), SCAN_MS + SIGNED_MS)
    return () => {
      window.clearTimeout(signed)
      window.clearTimeout(finished)
    }
  }, [])

  return (
    <div ref={overlayRef} className={styles.overlay}>
      <div ref={boxRef} className={styles.box} role="dialog" aria-label="Face ID" tabIndex={-1}>
        {isSigned ? (
          <span className={styles.signed}>
            <img src={ringIcon} alt="" />
            <svg viewBox="0 0 70 70" aria-hidden="true">
              <path d="M22.5 36.5 31.5 45.5 48 26.5" pathLength="1" />
            </svg>
          </span>
        ) : (
          <img className={styles.scan} src={scanIcon} alt="" />
        )}
        <span className={styles.status} role="status">
          {isSigned ? 'Signed' : 'Scanning'}
        </span>
      </div>
    </div>
  )
}
