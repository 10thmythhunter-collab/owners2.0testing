import { useLayoutEffect, useRef, useState, type ChangeEvent } from 'react'
import arrowDownIcon from '../../assets/arrow-down.svg'
import circleCheckIcon from '../../assets/circle-check.svg'
import infoIcon from '../../assets/info.svg'
import { Modal } from '../../components/Modal'
import styles from './CompareModal.module.css'
import { NOW_HOURS, USUAL_RANGE, yearlyCost } from './costModel'

/* Below this the number is still being typed, so there is nothing to compare yet. */
const SMALLEST_AMOUNT = 100_000
const MAX_DIGITS = 9

const format = (amount: number) => amount.toLocaleString('en-US')

function compare(amount: number) {
  const typical = yearlyCost(NOW_HOURS)
  const percent = Math.round((amount / typical - 1) * 100)
  const position =
    percent === 0 ? 'in line with' : `${Math.abs(percent)}% ${percent > 0 ? 'above' : 'below'}`
  const range = amount > USUAL_RANGE.to ? 'Above' : amount < USUAL_RANGE.from ? 'Below' : 'Inside'

  return {
    isUsual: range === 'Inside',
    headline: `$${format(amount)} is ${position} typical for ${NOW_HOURS} hours`,
    detail: `${range} the usual range of ${USUAL_RANGE.label}. The proforma shows which lines explain it.`,
  }
}

export function CompareModal({ onClose }: { onClose: () => void }) {
  const [digits, setDigits] = useState('')
  const inputRef = useRef<HTMLInputElement>(null)
  /* Digits to the right of the cursor; keeps it in place when the commas move. */
  const digitsAfterCursor = useRef(0)

  const amount = Number(digits)
  const value = digits && format(amount)
  const result = amount >= SMALLEST_AMOUNT ? compare(amount) : null

  function change({ target }: ChangeEvent<HTMLInputElement>) {
    const cursor = target.selectionStart ?? target.value.length
    digitsAfterCursor.current = target.value.slice(cursor).replace(/\D/g, '').length
    setDigits(target.value.replace(/\D/g, '').replace(/^0+/, '').slice(0, MAX_DIGITS))
  }

  useLayoutEffect(() => {
    const input = inputRef.current!
    if (document.activeElement !== input) return
    let position = value.length
    for (let left = digitsAfterCursor.current; left > 0 && position > 0; position--) {
      if (value[position - 1] !== ',') left--
    }
    input.setSelectionRange(position, position)
  }, [value])

  return (
    <Modal title="Compare it with yours" onClose={onClose}>
      <label className={styles.card}>
        <span className={styles.question}>What did it cost last year, in total?</span>
        <span className={styles.amount} data-empty={!digits || undefined}>
          $
          <input
            ref={inputRef}
            type="text"
            inputMode="numeric"
            autoComplete="off"
            placeholder="0"
            value={value}
            onChange={change}
          />
        </span>
      </label>

      <span className={styles.arrow}>
        <img src={arrowDownIcon} alt="" />
      </span>

      <div className={styles.card} aria-live="polite">
        {result ? (
          <>
            <p className={styles.headline}>
              <img className={result.isUsual ? undefined : styles.info} src={result.isUsual ? circleCheckIcon : infoIcon} width="22" height="22" alt="" />
              {result.headline}
            </p>
            <p className={styles.detail}>{result.detail}</p>
          </>
        ) : (
          <div className={styles.waiting}>
            <p className={styles.headline}>See how your cost compares</p>
            <p className={styles.detail}>
              Enter last year’s total and we’ll check it against typical for {NOW_HOURS} hours.
            </p>
          </div>
        )}
      </div>
    </Modal>
  )
}
