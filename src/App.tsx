import { useState } from 'react'
import { DeviceFrame } from './components/DeviceFrame'
import { Screen } from './components/Screen'
import { useRoute } from './navigation'
import { AiraPage } from './pages/aira/AiraPage'
import { CostToRunPage } from './pages/cost/CostToRunPage'
import { ProformaPage } from './pages/cost/ProformaPage'
import { HomePage } from './pages/home/HomePage'
import { getInitialVariant, saveVariant, type Variant } from './variant'

function App() {
  const [variant, setVariant] = useState(getInitialVariant)
  const { route, open, goBack } = useRoute()
  const [hasProforma, setHasProforma] = useState(route === 'proforma')

  function changeVariant(next: Variant) {
    setVariant(next)
    saveVariant(next)
  }

  return (
    <DeviceFrame>
      <Screen variant={variant}>
        {route === 'cost-to-run' ? (
          <CostToRunPage
            variant={variant}
            hasProforma={hasProforma}
            onProformaAdded={() => {
              setHasProforma(true)
              open('proforma')
            }}
            onOpenProforma={() => open('proforma')}
            onOpenAira={() => open('aira')}
            onBack={goBack}
          />
        ) : route === 'proforma' ? (
          <ProformaPage
            onDone={goBack}
            onRemove={() => {
              setHasProforma(false)
              goBack()
            }}
          />
        ) : route === 'aira' ? (
          <AiraPage onBack={goBack} />
        ) : (
          <HomePage
            variant={variant}
            onVariantChange={changeVariant}
            onOpenCost={() => open('cost-to-run')}
            onOpenAira={() => open('aira')}
          />
        )}
      </Screen>
    </DeviceFrame>
  )
}

export default App
