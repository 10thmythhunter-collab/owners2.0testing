import sparklesIcon from '../assets/sparkles.svg'
import { OrbCloud } from './OrbCloud'
import styles from './AiOrb.module.css'

/** The AI assistant's mark. Decorative: the button around it carries the name. */
export function AiOrb({ size }: { size: number }) {
  return (
    <span className={styles.orb} style={{ width: size, height: size }} aria-hidden="true">
      <span className={styles.orbBackground}>
        <OrbCloud className={styles.orbCloud} size={size} />
      </span>
      <img className={styles.orbIcon} src={sparklesIcon} alt="" />
    </span>
  )
}
