import type { ReactNode } from 'react'
import type { Theme } from '../theme'
import { SkyBackground } from './SkyBackground'
import { StatusBar } from './StatusBar'
import styles from './Screen.module.css'

/** Shared base of every page: sky and status bar. */
export function Screen({ theme, children }: { theme: Theme; children: ReactNode }) {
  return (
    <div className={styles.page} data-page>
      <SkyBackground theme={theme} />
      <StatusBar />
      {children}
    </div>
  )
}
