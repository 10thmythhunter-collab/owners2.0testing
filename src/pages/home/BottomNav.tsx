import { useState } from 'react'
import homeIcon from '../../assets/tab-home.svg'
import listingIcon from '../../assets/tab-listing.svg'
import notificationLightIcon from '../../assets/tab-notification-light.svg'
import notificationIcon from '../../assets/tab-notification.svg'
import profileIcon from '../../assets/tab-profile.svg'
import { AiOrb } from '../../components/AiOrb'
import type { Variant } from '../../variant'
import styles from './BottomNav.module.css'

const tabs = [
  { label: 'Home', icon: homeIcon },
  { label: 'Listing', icon: listingIcon, className: styles.listingIcon },
  { label: 'Notification', icon: notificationIcon, iconOnGlass: notificationLightIcon, className: styles.notificationIcon },
  { label: 'Profile', icon: profileIcon },
]

export function BottomNav({ variant, onOpenAira }: { variant: Variant; onOpenAira: () => void }) {
  const [activeTab, setActiveTab] = useState('Home')

  return (
    <div className={styles.dock}>
      <nav className={styles.bar} data-surface="bar" data-enter="4" aria-label="Main">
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

      <button
        type="button"
        className={styles.orbButton}
        data-enter="4"
        aria-label="AI assistant"
        onClick={onOpenAira}
      >
        <AiOrb size={62} />
      </button>
    </div>
  )
}
