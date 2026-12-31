import batteryIcon from '../assets/battery.svg'
import wifiIcon from '../assets/wifi.svg'
import styles from './StatusBar.module.css'

/** Mock iPhone status bar inside the device frame. Real phones show their own, over a blurred strip. */
export function StatusBar() {
  return (
    <>
      <div className={styles.blur} aria-hidden="true" />
      <div className={styles.bar} aria-hidden="true">
        <span className={styles.time}>9:41</span>
        <span className={styles.island} />
        <span className={styles.levels}>
          <span className={styles.cellular}>
            <i />
            <i />
            <i />
            <i />
          </span>
          <img src={wifiIcon} alt="" />
          <img src={batteryIcon} alt="" />
        </span>
      </div>
    </>
  )
}
