import type { ReactNode } from 'react'
import backIcon from '../../assets/arrow-left-long.svg'
import chevronIcon from '../../assets/chevron-right-large.svg'
import circleCheckIcon from '../../assets/sell/circle-check-green.svg'
import handIcon from '../../assets/sell/hand-dollar.svg'
import shieldIcon from '../../assets/sell/shield-info.svg'
import sparklesIcon from '../../assets/sparkles.svg'
import { SmokyButton } from '../../components/SmokyButton'
import { STEP_COUNT } from './sale'
import styles from './parts.module.css'

export function BackButton({ onBack }: { onBack: () => void }) {
  return (
    <button type="button" className={styles.back} aria-label="Back" onClick={onBack}>
      <img src={backIcon} alt="" />
    </button>
  )
}

/** Where the sale stands, from choosing counsel to the money arriving. */
export function Stepper({ step }: { step: number }) {
  return (
    <div className={styles.stepper}>
      <p>
        <span className={styles.stepIcon}>
          <img src={handIcon} alt="" />
        </span>
        Sell now
        <span className={styles.stepCount}>
          Step {step} of {STEP_COUNT}
        </span>
      </p>
      <div className={styles.segments} aria-hidden="true">
        {Array.from({ length: STEP_COUNT }, (_, index) => (
          <i key={index} data-done={index < step || undefined} />
        ))}
      </div>
    </div>
  )
}

/** Fixed bar with the main action of a screen. */
export function ActionBar({ children }: { children: ReactNode }) {
  return (
    <div className={styles.bar} data-surface="footer" data-enter="4">
      {children}
    </div>
  )
}

/** Aira's comment on the smoky card. */
export function AiraNote({ title, text, onOpen }: { title: string; text: string; onOpen: () => void }) {
  return (
    <SmokyButton className={styles.aira} data-surface="card" data-enter="3" onClick={onOpen}>
      <span className={styles.airaText}>
        <strong>{title}</strong>
        <span>{text}</span>
      </span>
      <span className={styles.airaIcons}>
        <img src={sparklesIcon} width="26" height="26" alt="" />
        <img src={chevronIcon} alt="" />
      </span>
    </SmokyButton>
  )
}

export function GreenChip({ children, plain }: { children: ReactNode; plain?: boolean }) {
  return (
    <span className={styles.chip}>
      {!plain && <img src={circleCheckIcon} width="16" height="16" alt="" />}
      {children}
    </span>
  )
}

export function AmberNote({ title, children }: { title?: string; children: ReactNode }) {
  return (
    <div className={styles.amber}>
      <img src={shieldIcon} alt="" />
      <div>
        {title && <strong>{title}</strong>}
        <p>{children}</p>
      </div>
    </div>
  )
}
