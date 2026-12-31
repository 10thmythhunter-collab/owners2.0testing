import { AircraftHero } from './AircraftHero'
import { AircraftSheet } from './AircraftSheet'
import { Greeting } from './Greeting'
import { MarketCard } from './MarketCard'
import { QuickActions } from './QuickActions'
import { SaleCard } from './SaleCard'
import type { Sale } from '../sell/sale'

type Props = {
  onOpenCost: () => void
  onOpenSettings: () => void
  sale: Sale
  onOpenSale: () => void
}

export function HomePage({ onOpenCost, onOpenSettings, sale, onOpenSale }: Props) {
  return (
    <>
      <Greeting onOpenSettings={onOpenSettings} />
      <main>
        <AircraftHero onOpenCost={onOpenCost} />
        {sale.status === 'offers' || sale.status === 'deal' ? (
          <SaleCard sale={sale} onOpen={onOpenSale} />
        ) : (
          <QuickActions onSell={onOpenSale} />
        )}
        <MarketCard />
        <AircraftSheet />
      </main>
    </>
  )
}
