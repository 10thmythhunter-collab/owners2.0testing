import { useState } from 'react'
import bellIcon from '../../assets/bell.svg'
import chevronIcon from '../../assets/chevron-down-light.svg'
import personIcon from '../../assets/person-waving.svg'
import { PageHeader } from '../../components/PageHeader'
import { notices, requests } from './notifications'
import styles from './NotificationsPage.module.css'

export function NotificationsPage({ onBack }: { onBack: () => void }) {
  return (
    <>
      <PageHeader title="Notifications" onBack={onBack} />

      <main className={styles.main}>
        <Requests />

        <section className={styles.notices} data-empty={notices.length === 0 || undefined} data-enter="3">
          <h2 className={styles.title}>
            <img src={bellIcon} alt="" />
            Notification
          </h2>
          {notices.length > 0 ? (
            <ul className={styles.list}>
              {notices.map(({ id, aircraft, note }) => (
                <li key={id} className={styles.row}>
                  <div>
                    <h3>{aircraft}</h3>
                    <p>{note}</p>
                  </div>
                </li>
              ))}
            </ul>
          ) : (
            <p className={styles.empty}>
              When Aira flags something worth your attention about one of your aircraft, you’ll find it here
            </p>
          )}
        </section>
      </main>
    </>
  )
}

/** The owner's own requests. The list folds away and leaves a count behind. */
function Requests() {
  const [isOpen, setIsOpen] = useState(true)

  const title = (
    <>
      <img src={personIcon} alt="" />
      My requests
    </>
  )

  if (requests.length === 0) {
    return (
      <section className={styles.requests} data-enter="2">
        <h2 className={styles.title}>{title}</h2>
        <p className={`${styles.empty} ${styles.divided}`}>No requests currently</p>
      </section>
    )
  }

  return (
    <section className={styles.requests} data-enter="2">
      <h2>
        <button
          type="button"
          className={`${styles.title} ${styles.toggle}`}
          aria-expanded={isOpen}
          aria-controls="my-requests"
          onClick={() => setIsOpen(!isOpen)}
        >
          {title}
          <span className={styles.count}>{requests.length}</span>
          <img className={styles.chevron} src={chevronIcon} alt="" />
        </button>
      </h2>

      <div id="my-requests" className={styles.fold} data-open={isOpen || undefined} inert={!isOpen}>
        <div>
          <ul className={`${styles.list} ${styles.divided}`}>
            {requests.map(({ id, aircraft, note, status }) => (
              <li key={id} className={styles.row}>
                <div>
                  <h3>{aircraft}</h3>
                  <p>{note}</p>
                </div>
                <span className={styles.status} data-status={status}>
                  {status}
                </span>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </section>
  )
}
