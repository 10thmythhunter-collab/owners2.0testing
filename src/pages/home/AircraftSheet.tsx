import { useState } from 'react'
import falconImage from '../../assets/aircraft-falcon-8x.png'
import eyeIcon from '../../assets/eye.svg'
import planeShadow from '../../assets/plane-shadow-card.svg'
import planeIcon from '../../assets/plane.svg'
import { SegmentedTabs } from '../../components/SegmentedTabs'
import styles from './AircraftSheet.module.css'

type TabId = 'match' | 'watching'

const tabs: { id: TabId; label: string; icon: string }[] = [
  { id: 'match', label: 'Match (3)', icon: planeIcon },
  { id: 'watching', label: 'Watching (8)', icon: eyeIcon },
]

// Placeholder data from the design; it only defines the "Watching" list.
const falcon = { name: 'Falcon 8x', years: '2008-2016', matching: 7, image: falconImage }
const aircraft = [
  { id: 1, ...falcon },
  { id: 2, ...falcon },
  { id: 3, ...falcon },
]

export function AircraftSheet() {
  const [activeTab, setActiveTab] = useState<TabId>('watching')

  return (
    <section id="watched-aircraft" className={styles.sheet} data-surface="sheet" data-enter="4">
      <SegmentedTabs tabs={tabs} active={activeTab} onChange={setActiveTab} />

      <ul className={styles.list}>
        {aircraft.map(({ id, name, years, matching, image }) => (
          <li key={id} className={styles.item}>
            <div className={styles.identity}>
              <h3>{name}</h3>
              <p>{years}</p>
              <span className={styles.badge}>{matching} aircrafts matching</span>
            </div>
            <div className={styles.photo}>
              <div className={styles.photoCrop}>
                <img src={image} alt="" />
              </div>
              <img className={styles.photoShadow} src={planeShadow} alt="" />
            </div>
          </li>
        ))}
      </ul>
    </section>
  )
}
