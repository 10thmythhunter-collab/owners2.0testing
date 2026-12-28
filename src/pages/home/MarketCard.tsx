import dividerLegend from '../../assets/divider-legend.svg'
import dividerMarket from '../../assets/divider-market.svg'
import donutCap from '../../assets/donut-cap.svg'
import donutTrack from '../../assets/donut-track.svg'
import donutValue from '../../assets/donut-value.svg'
import styles from './MarketCard.module.css'

export function MarketCard() {
  return (
    <section className={styles.card} data-surface="card" data-enter="3">
      <h2 className={styles.title}>Citation VII on market</h2>

      <div className={styles.body}>
        <div className={styles.donut} aria-hidden="true">
          <img className={styles.donutTrack} src={donutTrack} alt="" />
          <img src={donutValue} alt="" />
          <img className={styles.capStart} src={donutCap} alt="" />
          <img className={styles.capEnd} src={donutCap} alt="" />
          <div className={styles.donutLabel}>
            <span>In total</span>
            <strong>419</strong>
          </div>
        </div>

        <dl className={styles.legend}>
          <div>
            <dt>In total</dt>
            <dd>419</dd>
          </div>
          <div className={styles.legendDivider} aria-hidden="true">
            <img src={dividerLegend} alt="" />
          </div>
          <div>
            <dt>For sale</dt>
            <dd>13</dd>
          </div>
        </dl>
      </div>

      <img className={styles.divider} src={dividerMarket} alt="" />

      <dl className={styles.stats}>
        <div>
          <dt>Fleet on sale</dt>
          <dd>2.6%</dd>
        </div>
        <div>
          <dt>Avg. time on market</dt>
          <dd>95 days</dd>
        </div>
      </dl>
    </section>
  )
}
