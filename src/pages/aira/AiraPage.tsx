import { lazy, Suspense, useState } from 'react'
import backIcon from '../../assets/back.svg'
import { AiraMark } from '../../components/AiraMark'
import { requestMotionAccess } from './motionAccess'
import styles from './AiraPage.module.css'

/* Loaded only when 3D is chosen, because the 3D library is large. */
const CloudMascot = lazy(() => import('./CloudMascot').then((module) => ({ default: module.CloudMascot })))

const VIEWS = ['2D', '3D'] as const

export function AiraPage({ onBack }: { onBack: () => void }) {
  const [view, setView] = useState<(typeof VIEWS)[number]>('2D')

  function choose(next: typeof view) {
    // Asked here because iOS only allows it straight after a tap.
    if (next === '3D' && view !== '3D') requestMotionAccess()
    setView(next)
  }

  return (
    <>
      <header className={styles.header}>
        <button type="button" className={styles.back} aria-label="Back" onClick={onBack}>
          <img src={backIcon} alt="" />
        </button>

        <div className={styles.viewSwitch} role="group" aria-label="Aira's look">
          {VIEWS.map((id) => (
            <button key={id} type="button" aria-pressed={id === view} onClick={() => choose(id)}>
              {id}
            </button>
          ))}
        </div>
      </header>

      <main>
        {view === '2D' ? (
          <div className={styles.flat} role="img" aria-label="Aira: a cloud wearing aviator glasses">
            <AiraMark className={styles.mark} />
          </div>
        ) : (
          <Suspense>
            <CloudMascot className={styles.mascot} />
          </Suspense>
        )}
      </main>
    </>
  )
}
