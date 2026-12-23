import { useState } from 'react'
import { DeviceFrame } from './components/DeviceFrame'
import { HomePage } from './pages/home/HomePage'
import { getInitialVariant, saveVariant, type Variant } from './variant'

function App() {
  const [variant, setVariant] = useState(getInitialVariant)

  function changeVariant(next: Variant) {
    setVariant(next)
    saveVariant(next)
  }

  return (
    <DeviceFrame>
      <HomePage variant={variant} onVariantChange={changeVariant} />
    </DeviceFrame>
  )
}

export default App
