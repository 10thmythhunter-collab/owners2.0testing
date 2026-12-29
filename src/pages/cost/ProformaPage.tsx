import { useState } from 'react'
import chevronDownIcon from '../../assets/chevron-down-line.svg'
import { linesAboveRange, linesInsideRange, PROFORMA_TOTAL } from './proforma'
import styles from './ProformaPage.module.css'

type Props = {
  onDone: () => void
  onRemove: () => void
}

/** The proforma line by line: what sits above its usual range first, then the rest. */
export function ProformaPage({ onDone, onRemove }: Props) {
  const [openLines, setOpenLines] = useState<string[]>([linesAboveRange[0].label])

  function toggle(label: string) {
    setOpenLines((open) =>
      open.includes(label) ? open.filter((other) => other !== label) : [...open, label],
    )
  }

  return (
    <>
      <main>
        <header className={styles.summary} data-enter="1">
          <h1>Your 2027 proforma</h1>
          <p className={styles.total}>{PROFORMA_TOTAL}</p>
          <p className={styles.difference}>5% above typical</p>
          <p className={styles.note}>
            Written for 380 hours. Typical for that flying is $3.7M, and the usual range is
            $3.4M–$4.1M, so the total sits inside it. Three lines sit above their own range.
          </p>
        </header>

        <ul className={styles.above} data-enter="2">
          {linesAboveRange.map(({ label, icon, amount, usual, reason, question }) => {
            const isOpen = openLines.includes(label)
            return (
              <li key={label} className={styles.line}>
                <h2>
                  <button type="button" aria-expanded={isOpen} onClick={() => toggle(label)}>
                    <img src={icon} alt="" />
                    {label}
                    <span className={styles.tag}>Above range</span>
                    <img className={styles.chevron} src={chevronDownIcon} alt="" />
                  </button>
                </h2>
                <p className={styles.amount}>{amount}</p>
                <p className={styles.usual}>{usual}</p>
                {isOpen && (
                  <div className={styles.details}>
                    {/* The design only has the explanation for "Crew". */}
                    <p>{reason ?? 'Aira has no notes on this line yet.'}</p>
                    {question && <p className={styles.question}>{question}</p>}
                  </div>
                )}
              </li>
            )
          })}
        </ul>

        <section className={styles.sheet} data-surface="sheet" data-enter="3">
          <div className={styles.sheetTitle}>
            <h2>Inside their usual range</h2>
            <span>{linesInsideRange.length} lines</span>
          </div>
          <ul className={styles.inside}>
            {linesInsideRange.map(({ label, icon, usual, amount, hourly }) => (
              <li key={label}>
                <img src={icon} alt="" />
                <div>
                  <h3>{label}</h3>
                  <p>Usual {usual}</p>
                </div>
                <strong>
                  {amount}
                  {hourly && <span> an hour</span>}
                </strong>
              </li>
            ))}
          </ul>
        </section>
      </main>

      <div className={styles.footer} data-surface="footer" data-enter="4">
        <button type="button" className={styles.done} onClick={onDone}>
          Done
        </button>
        <button type="button" className={styles.remove} onClick={onRemove}>
          Remove this proforma
        </button>
      </div>
    </>
  )
}
