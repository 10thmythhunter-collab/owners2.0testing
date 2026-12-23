import aircraftImage from '../../assets/aircraft-hero.png'
import arrowRightIcon from '../../assets/arrow-right.svg'
import cessnaLogo from '../../assets/cessna-logo.svg'
import chevronDownIcon from '../../assets/chevron-down.svg'
import dividerHero from '../../assets/divider-hero.svg'
import dividerLogo from '../../assets/divider-logo.svg'
import flagUs from '../../assets/flag-us.png'
import planeShadow from '../../assets/plane-shadow-hero.svg'
import wavesIcon from '../../assets/waves.svg'
import styles from './AircraftHero.module.css'

export function AircraftHero() {
  return (
    <section className={styles.hero} data-surface="hero">
      <div className={styles.body}>
        <div className={styles.header}>
          <img src={cessnaLogo} alt="Cessna" />
          <span className={styles.logoDivider}>
            <img src={dividerLogo} alt="" />
          </span>
          <div className={styles.identity}>
            <h1>
              <button type="button" className={styles.selector}>
                Citation VII
                <img src={chevronDownIcon} alt="" />
              </button>
            </h1>
            <p className={styles.registration}>SN 2057 | N824DP</p>
          </div>
        </div>

        <img className={styles.divider} src={dividerHero} alt="" />

        <p className={styles.location}>
          <img src={flagUs} width="12" height="12" alt="" />
          <span className={styles.airportCode}>KADS</span>
          <span className={styles.airportName}>(Addison Airport - Texas, United States)</span>
        </p>

        <div className={styles.aircraft}>
          <div className={styles.aircraftCrop}>
            <img src={aircraftImage} alt="Citation VII" />
          </div>
          <img className={styles.aircraftShadow} src={planeShadow} alt="" />
        </div>

        <dl className={styles.prices}>
          <div>
            <dt>Estimated value</dt>
            <dd className={styles.value}>$14.2M</dd>
          </div>
          <div className={styles.cost}>
            <dt>Cost to run</dt>
            <dd>
              <strong>$3.7M</strong> / year
            </dd>
          </div>
        </dl>
      </div>

      <button type="button" className={styles.signals}>
        <span className={styles.chip}>
          <img src={wavesIcon} alt="" />
        </span>
        2 Trade up Signals
        <img className={styles.arrow} src={arrowRightIcon} alt="" />
      </button>
    </section>
  )
}
