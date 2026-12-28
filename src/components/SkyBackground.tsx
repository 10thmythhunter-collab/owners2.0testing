import { useCallback, useState } from 'react'
import UnicornScene from 'unicornstudio/react'
import styles from './SkyBackground.module.css'

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Animated sky (Unicorn Studio) that stays still behind the scrolling page.
 * The plain blue sky shows first; once the scene is ready, the sun and its rays fade in.
 * This component stays mounted between screens, so the intro only plays when the app loads.
 */
export function SkyBackground() {
  const [intro, setIntro] = useState<'waiting' | 'playing' | 'done'>('waiting')
  const startIntro = useCallback(() => setIntro(prefersReducedMotion ? 'done' : 'playing'), [])

  return (
    <div className={styles.sky} aria-hidden="true">
      <div
        className={styles.scene}
        data-intro={intro}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) setIntro('done')
        }}
      >
        <UnicornScene
          projectId="0UVk1FHd3G5pNhsm3uO6"
          width="100%"
          height="100%"
          scale={1}
          dpi={1.5}
          lazyLoad={false}
          paused={prefersReducedMotion}
          onLoad={startIntro}
        />
      </div>
    </div>
  )
}
