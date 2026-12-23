import UnicornScene from 'unicornstudio/react'
import styles from './SkyBackground.module.css'

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/** Animated sky (Unicorn Studio) that stays still behind the scrolling page. */
export function SkyBackground() {
  return (
    <div className={styles.sky} aria-hidden="true">
      <UnicornScene
        projectId="0UVk1FHd3G5pNhsm3uO6"
        width="100%"
        height="100%"
        scale={1}
        dpi={1.5}
        lazyLoad={false}
        paused={prefersReducedMotion}
      />
    </div>
  )
}
