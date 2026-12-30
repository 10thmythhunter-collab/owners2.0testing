import chevronIcon from '../../assets/chevron-down-light.svg'
import { PageHeader } from '../../components/PageHeader'
import { SwitchCard } from '../../components/SwitchCard'
import { ThemeToggle } from '../../components/ThemeToggle'
import type { Theme } from '../../theme'
import styles from './SettingsPage.module.css'

const APP_VERSION = '1.1.2'

type Props = {
  theme: Theme
  onThemeChange: (theme: Theme) => void
  onBack: () => void
}

export function SettingsPage({ theme, onThemeChange, onBack }: Props) {
  const isDark = theme === 'dark'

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
          <SwitchCard title="App theme" note={`Change app theme to ${isDark ? 'light' : 'dark'}`}>
            <ThemeToggle isDark={isDark} onChange={(next) => onThemeChange(next ? 'dark' : 'light')} />
          </SwitchCard>
        </div>
      </main>
    </>
  )
}
