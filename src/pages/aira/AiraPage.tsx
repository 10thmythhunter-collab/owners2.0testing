import backIcon from '../../assets/back.svg'
import { CloudMascot } from './CloudMascot'
import styles from './AiraPage.module.css'

export function AiraPage({ onBack }: { onBack: () => void }) {
  return (
    <>
      <header className={styles.header}>
        <button type="button" className={styles.back} aria-label="Back" onClick={onBack}>
          <img src={backIcon} alt="" />
        </button>
      </header>

      <main>
        <CloudMascot className={styles.mascot} />
      </main>
    </>
  )
}
