import { scrollToTop, type Route } from '../../navigation'
import { BuyersPage } from './BuyersPage'
import { CounselPage } from './CounselPage'
import { DealPage } from './DealPage'
import { OfferPage } from './OfferPage'
import { OffersPage } from './OffersPage'
import { OverviewPage } from './OverviewPage'
import { counselFirms, newSale, type Sale } from './sale'
import { SoldPage } from './SoldPage'

type Props = {
  route: Route
  sale: Sale
  onChange: (sale: Sale) => void
  open: (route: Route) => void
  onBack: () => void
  /** Home, scrolled to the aircraft the owner is watching. */
  onOpenWatched: () => void
}

/** Every screen of a quick sale, from the likely price to the money arriving. */
export function SellFlow({ route, sale, onChange, open, onBack, onOpenWatched }: Props) {
  const openAira = () => open('aira')

  function go(next: Route, changes: Partial<Sale>) {
    onChange({ ...sale, ...changes })
    open(next)
  }

  switch (route) {
    case 'sell-buyers':
      return (
        <BuyersPage
          // The offers arrive right away, because there are no real buyers to wait for.
          onOkay={() => go('home', { status: 'offers' })}
          onCancel={() => go('home', newSale)}
          onBack={onBack}
        />
      )
    case 'sell-offers':
      return (
        <OffersPage
          offer={sale.offer}
          onSelect={(offer) => onChange({ ...sale, offer })}
          onAccept={() => open('sell-offer')}
          onDecline={() => go('home', newSale)}
          onOpenAira={openAira}
          onBack={onBack}
        />
      )
    case 'sell-offer':
      return <OfferPage offer={sale.offer} onAccept={() => open('sell-counsel')} onBack={onBack} />
    case 'sell-counsel':
      return (
        <CounselPage
          counsel={sale.counsel ?? counselFirms[1]}
          onContinue={(counsel) => go('sell-deal', { status: 'deal', stage: 'agreement', counsel })}
          onBack={onBack}
        />
      )
    case 'sell-deal':
      return (
        <DealPage
          sale={sale}
          onStage={(stage, changes) => {
            onChange({ ...sale, ...changes, stage })
            scrollToTop()
          }}
          onSold={() => go('sell-sold', { status: 'sold' })}
          // The offer is accepted, so the way back is home and not the screens before it.
          onBack={() => go('home', { status: 'deal' })}
        />
      )
    case 'sell-sold':
      return (
        <SoldPage
          sale={sale}
          onLookNext={() => {
            onChange(newSale)
            onOpenWatched()
          }}
          onGoHome={() => go('home', newSale)}
          onOpenAira={openAira}
        />
      )
    default:
      return (
        <OverviewPage
          onAsk={() => go('sell-buyers', { status: 'pricing' })}
          onOpenAira={openAira}
          onBack={onBack}
        />
      )
  }
}
