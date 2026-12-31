import listIcon from '../../assets/action-list.svg'
import marketIcon from '../../assets/action-market.svg'
import sellIcon from '../../assets/action-sell.svg'
import testIcon from '../../assets/action-test.svg'
import divider from '../../assets/divider-actions.svg'
import infoIcon from '../../assets/info.svg'
import styles from './QuickActions.module.css'

const actions: { icon: string; label: [string, string]; primary?: boolean; sell?: boolean }[] = [
  { icon: listIcon, label: ['List', 'Aircraft'], primary: true },
  { icon: testIcon, label: ['Test', 'Market'] },
  { icon: sellIcon, label: ['Quick', 'sell'], sell: true },
  { icon: marketIcon, label: ['Market', 'page'] },
]

export function QuickActions({ onSell }: { onSell: () => void }) {
  return (
    <section className={styles.card} data-surface="card" data-enter="2">
      <div className={styles.actions}>
        {actions.map(({ icon, label, primary, sell }) => (
          <button
            key={label.join(' ')}
            type="button"
            onClick={sell ? onSell : undefined}
            className={primary ? `${styles.action} ${styles.primary}` : styles.action}
          >
            <span className={styles.icon}>
              <img src={icon} alt="" />
            </span>
            <span>
              {label[0]} <br />
              {label[1]}
            </span>
          </button>
        ))}
      </div>

      <img className={styles.divider} src={divider} alt="" />

      <div>
        <h2 className={styles.title}>
          <img src={infoIcon} alt="" />
          Ready to sell?
        </h2>
        <p className={styles.note}>
          You saved your interest on Oct 26, 2026. Nothing goes live until you publish.
        </p>
      </div>
    </section>
  )
}
