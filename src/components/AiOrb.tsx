import type { ReactNode } from 'react'
import { AiraMark } from './AiraMark'
import { OrbCloud } from './OrbCloud'
import styles from './AiOrb.module.css'

/** The AI assistant's mark, or `children` in its place. Decorative: the button around it carries the name. */
export function AiOrb({ size, children }: { size: number; children?: ReactNode }) {
  return (
    <span className={styles.orb} style={{ width: size, height: size }} aria-hidden="true">
      <span className={styles.orbBackground}>
        <OrbCloud className={styles.orbCloud} size={size} />
      </span>
      {children ? (
        <span className={styles.orbText}>{children}</span>
      ) : (
        <AiraMark className={styles.orbIcon} />
      )}
    </span>
  )
}
