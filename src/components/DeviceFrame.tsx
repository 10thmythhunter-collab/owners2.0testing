import type { ReactNode } from 'react'
import aluminum from '../assets/device/aluminum.svg'
import bezel from '../assets/device/bezel.svg'
import buttons from '../assets/device/buttons.svg'
import cameraGlintBottom from '../assets/device/camera-glint-bottom.svg'
import cameraGlintTop from '../assets/device/camera-glint-top.svg'
import cameraLens from '../assets/device/camera-lens.svg'
import cameraRing from '../assets/device/camera-ring.svg'
import powerReflection from '../assets/device/power-reflection.svg'
import rimShading from '../assets/device/rim-shading.svg'
import speakerCutout from '../assets/device/speaker-cutout.svg'
import styles from './DeviceFrame.module.css'

/** Shows the app inside an iPhone on large screens; on phones it adds nothing. */
export function DeviceFrame({ children }: { children: ReactNode }) {
  return (
    <div className={styles.stage}>
      <div className={styles.device}>
        <div className={styles.screen}>
          <div className={styles.scroller} data-scroller>{children}</div>
        </div>

        <div className={styles.phone} aria-hidden="true">
          <img className={styles.buttons} src={buttons} alt="" />
          <img className={styles.aluminum} src={aluminum} alt="" />
          <img className={styles.rim} src={rimShading} alt="" />
          <img className={styles.bezel} src={bezel} alt="" />
          <i className={styles.antennaTopLeft} />
          <i className={styles.antennaTopRight} />
          <i className={styles.antennaBottomLeft} />
          <i className={styles.antennaBottomRight} />
          <img className={styles.cameraRing} src={cameraRing} alt="" />
          <img className={styles.cameraLens} src={cameraLens} alt="" />
          <img className={styles.cameraGlintTop} src={cameraGlintTop} alt="" />
          <img className={styles.cameraGlintBottom} src={cameraGlintBottom} alt="" />
          <img className={styles.speaker} src={speakerCutout} alt="" />
          <div className={styles.reflections}>
            <i className={styles.actionButton} />
            <i className={styles.volumeUp} />
            <i className={styles.volumeDown} />
            <img className={styles.power} src={powerReflection} alt="" />
          </div>
        </div>
      </div>
    </div>
  )
}
