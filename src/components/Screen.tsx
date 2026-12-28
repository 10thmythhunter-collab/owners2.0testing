import type { ReactNode } from 'react'
import type { Variant } from '../variant'
import { SkyBackground } from './SkyBackground'
import { StatusBar } from './StatusBar'
import styles from './Screen.module.css'

/** Shared base of every page: sky, status bar and the A/B design option. */
export function Screen({ variant, children }: { variant: Variant; children: ReactNode }) {
  return (
    <div className={styles.page} data-variant={variant}>
      <SkyBackground />
      <StatusBar />
      {children}
    </div>
  )
}
