import { useState, type CSSProperties } from 'react'
import homeIcon from '../assets/tab-home.svg'
import listingIcon from '../assets/tab-listing.svg'
import notificationIcon from '../assets/tab-notification.svg'
import profileIcon from '../assets/tab-profile.svg'
import { AiOrb } from './AiOrb'
import type { Route } from '../navigation'
import styles from './BottomNav.module.css'

const tabs = [
  { label: 'Home', icon: homeIcon },
  { label: 'Listing', icon: listingIcon },
  { label: 'Notification', icon: notificationIcon, className: styles.notificationIcon, isUnread: true },
  { label: 'Profile', icon: profileIcon },
]

type Props = {
  /** The screen above the dock. */
  route: Route
  onOpenHome: () => void
  onOpenNotifications: () => void
  onOpenAira: () => void
}

/* Every other screen with the dock belongs to "Home" for now. */
const tabFor = (route: Route) => (route === 'notifications' ? 'Notification' : 'Home')

/** Dock shared by the main screens. It stays in place while the screen above it changes. */
export function BottomNav({ route, onOpenHome, onOpenNotifications, onOpenAira }: Props) {
  const [activeTab, setActiveTab] = useState(tabFor(route))
  const [hasMoved, setHasMoved] = useState(false)
  const activeIndex = tabs.findIndex(({ label }) => label === activeTab)

  const [shownRoute, setShownRoute] = useState(route)
  if (route !== shownRoute) {
    setShownRoute(route)
    setActiveTab(tabFor(route))
  }

  function choose(label: string) {
    if (label !== activeTab) setHasMoved(true)
    setActiveTab(label)
    if (label === 'Home' && route !== 'home') onOpenHome()
    if (label === 'Notification' && route !== 'notifications') onOpenNotifications()
  }

  return (
    <div className={styles.dock}>
      <nav className={styles.bar} data-surface="bar" data-enter="4" aria-label="Main">
        <span
          className={styles.highlight}
          style={{ '--index': activeIndex, '--count': tabs.length } as CSSProperties}
          aria-hidden="true"
        >
          {/* A new key restarts the stretch each time the highlight sets off. */}
          <i key={activeTab} className={hasMoved ? styles.stretch : undefined} />
        </span>
        {tabs.map(({ label, icon, className, isUnread }) => (
          <button
            key={label}
            type="button"
            className={styles.tab}
            aria-label={isUnread ? `${label}, unread` : label}
            aria-current={label === activeTab ? 'page' : undefined}
            onClick={() => choose(label)}
          >
            <span className={styles.icon}>
              <img className={className} src={icon} alt="" />
              {isUnread && <i className={styles.dot} />}
            </span>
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
