import handIcon from '../../assets/sell/hand-holding.svg'
import closeIcon from '../../assets/sell/spec-close.svg'
import depositIcon from '../../assets/sell/spec-deposit.svg'
import estimateIcon from '../../assets/sell/spec-estimate.svg'
import fundsIcon from '../../assets/sell/spec-funds.svg'
import moneyIcon from '../../assets/sell/spec-money.svg'
import netIcon from '../../assets/sell/spec-net.svg'
import surveyIcon from '../../assets/sell/spec-survey.svg'
import { SnapCarousel } from '../../components/SnapCarousel'
import { ActionBar, AiraNote, BackButton } from './parts'
import { compact, millions, netOfFee, offers, vsEstimate, type Offer } from './sale'
import styles from './sell.module.css'

const specs = (offer: Offer) => [
  // Across the whole card; the others are in pairs.
  { icon: netIcon, label: 'Net to you', value: millions(netOfFee(offer)) },
  { icon: estimateIcon, label: 'Vs estimate', value: vsEstimate(offer) },
  { icon: depositIcon, label: 'Deposit', value: compact(offer.deposit) },
  { icon: fundsIcon, label: 'Funds in', value: `${offer.days} days` },
  { icon: closeIcon, label: 'Close by', value: offer.closeDay },
  { icon: surveyIcon, label: 'Survey', value: offer.surveyDays === 1 ? '1 day' : '2 days' },
  { icon: moneyIcon, label: 'Money', value: offer.money },
]

type Props = {
  /** The offer in the middle; the button accepts this one. */
  offer: Offer
  onSelect: (offer: Offer) => void
  onAccept: () => void
  onDecline: () => void
  onOpenAira: () => void
  onBack: () => void
}

export function OffersPage({ offer, onSelect, onAccept, onDecline, onOpenAira, onBack }: Props) {
  return (
    <>
      <main className={`${styles.page} ${styles.tallBar} ${styles.offers}`}>
        <header className={styles.hero} data-enter="1">
          <BackButton onBack={onBack} />
          <img src={handIcon} alt="" />
          <h1 className={styles.big}>Firm offers</h1>
          <p className={styles.eyebrow}>{offers.length} offers · open until Fri 4 Dec</p>
        </header>

        <div className={styles.fullWidth} data-enter="2">
          <SnapCarousel
            label="Firm offers"
            cardWidth={330}
            active={offers.indexOf(offer)}
            onChange={(index) => onSelect(offers[index])}
          >
            {offers.map((item) => (
              <article key={item.id} className={styles.offer} data-best={item.best || undefined}>
                <header>
                  <h2>{item.name}</h2>
                  <p className={styles.offerPrice}>{millions(item.price)}</p>
                  <p>{item.kind}</p>
                  {item.best && <span className={styles.badge}>Best offer</span>}
                </header>
                <dl>
                  {specs(item).map(({ icon, label, value }) => (
                    <div key={label}>
                      <span>
                        <img src={icon} alt="" />
                      </span>
                      <dt>{label}</dt>
                      <dd>{value}</dd>
                    </div>
                  ))}
                </dl>
              </article>
            ))}
          </SnapCarousel>
        </div>

        <p className={styles.finePrint} data-enter="3">
          Net to you is the price less the 1.5% bizav.ai fee to sell. Each buyer pays bizav.ai 1.5%
          to buy, on top of their price. All three buy as is, with their own money, and these are
          best and final: there is no counter in Sell now.
        </p>

        <AiraNote
          title="Aira’s read"
          text="Selling now likely leaves you $0.8M–$1.6M less, about four months sooner"
          onOpen={onOpenAira}
        />
      </main>

      <ActionBar>
        <button type="button" className={styles.primary} onClick={onAccept}>
          Accept {offer.name} · {millions(offer.price)}
        </button>
        <div className={styles.pair}>
          <button type="button">List it instead</button>
          <button type="button" onClick={onDecline}>
            Decline all
          </button>
        </div>
      </ActionBar>
    </>
  )
}
