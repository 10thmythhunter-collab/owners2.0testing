import { useState } from 'react'
import avatarAdd from '../../assets/sell/avatar-add.png'
import avatarRing from '../../assets/sell/avatar-ring.svg'
import chevronIcon from '../../assets/sell/chevron-right-dim.svg'
import divider from '../../assets/sell/divider-short.svg'
import messageIcon from '../../assets/sell/message.svg'
import plusIcon from '../../assets/sell/plus.svg'
import warningIcon from '../../assets/sell/warning.svg'
import { FaceIdPrompt } from '../../components/FaceIdPrompt'
import {
  AgreementSheet,
  BookedSheet,
  ChecksSheet,
  ClosingSheet,
  PassedSheet,
  PayoutSheet,
  SurveyDaySheet,
} from './DealSheets'
import { FlightPath } from './FlightPath'
import { BackButton, StepCount } from './parts'
import { STAGE_STEP, stageContent, STEP_COUNT, type DealStage, type Sale } from './sale'
import styles from './sell.module.css'

type Props = {
  sale: Sale
  onStage: (stage: DealStage, changes?: Partial<Sale>) => void
  onSold: () => void
  onBack: () => void
}

/** The accepted sale, one stage at a time. */
export function DealPage({ sale, onStage, onSold, onBack }: Props) {
  // The last flight, after signing at closing. The sold screen opens when the plane arrives.
  const [isLanding, setIsLanding] = useState(false)
  const [panel, setPanel] = useState<'sheet' | 'signing' | 'passed' | null>(null)
  const { stage, counsel } = sale
  const { title, status, text, action } = stageContent(sale)
  const step = isLanding ? STEP_COUNT : STAGE_STEP[stage]
  const closePanel = () => setPanel(null)
  const sheet = { sale, onClose: closePanel }

  function advance(next: DealStage, changes?: Partial<Sale>) {
    closePanel()
    onStage(next, changes)
  }

  function land() {
    closePanel()
    setIsLanding(true)
  }

  return (
    <>
      <div className={styles.top} data-enter="1">
        <BackButton onBack={onBack} />
      </div>
      <main className={styles.steps}>
        {/* Stays on the page from stage to stage, so the plane can fly on. */}
        <div className={styles.flight} data-enter="1">
          <StepCount step={step} />
          <FlightPath step={step} onArrive={isLanding ? onSold : undefined} />
        </div>

        <section key={stage} className={styles.stage} data-enter="2" inert={isLanding}>
          <h1>{isLanding ? 'Closing the sale' : title}</h1>
          <div className={styles.stageDetails} data-hidden={isLanding || undefined}>
            <p className={styles.status}>
              {status === 'Waiting on you' && <img src={warningIcon} alt="" />}
              {status}
            </p>
            <img src={divider} alt="" />
            <p className={styles.stageText}>{text}</p>
            <button type="button" className={styles.light} onClick={() => setPanel('sheet')}>
              {action}
            </button>
          </div>
        </section>

        <div className={styles.team} data-enter="3">
          <section>
            <h2>Your brokers</h2>
            <div className={styles.people}>
              <button type="button" aria-label="Message Ellena Voss">
                <span>
                  <img src={avatarRing} alt="" />
                  EV
                  <img className={styles.message} src={messageIcon} alt="" />
                </span>
                Ellena Voss
              </button>
              <button type="button" aria-label="Add a broker">
                <span>
                  <img src={avatarAdd} alt="" />
                  <img className={styles.plus} src={plusIcon} alt="" />
                </span>
                Add
              </button>
            </div>
          </section>
          {counsel && (
            <button type="button" className={styles.counsel}>
              <span aria-hidden="true">{counsel.initials}</span>
              <span>
                <small>Your counsel</small>
                {counsel.name}
              </span>
              <img src={chevronIcon} alt="" />
            </button>
          )}
        </div>
      </main>

      {panel === 'sheet' && (
        <>
          {stage === 'agreement' && <AgreementSheet {...sheet} onSign={() => setPanel('signing')} />}
          {stage === 'payout' && <PayoutSheet {...sheet} onLock={() => advance('survey')} />}
          {stage === 'survey' && (
            <SurveyDaySheet
              {...sheet}
              onPick={(surveyDay) => advance('booked', { surveyDay })}
            />
          )}
          {stage === 'booked' && <BookedSheet {...sheet} onContinue={() => setPanel('passed')} />}
          {stage === 'checks' && <ChecksSheet {...sheet} onContinue={() => advance('closing')} />}
          {stage === 'closing' && <ClosingSheet {...sheet} onContinue={land} />}
        </>
      )}
      {panel === 'signing' && <FaceIdPrompt onDone={() => advance('payout')} />}
      {panel === 'passed' && <PassedSheet {...sheet} onContinue={() => advance('checks')} />}
    </>
  )
}
