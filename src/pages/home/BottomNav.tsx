import { useState } from 'react'
import sparklesIcon from '../../assets/sparkles.svg'
import homeIcon from '../../assets/tab-home.svg'
import notificationLightIcon from '../../assets/tab-notification-light.svg'
import notificationIcon from '../../assets/tab-notification.svg'
import profileIcon from '../../assets/tab-profile.svg'
import settingsIcon from '../../assets/tab-settings.svg'
import SignalOrb from '../../components/SignalOrb'
import type { Variant } from '../../variant'
import styles from './BottomNav.module.css'

const tabs = [
  { label: 'Home', icon: homeIcon },
  { label: 'Settings', icon: settingsIcon },
  { label: 'Notification', icon: notificationIcon, iconOnGlass: notificationLightIcon, className: styles.notificationIcon },
  { label: 'Profile', icon: profileIcon },
]

export function BottomNav({ variant }: { variant: Variant }) {
  const [activeTab, setActiveTab] = useState('Home')

  return (
    <div className={styles.dock}>
      <nav className={styles.bar} data-surface="bar" aria-label="Main">
        {tabs.map(({ label, icon, iconOnGlass, className }) => (
          <button
            key={label}
            type="button"
            className={styles.tab}
            aria-current={label === activeTab ? 'page' : undefined}
            onClick={() => setActiveTab(label)}
          >
            <span className={styles.icon}>
              <img className={className} src={(variant === 'b' && iconOnGlass) || icon} alt="" />
            </span>
            {label}
          </button>
        ))}
      </nav>

      <button type="button" className={styles.orb} aria-label="AI assistant">
        <span className={styles.orbBackground} aria-hidden="true">
          <SignalOrb
            className={styles.orbCloud}
            state="thinking"
            size={62}
            speed={0.7}
            color="#395bb6"
            highlight="#aacae9"
          />
        </span>
        <img className={styles.orbIcon} src={sparklesIcon} alt="" />
      </button>
    </div>
  )
}
