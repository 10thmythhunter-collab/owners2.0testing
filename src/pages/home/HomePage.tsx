import { SkyBackground } from '../../components/SkyBackground'
import { VariantSwitch } from '../../components/VariantSwitch'
import type { Variant } from '../../variant'
import { AircraftHero } from './AircraftHero'
import { AircraftSheet } from './AircraftSheet'
import { BottomNav } from './BottomNav'
import { MarketCard } from './MarketCard'
import { QuickActions } from './QuickActions'
import { StatusBar } from './StatusBar'
import styles from './HomePage.module.css'

type Props = { variant: Variant; onVariantChange: (variant: Variant) => void }

export function HomePage({ variant, onVariantChange }: Props) {
  return (
    <div className={styles.page} data-variant={variant}>
      <SkyBackground />
      <StatusBar />
      <VariantSwitch value={variant} onChange={onVariantChange} />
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
