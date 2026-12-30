import { useState } from 'react'
import chevronIcon from '../../assets/chevron-down-light.svg'
import { PageHeader } from '../../components/PageHeader'
import { SwitchCard } from '../../components/SwitchCard'
import { ThemeToggle } from '../../components/ThemeToggle'
import styles from './SettingsPage.module.css'

const APP_VERSION = '1.1.2'

export function SettingsPage({ onBack }: { onBack: () => void }) {
  // Only the switch itself for now: the dark theme hasn't been designed yet.
  const [isDark, setIsDark] = useState(false)

  return (
    <>
      <PageHeader title="App settings" onBack={onBack} />

      <main className={styles.main}>
        <section data-enter="2">
          <h2>Legal</h2>
          {/* There is no privacy policy screen to open yet. */}
          <button type="button" className={styles.card}>
            Privacy policy
            <img src={chevronIcon} alt="" />
          </button>
        </section>

        <section data-enter="3">
          <h2>About</h2>
          <dl className={styles.card}>
            <div>
              <dt>Version</dt>
              <dd>{APP_VERSION}</dd>
            </div>
          </dl>
        </section>

        <div data-enter="4">
          <SwitchCard title="App theme" note="Change app theme to dark">
            <ThemeToggle isDark={isDark} onChange={setIsDark} />
          </SwitchCard>
        </div>
      </main>
    </>
  )
}
