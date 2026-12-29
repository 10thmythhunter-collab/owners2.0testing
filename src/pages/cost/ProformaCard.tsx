import chevronRightIcon from '../../assets/chevron-right-large.svg'
import markerIcon from '../../assets/range-marker.svg'
import { PROFORMA_TOTAL } from './proforma'
import styles from './ProformaCard.module.css'

/** Takes the place of the proforma button once a proforma has been added. */
export function ProformaCard({ onOpen }: { onOpen: () => void }) {
  return (
    <section className={styles.card} data-surface="card" data-enter="3">
      <div>
        <h2 className={styles.title}>Your 2027 proforma</h2>
        <p className={styles.amount}>
          <strong>{PROFORMA_TOTAL}</strong> a year
        </p>
      </div>

      <div
        className={styles.range}
        role="img"
        aria-label={`${PROFORMA_TOTAL}, inside the usual range of $3.4M to $4.1M`}
      >
        <i className={styles.usual} />
        <img className={styles.marker} src={markerIcon} alt="" />
        <span className={styles.from}>$3.4M</span>
        <span className={styles.middle}>Usual range</span>
        <span className={styles.to}>$4.1M</span>
      </div>

      <p className={styles.note}>
        Written for 380 hours. The total is inside the usual range, and three lines sit above theirs.
      </p>

      <button type="button" className={styles.open} onClick={onOpen}>
        See it line by line
        <img src={chevronRightIcon} alt="" />
      </button>
    </section>
  )
}
