import buyerIcon from '../../assets/cost-crew.svg'
import surveyIcon from '../../assets/cost-hangar.svg'
import soldIcon from '../../assets/cost-management.svg'
import feeIcon from '../../assets/cost-subscriptions.svg'
import depositIcon from '../../assets/cost-training.svg'
import closeIcon from '../../assets/sell/tile-close.svg'
import divider from '../../assets/sell/divider-short.svg'
import { ActionBar, BackButton } from './parts'
import { dollars, ESTIMATE, netOfFee, sellFee, vsEstimate, type Offer } from './sale'
import styles from './sell.module.css'

type Props = {
  offer: Offer
  onAccept: () => void
  onBack: () => void
}

/** One offer in full, before the owner accepts it. */
export function OfferPage({ offer, onAccept, onBack }: Props) {
  const details = [
    { icon: buyerIcon, label: 'Buyer', value: `${offer.kind}, buying to resell` },
    { icon: depositIcon, label: 'Deposit', value: `${dollars(offer.deposit)} in escrow within 24 hours` },
    {
      icon: surveyIcon,
      label: 'Survey',
      value: `${offer.surveyDays === 1 ? 'One day' : 'Two days'} at Hobby`,
    },
    { icon: closeIcon, label: 'Close by', value: `${offer.closeDay} 2026 · ${offer.days} days` },
    { icon: soldIcon, label: 'Sold', value: 'As is, with no repairs' },
    { icon: feeIcon, label: 'bizav.ai fee to sell (1.5%)', value: dollars(sellFee(offer)) },
  ]

  return (
    <>
      <main className={styles.page}>
        <header className={styles.hero} data-enter="1">
          <BackButton onBack={onBack} />
          <p className={styles.eyebrow}>Accept this offer?</p>
          <h1 className={styles.big}>{dollars(offer.price)}</h1>
          <img src={divider} alt="" />
          <p className={styles.net}>{dollars(netOfFee(offer))}</p>
          <p className={styles.eyebrow}>Net to you, est.</p>
          <span className={styles.tag}>{vsEstimate(offer)} vs estimate</span>
        </header>

        <section className={styles.card} data-surface="card" data-enter="2">
          <dl className={styles.details}>
            {details.map(({ icon, label, value }) => (
              <div key={label}>
                <dt>
                  <img src={icon} alt="" />
                  {label}
                </dt>
                <dd>{value}</dd>
              </div>
            ))}
          </dl>
        </section>

        <section className={styles.card} data-surface="card" data-enter="3">
          <h2 className={styles.smallTitle}>What speed costs you</h2>
          <dl className={styles.sums}>
            <div>
              <dt>bizav.ai estimate</dt>
              <dd>{dollars(ESTIMATE)}</dd>
            </div>
            <div>
              <dt>This offer</dt>
              <dd>{dollars(offer.price)}</dd>
            </div>
            <div className={styles.difference}>
              <dt>Difference</dt>
              <dd>−{dollars(ESTIMATE - offer.price)}</dd>
            </div>
          </dl>
        </section>
      </main>

      <ActionBar>
        <button type="button" className={styles.primary} onClick={onAccept}>
          Accept offer and choose counsel
        </button>
      </ActionBar>
    </>
  )
}
