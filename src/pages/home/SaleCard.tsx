import { AiOrb } from '../../components/AiOrb'
import { millions, offers, STAGE_STEP, stageContent, STEP_COUNT, type Sale } from '../sell/sale'
import styles from './SaleCard.module.css'

const words = ['No', 'One', 'Two', 'Three', 'Four', 'Five']
const lowest = Math.min(...offers.map(({ price }) => price))
const highest = Math.max(...offers.map(({ price }) => price))

/** Takes the place of the quick actions while a sale is running. */
export function SaleCard({ sale, onOpen }: { sale: Sale; onOpen: () => void }) {
  const isDeal = sale.status === 'deal'

  return (
    <section className={styles.card} data-surface="card" data-enter="2">
      <p className={styles.strip}>
        {isDeal ? `Closing by ${sale.offer.closeDay} 2026` : 'Open until Fri 4 Dec'}
      </p>
      <div className={styles.content}>
        <div className={styles.message}>
          <AiOrb size={46}>{isDeal ? undefined : offers.length}</AiOrb>
          {isDeal ? (
            <div>
              <h2>Your sale to {sale.offer.name}</h2>
              <p>
                Step {STAGE_STEP[sale.stage]} of {STEP_COUNT}. {stageContent(sale).title}.
              </p>
            </div>
          ) : (
            <div>
              <h2>{words[offers.length]} firm offers are in</h2>
              <p>
                From {millions(lowest)} to {millions(highest)}, each with the money in your account
                within {Math.max(...offers.map(({ days }) => days))} days. None of them can change.
              </p>
            </div>
          )}
        </div>
        <button type="button" onClick={onOpen}>
          {isDeal ? 'Continue the sale' : 'See your offers'}
        </button>
      </div>
    </section>
  )
}
