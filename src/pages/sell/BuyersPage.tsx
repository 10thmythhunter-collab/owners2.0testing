import alertBadge from '../../assets/sell/badge-alert.svg'
import checkBadge from '../../assets/sell/badge-check.svg'
import clockIcon from '../../assets/sell/clock-light.svg'
import segment1 from '../../assets/sell/segment-1.svg'
import segment2 from '../../assets/sell/segment-2.svg'
import segment3 from '../../assets/sell/segment-3.svg'
import segment4 from '../../assets/sell/segment-4.svg'
import segment5 from '../../assets/sell/segment-5.svg'
import { ActionBar, BackButton } from './parts'
import { buyers, TAIL_NUMBER } from './sale'
import styles from './sell.module.css'

const segments = [segment1, segment2, segment3, segment4, segment5]
const offersIn = buyers.filter(({ status }) => status === 'in').length

type Props = {
  onOkay: () => void
  onCancel: () => void
  onBack: () => void
}

/** Who was asked for a price, while the offers are still sealed. */
export function BuyersPage({ onOkay, onCancel, onBack }: Props) {
  return (
    <>
      <main className={`${styles.page} ${styles.tallBar}`}>
        <header className={styles.lead} data-enter="1">
          <BackButton onBack={onBack} />
          <p className={styles.due}>
            <img src={clockIcon} alt="" />
            Offers due Wed 2 Dec, 14:00
          </p>
          <h1 className={styles.big}>Five buyers are pricing {TAIL_NUMBER}</h1>
          <p>Offers stay sealed until the window closes. Aira tells you the moment it does.</p>
        </header>

        <section className={styles.card} data-surface="card" data-enter="2">
          <div className={styles.score}>
            <span className={styles.ring} aria-hidden="true">
              {segments.map((segment) => (
                <img key={segment} src={segment} alt="" />
              ))}
              {offersIn}
            </span>
            <h2>
              {offersIn} of {buyers.length} buyers
            </h2>
          </div>
          <ul className={styles.buyers}>
            {buyers.map(({ initials, name, note, status }) => (
              <li key={initials}>
                <span className={styles.avatar} aria-hidden="true">
                  {initials}
                  {status !== 'passed' && (
                    <i data-status={status}>
                      <img src={status === 'in' ? checkBadge : alertBadge} alt="" />
                    </i>
                  )}
                </span>
                <span>
                  <strong>{name}</strong>
                  <span>{note}</span>
                </span>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <ActionBar>
        <button type="button" className={styles.primary} onClick={onOkay}>
          Okay
        </button>
        <button type="button" className={styles.textButton} onClick={onCancel}>
          Cancel the request
        </button>
      </ActionBar>
    </>
  )
}
