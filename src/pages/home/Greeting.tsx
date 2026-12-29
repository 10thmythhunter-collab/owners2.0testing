import settingsIcon from '../../assets/settings.svg'
import styles from './Greeting.module.css'

export function Greeting() {
  return (
    <header className={styles.greeting} data-enter="1">
      <div className={styles.text}>
        <p className={styles.hello}>Hi John Smith,</p>
        <p className={styles.welcome}>Welcome back</p>
      </div>
      <button type="button" className={styles.settings} aria-label="Settings">
        <img src={settingsIcon} alt="" />
      </button>
    </header>
  )
}
