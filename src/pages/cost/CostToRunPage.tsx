import { useState } from 'react'
import backIcon from '../../assets/back.svg'
import calendarIcon from '../../assets/calendar.svg'
import cessnaLogo from '../../assets/cessna-logo-large.svg'
import chevronRightIcon from '../../assets/chevron-right-large.svg'
import clockIcon from '../../assets/clock.svg'
import engineIcon from '../../assets/cost-engine.svg'
import landingIcon from '../../assets/cost-landing.svg'
import maintenanceIcon from '../../assets/cost-maintenance.svg'
import fuelIcon from '../../assets/cost-fuel.svg'
import crewIcon from '../../assets/cost-crew.svg'
import hangarIcon from '../../assets/cost-hangar.svg'
import insuranceIcon from '../../assets/cost-insurance.svg'
import managementIcon from '../../assets/cost-management.svg'
import subscriptionsIcon from '../../assets/cost-subscriptions.svg'
import trainingIcon from '../../assets/cost-training.svg'
import divider from '../../assets/divider-cost.svg'
import dividerLogo from '../../assets/divider-logo.svg'
import sparklesIcon from '../../assets/sparkles.svg'
import { BottomNav } from '../../components/BottomNav'
import { SegmentedTabs } from '../../components/SegmentedTabs'
import { SmokyButton } from '../../components/SmokyButton'
import type { Variant } from '../../variant'
import { CompareModal } from './CompareModal'
import { CostChartCard } from './CostChartCard'
import { ProformaCard } from './ProformaCard'
import { ProformaModal } from './ProformaModal'
import styles from './CostToRunPage.module.css'

type TabId = 'fixed' | 'hourly'

const tabs: { id: TabId; label: string; icon: string }[] = [
  { id: 'fixed', label: 'Fixed', icon: calendarIcon },
  { id: 'hourly', label: 'Per hour', icon: clockIcon },
]

const totals: { id: TabId; label: string; amount: string }[] = [
  { id: 'fixed', label: 'Whether it flies or not', amount: '$1.30M' },
  { id: 'hourly', label: 'For the hours it flies', amount: '$2.43M' },
]

const fixedCosts = [
  { label: 'Crew', amount: '$765,000', icon: crewIcon },
  { label: 'Training', amount: '$98,000', icon: trainingIcon },
  { label: 'Hangar', amount: '$130,000', icon: hangarIcon },
  { label: 'Insurance', amount: '$82,000', icon: insuranceIcon },
  { label: 'Management fee', amount: '$155,000', icon: managementIcon },
  { label: 'Subscriptions and connectivity', amount: '$72,000', icon: subscriptionsIcon },
]

const hourlyCosts = [
  { label: 'Fuel', amount: '$3,080', icon: fuelIcon },
  { label: 'Maintenance', amount: '$1,640', icon: maintenanceIcon },
  { label: 'Engine and APU programs', amount: '$1,060', icon: engineIcon },
  { label: 'Landing and trip costs', amount: '$620', icon: landingIcon },
]

type Props = {
  variant: Variant
  hasProforma: boolean
  onProformaAdded: () => void
  onOpenProforma: () => void
  onOpenAira: () => void
  onBack: () => void
}

export function CostToRunPage({
  variant,
  hasProforma,
  onProformaAdded,
  onOpenProforma,
  onOpenAira,
  onBack,
}: Props) {
  const [activeTab, setActiveTab] = useState<TabId>('fixed')
  const [modal, setModal] = useState<'compare' | 'proforma' | null>(null)
  const closeModal = () => setModal(null)
  const costs = activeTab === 'fixed' ? fixedCosts : hourlyCosts

  return (
    <>
      <header className={styles.header} data-enter="1">
        <button type="button" className={styles.back} aria-label="Back" onClick={onBack}>
          <img src={backIcon} alt="" />
        </button>
        <img src={cessnaLogo} alt="Cessna" />
        <span className={styles.logoDivider}>
          <img src={dividerLogo} alt="" />
        </span>
        <div className={styles.identity}>
          <h1>Citation VII</h1>
          <p>SN 2057 | N824DP</p>
        </div>
      </header>

      <main>
        <CostChartCard onCompare={() => setModal('compare')} />

        {hasProforma ? (
          <ProformaCard onOpen={onOpenProforma} />
        ) : (
          <SmokyButton className={styles.proforma} data-surface="card" data-enter="3" onClick={() => setModal('proforma')}>
            <span className={styles.proformaText}>
              <strong>Use your manager’s proforma</strong>
              <span>Aira reads the one your already have and compress each line</span>
            </span>
            <span className={styles.proformaIcons}>
              <img src={sparklesIcon} width="28" height="28" alt="" />
              <img src={chevronRightIcon} alt="" />
            </span>
          </SmokyButton>
        )}

        <section className={styles.sheet} data-surface="sheet" data-enter="4">
          <SegmentedTabs tabs={tabs} active={activeTab} onChange={setActiveTab} />
          <img className={styles.divider} src={divider} alt="" />

          <div className={styles.breakdown}>
            <dl className={styles.totals}>
              {totals.map(({ id, label, amount }) => (
                <div key={id} className={id === activeTab ? styles.activeTotal : undefined}>
                  <dt>{label}</dt>
                  <dd>{amount}</dd>
                </div>
              ))}
            </dl>

            <dl className={styles.costs}>
              {costs.map(({ label, amount, icon }) => (
                <div key={label}>
                  <dt>
                    <img src={icon} alt="" />
                    {label}
                  </dt>
                  <dd>
                    {amount}
                    {activeTab === 'hourly' && <span> an hour</span>}
                  </dd>
                </div>
              ))}
            </dl>
          </div>
        </section>
      </main>

      <BottomNav variant={variant} onOpenHome={onBack} onOpenAira={onOpenAira} />

      {modal === 'compare' && <CompareModal onClose={closeModal} />}
      {modal === 'proforma' && <ProformaModal onClose={closeModal} onContinue={onProformaAdded} />}
    </>
  )
}
