import { useState } from 'react'
import { DeviceFrame } from './components/DeviceFrame'
import { Screen } from './components/Screen'
import { useRoute } from './navigation'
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
        ) : (
          <HomePage
            variant={variant}
            onVariantChange={changeVariant}
            onOpenCost={() => open('cost-to-run')}
          />
        )}
      </Screen>
    </DeviceFrame>
  )
}

export default App
