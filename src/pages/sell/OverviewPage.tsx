import infoIcon from '../../assets/info.svg'
import markerIcon from '../../assets/sell/marker.svg'
import lightningIcon from '../../assets/sell/lightning.svg'
import clockIcon from '../../assets/sell/row-clock.svg'
import feeIcon from '../../assets/sell/row-fee.svg'
import holdingIcon from '../../assets/sell/row-holding.svg'
import netIcon from '../../assets/sell/row-net.svg'
import priceIcon from '../../assets/sell/row-price.svg'
import { ActionBar, AiraNote, BackButton } from './parts'
import styles from './sell.module.css'

const rows = [
  { icon: priceIcon, label: 'Likely price', now: '$18.8M–$19.6M', listed: 'about $20.9M' },
  { icon: clockIcon, label: 'Funds in', now: '8 to 16 days', listed: 'about 140 days' },
  { icon: holdingIcon, label: 'Cost of holding it', now: 'about $50K', listed: 'about $550K' },
  { icon: feeIcon, label: 'bizav.ai fee, 1.5%', now: 'about $290K', listed: 'about $310K' },
  { icon: netIcon, label: 'Likely net', now: '$18.5M–$19.3M', listed: 'about $20.0M' },
]

type Props = {
  onAsk: () => void
  onOpenAira: () => void
  onBack: () => void
}

/** What a quick sale would bring, next to listing the aircraft. */
export function OverviewPage({ onAsk, onOpenAira, onBack }: Props) {
  return (
    <>
      <main className={styles.page}>
        <header className={styles.hero} data-enter="1">
          <BackButton onBack={onBack} />
          <img src={lightningIcon} alt="" />
          <p className={styles.eyebrow}>Likely firm offers</p>
          <h1 className={styles.big}>$18.8M–$19.6M</h1>
          <div className={styles.range} role="img" aria-label="Usual range between $18M and $20M">
            <i />
            <img src={markerIcon} alt="" />
            <span>$18M</span>
            <span>Usual range</span>
            <span>$20M</span>
          </div>
          <p className={styles.strong}>90–94% of estimate</p>
          <p className={styles.intro}>
            From dealers and funds that buy with their own money and resell later, which is why the
            figure sits below your $20.9M estimate.
          </p>
        </header>

        <section className={styles.card} data-surface="card" data-enter="2">
          <div className={styles.cardTitle}>
            <h2>Sell now</h2>
            <button type="button">
              <img src={infoIcon} width="16" height="16" alt="" />
              How it works
            </button>
          </div>
          <p className={styles.muted}>Firm offers</p>
          <dl className={styles.compare}>
            {rows.map(({ icon, label, now, listed }) => (
              <div key={label}>
                <dt>
                  <span>
                    <img src={icon} alt="" />
                  </span>
                  {label}
                </dt>
                <dd>{now}</dd>
                <dd className={styles.listed}>
                  <span>If you list it</span>
                  {listed}
                </dd>
              </div>
            ))}
          </dl>
        </section>

        <AiraNote
          title="Aira’s read"
          text="Selling now likely leaves you $0.8M–$1.6M less, about four months sooner"
          onOpen={onOpenAira}
        />
      </main>

      <ActionBar>
        <button type="button" className={styles.primary} onClick={onAsk}>
          Get firm offers
        </button>
      </ActionBar>
    </>
  )
}
