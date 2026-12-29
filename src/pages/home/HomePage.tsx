import { BottomNav } from '../../components/BottomNav'
import { VariantSwitch } from '../../components/VariantSwitch'
import { SHOW_VARIANT_SWITCH, type Variant } from '../../variant'
import { AircraftHero } from './AircraftHero'
import { AircraftSheet } from './AircraftSheet'
import { Greeting } from './Greeting'
import { MarketCard } from './MarketCard'
import { QuickActions } from './QuickActions'

type Props = {
  variant: Variant
  onVariantChange: (variant: Variant) => void
  onOpenCost: () => void
  onOpenAira: () => void
}

export function HomePage({ variant, onVariantChange, onOpenCost, onOpenAira }: Props) {
  return (
    <>
      {SHOW_VARIANT_SWITCH && <VariantSwitch value={variant} onChange={onVariantChange} />}
      <Greeting />
      <main>
        <AircraftHero onOpenCost={onOpenCost} />
        <QuickActions />
        <MarketCard />
        <AircraftSheet />
      </main>
      <BottomNav variant={variant} onOpenAira={onOpenAira} />
    </>
  )
}
