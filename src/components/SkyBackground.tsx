import { useCallback, useState } from 'react'
import UnicornScene from 'unicornstudio/react'
import type { Theme } from '../theme'
import styles from './SkyBackground.module.css'

/* Unicorn Studio projects: the sun and the moon. */
const SCENES: Record<Theme, string> = {
  light: '0UVk1FHd3G5pNhsm3uO6',
  dark: 'ZCi9mDEhHwSLZIGcadCE',
}

const prefersReducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches

/**
 * Animated sky that stays still behind the scrolling page. When the theme changes, the new sky
 * fades in over the old one, which is then removed, so only one scene keeps running.
 */
export function SkyBackground({ theme }: { theme: Theme }) {
  const [settled, setSettled] = useState(theme)
  const skies = settled === theme || prefersReducedMotion ? [theme] : [settled, theme]

  return (
    <div className={styles.sky} aria-hidden="true">
      {skies.map((sky) => (
        <Sky key={sky} theme={sky} isEntering={sky !== settled} onEntered={() => setSettled(sky)} />
      ))}
    </div>
  )
}

type SkyProps = { theme: Theme; isEntering: boolean; onEntered: () => void }

/**
 * The plain sky shows first; once the scene is ready, the light and its rays fade in.
 * The first sky stays mounted between screens, so the long intro only plays when the app loads.
 */
function Sky({ theme, isEntering, onEntered }: SkyProps) {
  const [intro, setIntro] = useState<'waiting' | 'playing' | 'fading' | 'done'>('waiting')
  const [isFirst] = useState(!isEntering)
  const startIntro = useCallback(
    () => setIntro(prefersReducedMotion ? 'done' : isFirst ? 'playing' : 'fading'),
    [isFirst],
  )

  return (
    <div
      className={styles.layer}
      data-sky={theme}
      data-entering={isEntering || undefined}
      onAnimationEnd={(event) => {
        if (event.target === event.currentTarget) onEntered()
      }}
    >
      <div
        className={styles.scene}
        data-intro={intro}
        onAnimationEnd={(event) => {
          if (event.target === event.currentTarget) setIntro('done')
        }}
      >
        <UnicornScene
          projectId={SCENES[theme]}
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
