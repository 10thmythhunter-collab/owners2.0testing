import { AircraftHero } from './AircraftHero'
import { AircraftSheet } from './AircraftSheet'
import { Greeting } from './Greeting'
import { MarketCard } from './MarketCard'
import { QuickActions } from './QuickActions'

type Props = {
  onOpenCost: () => void
  onOpenSettings: () => void
}

export function HomePage({ onOpenCost, onOpenSettings }: Props) {
  return (
    <>
      <Greeting onOpenSettings={onOpenSettings} />
      <main>
        <AircraftHero onOpenCost={onOpenCost} />
        <QuickActions />
        <MarketCard />
        <AircraftSheet />
      </main>
    </>
  )
}
