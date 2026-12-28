import { useState } from 'react'
import { DeviceFrame } from './components/DeviceFrame'
import { Screen } from './components/Screen'
import { useRoute } from './navigation'
import { AiraPage } from './pages/aira/AiraPage'
import { requestTiltAccess } from './pages/aira/mascot/tilt'
import { CostToRunPage } from './pages/cost/CostToRunPage'
import { HomePage } from './pages/home/HomePage'
import { getInitialVariant, saveVariant, type Variant } from './variant'

function App() {
  const [variant, setVariant] = useState(getInitialVariant)
  const { route, open, goHome } = useRoute()

  function changeVariant(next: Variant) {
    setVariant(next)
    saveVariant(next)
  }

  return (
    <DeviceFrame>
      <Screen variant={variant}>
        {route === 'cost-to-run' ? (
          <CostToRunPage onBack={goHome} />
        ) : route === 'aira' ? (
          <AiraPage onBack={goHome} />
        ) : (
          <HomePage
            variant={variant}
            onVariantChange={changeVariant}
            onOpenCost={() => open('cost-to-run')}
            onOpenAira={() => {
              // Asked here because iOS only allows it straight after a tap.
              requestTiltAccess()
              open('aira')
            }}
          />
        )}
      </Screen>
    </DeviceFrame>
  )
}

export default App
