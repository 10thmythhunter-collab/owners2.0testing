import { useState } from 'react'
import { DeviceFrame } from './components/DeviceFrame'
import { VariantSwitch } from './components/VariantSwitch'
import { HomePage } from './pages/home/HomePage'
import { getInitialVariant, saveVariant, type Variant } from './variant'

function App() {
  const [variant, setVariant] = useState(getInitialVariant)

  function changeVariant(next: Variant) {
    setVariant(next)
    saveVariant(next)
  }

  return (
    <>
      <DeviceFrame>
        <HomePage variant={variant} />
      </DeviceFrame>
      <VariantSwitch value={variant} onChange={changeVariant} />
    </>
  )
}

export default App
