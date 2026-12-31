import { useState } from 'react'
import { BottomNav } from './components/BottomNav'
import { DeviceFrame } from './components/DeviceFrame'
import { Screen } from './components/Screen'
import { useRoute } from './navigation'
import { AiraPage } from './pages/aira/AiraPage'
import { CostToRunPage } from './pages/cost/CostToRunPage'
import { ProformaPage } from './pages/cost/ProformaPage'
import { HomePage } from './pages/home/HomePage'
import { NotificationsPage } from './pages/notifications/NotificationsPage'
import { newSale, saleRoute } from './pages/sell/sale'
import { SellFlow } from './pages/sell/SellFlow'
import { SettingsPage } from './pages/settings/SettingsPage'
import { applyTheme, getSavedTheme, saveTheme, type Theme } from './theme'

function App() {
  const [theme, setTheme] = useState(getSavedTheme)
  const { route, open, goBack } = useRoute()
  const [hasProforma, setHasProforma] = useState(route === 'proforma')

  const [sale, setSale] = useState(newSale)

  function changeTheme(next: Theme) {
    setTheme(next)
    applyTheme(next)
    saveTheme(next)
  }

  function openWatchedAircraft() {
    open('home')
    // After the home screen is on the page and at its top.
    window.setTimeout(() => {
      document.getElementById('watched-aircraft')?.scrollIntoView({ block: 'center' })
    })
  }

  return (
    <DeviceFrame>
      <Screen theme={theme}>
        {route === 'cost-to-run' ? (
          <CostToRunPage
            hasProforma={hasProforma}
            onProformaAdded={() => {
              setHasProforma(true)
              open('proforma')
            }}
            onOpenProforma={() => open('proforma')}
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
        ) : route === 'notifications' ? (
          <NotificationsPage onBack={goBack} />
        ) : route === 'settings' ? (
          <SettingsPage theme={theme} onThemeChange={changeTheme} onBack={goBack} />
        ) : route !== 'home' ? (
          <SellFlow
            route={route}
            sale={sale}
            onChange={setSale}
            open={open}
            onBack={goBack}
            onOpenWatched={openWatchedAircraft}
          />
        ) : (
          <HomePage
            sale={sale}
            onOpenSale={() => open(saleRoute[sale.status])}
            onOpenCost={() => open('cost-to-run')}
            onOpenSettings={() => open('settings')}
          />
        )}

        {(route === 'home' || route === 'cost-to-run' || route === 'notifications') && (
          <BottomNav
            route={route}
            // Notifications can be opened from any screen, so "back" isn't always home.
            onOpenHome={() => (route === 'notifications' ? open('home') : goBack())}
            onOpenNotifications={() => open('notifications')}
            onOpenAira={() => open('aira')}
          />
        )}
      </Screen>
    </DeviceFrame>
  )
}

export default App
