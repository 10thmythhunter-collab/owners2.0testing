import backIcon from '../assets/arrow-left-long.svg'
import styles from './PageHeader.module.css'

/** Back arrow and title at the top of a screen. */
export function PageHeader({ title, onBack }: { title: string; onBack: () => void }) {
  return (
    <header className={styles.header} data-enter="1">
      <button type="button" className={styles.back} aria-label="Back" onClick={onBack}>
        <img src={backIcon} alt="" />
      </button>
      <h1>{title}</h1>
    </header>
  )
}
