import { SkyBackground } from '../../components/SkyBackground'
import type { Variant } from '../../variant'
import { AircraftHero } from './AircraftHero'
import { AircraftSheet } from './AircraftSheet'
import { BottomNav } from './BottomNav'
import { MarketCard } from './MarketCard'
import { QuickActions } from './QuickActions'
import { StatusBar } from './StatusBar'
import styles from './HomePage.module.css'

export function HomePage({ variant }: { variant: Variant }) {
  return (
    <div className={styles.page} data-variant={variant}>
      <SkyBackground />
      <StatusBar />
      <main>
        <AircraftHero />
        <QuickActions />
        <MarketCard />
        <AircraftSheet />
      </main>
      <BottomNav variant={variant} />
    </div>
  )
}
