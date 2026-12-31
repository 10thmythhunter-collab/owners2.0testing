import checkIcon from '../../assets/sell/check-navy.svg'
import circleCheckIcon from '../../assets/sell/circle-check-bright.svg'
import divider from '../../assets/sell/divider-short.svg'
import { ActionBar, AiraNote } from './parts'
import {
  closingStatement,
  dollars,
  millions,
  PAYOUT_ACCOUNT,
  TAIL_NUMBER,
  vsEstimate,
  type Sale,
} from './sale'
import styles from './sell.module.css'

/* The buyers had two days to price the aircraft before the offer's own days started. */
const PRICING_DAYS = 2

const handled = [
  'Bill of sale and registration filed with the FAA',
  'CorporateCare transfer started with Rolls-Royce',
  'Logbooks and records handed to the buyer',
  'Western Air Charter and your insurer notified',
]

type Props = {
  sale: Sale
  onLookNext: () => void
  onGoHome: () => void
  onOpenAira: () => void
}

export function SoldPage({ sale, onLookNext, onGoHome, onOpenAira }: Props) {
  const { offer } = sale
  const facts = [
    { label: 'Sold for', value: millions(offer.price) },
    { label: 'Vs estimate', value: vsEstimate(offer) },
    { label: 'Ask to funds', value: `${offer.days + PRICING_DAYS} days` },
  ]

  return (
    <>
      <main className={`${styles.page} ${styles.tallBar} ${styles.sold}`}>
        <header className={styles.hero} data-enter="1">
          <p className={styles.eyebrow}>Closed · {offer.closeDay} 2026</p>
          <h1 className={styles.soldTitle}>{TAIL_NUMBER} is sold</h1>
          <p className={styles.big}>{dollars(closingStatement(sale).net)}</p>
          <span className={styles.received}>
            <img src={circleCheckIcon} alt="" />
            Funds received
          </span>
          <img src={divider} alt="" />
          <p className={styles.intro}>
            In your account ending {PAYOUT_ACCOUNT}. Escrow confirmed the wire by phone callback.
          </p>
        </header>

        <dl className={styles.facts} data-enter="2">
          {facts.map(({ label, value }) => (
            <div key={label}>
              <dt>{label}</dt>
              <dd>{value}</dd>
            </div>
          ))}
        </dl>

        <section className={styles.handled} data-enter="3">
          <div>
            <h2>Handled for you</h2>
            <button type="button">Handover list</button>
          </div>
          <ul>
            {handled.map((item) => (
              <li key={item}>
                <i>
                  <img src={checkIcon} alt="" />
                </i>
                <span>{item}</span>
                <strong>Done</strong>
              </li>
            ))}
          </ul>
        </section>

        <AiraNote
          title="What comes next?"
          text="You were watching the Gulfstream G550 and the Falcon 900LX. Aira can show what your proceeds could buy."
          onOpen={onOpenAira}
        />
      </main>

      <ActionBar>
        <button type="button" className={styles.primary} onClick={onLookNext}>
          Look at your next aircraft
        </button>
        <button type="button" className={styles.textButton} onClick={onGoHome}>
          Go to home
        </button>
      </ActionBar>
    </>
  )
}
