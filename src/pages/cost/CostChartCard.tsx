import { useState, type CSSProperties, type PointerEvent } from 'react'
import gridline from '../../assets/chart-gridline.svg'
import compareIcon from '../../assets/compare.svg'
import styles from './CostChartCard.module.css'
import { useAnimatedNumber } from './useAnimatedNumber'

const axis = ['$4.2M', '$3.9M', '$3.6M', '$3.3M', '$3M']

/* Bar heights in pixels, taken from the design. */
const bars = [
  5, 7, 9, 12, 14, 17, 20, 22, 25, 29, 32, 36, 39, 43, 48, 52, 57, 62, 67, 73, 79, 85, 92, 99, 106,
  114, 122, 131, 140, 150,
]

/* Yearly cost = fixed costs (sum of the "Fixed" list) + cost of every hour flown.
   At 380 hours this gives the $3.7M and $9,830 per flight hour from the design. */
const FIXED_COST = 1_302_000
const COST_PER_HOUR = 6_403.7

const FIRST_HOURS = 300
const LAST_HOURS = 450
const NOW_HOURS = 380
const NOW_BAR = 15

function hoursAt(bar: number) {
  if (bar === NOW_BAR) return NOW_HOURS
  return Math.round(FIRST_HOURS + ((LAST_HOURS - FIRST_HOURS) * bar) / (bars.length - 1))
}

/** Short tick on Android. Safari on iPhone has no vibration API, so nothing happens there. */
function hapticTick() {
  navigator.vibrate?.(10)
}

export function CostChartCard() {
  const [activeBar, setActiveBar] = useState<number | null>(null)
  const hours = hoursAt(activeBar ?? NOW_BAR)
  const cost = FIXED_COST + COST_PER_HOUR * hours
  const shownCost = useAnimatedNumber(cost)
  const shownPerHour = useAnimatedNumber(cost / hours)

  function followPointer(event: PointerEvent<HTMLDivElement>) {
    const { left, width } = event.currentTarget.getBoundingClientRect()
    const position = Math.floor(((event.clientX - left) / width) * bars.length)
    const bar = Math.max(0, Math.min(bars.length - 1, position))
    // Only while sliding, so a touch that starts a page scroll stays silent.
    if (event.type === 'pointermove' && event.pointerType === 'touch' && bar !== activeBar) {
      hapticTick()
    }
    setActiveBar(bar)
  }

  return (
    <section className={styles.card} data-surface="hero" data-enter="2">
      <div className={styles.top}>
        <div>
          <p className={styles.label}>Typical cost to run, a year</p>
          <p className={styles.total}>
            ${(shownCost / 1_000_000).toFixed(activeBar === null ? 1 : 2)}M
          </p>
          <p className={styles.perHour}>
            <strong>${Math.round(shownPerHour).toLocaleString('en-US')}</strong> Per flight hour
          </p>
        </div>
        <button type="button" className={styles.compare} aria-label="Compare">
          <img src={compareIcon} alt="" />
        </button>
      </div>

      <div>
        <div
          role="img"
          aria-label="Yearly cost rises from about $3M at 300 flight hours to $4.2M at 450 hours"
          className={styles.chart}
          onPointerDown={followPointer}
          onPointerMove={followPointer}
          onPointerLeave={() => setActiveBar(null)}
        >
          <div className={styles.plot}>
            {axis.map((label, index) => (
              <div key={label} className={styles.gridline} style={{ top: 4 + index * 30 }}>
                <span>{label}</span>
                <img src={gridline} alt="" />
              </div>
            ))}
            <div className={styles.bars}>
              {bars.map((height, index) => (
                <i
                  key={height}
                  className={index === activeBar ? styles.active : undefined}
                  style={{ '--height': `${height}px`, '--bar': index } as CSSProperties}
                />
              ))}
            </div>
          </div>
          <div className={styles.baseBars}>
            {bars.map((height, index) => (
              <i
                key={height}
                className={index === activeBar ? styles.active : undefined}
                style={{ '--bar': index } as CSSProperties}
              />
            ))}
          </div>
        </div>
        <div className={styles.hours}>
          <span>300h</span>
          <strong>
            {hours}h{hours === NOW_HOURS && ' · Now'}
          </strong>
          <span>450h</span>
        </div>
      </div>

      <div className={styles.forecast}>
        <div>
          <h2>Likely value in a year</h2>
          <p>
            Against $20.9M today
            <br />
            about $1.1M lower
          </p>
        </div>
        <strong>$19.8M</strong>
      </div>
    </section>
  )
}
