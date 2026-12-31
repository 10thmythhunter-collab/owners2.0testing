import { useState } from 'react'
import buildingsIcon from '../../assets/sell/buildings.svg'
import checkIcon from '../../assets/sell/check-white.svg'
import chevronIcon from '../../assets/sell/chevron-right-light.svg'
import faceIdIcon from '../../assets/sell/face-id.svg'
import moneyIcon from '../../assets/sell/money-bill.svg'
import moneyDarkIcon from '../../assets/sell/money-bill-dark.svg'
import pellamLogo from '../../assets/sell/pellam-hart.png'
import pellamMark from '../../assets/sell/pellam-hart-mark.svg'
import userTieIcon from '../../assets/sell/user-tie.svg'
import { BottomSheet } from '../../components/BottomSheet'
import { FaceIdPrompt } from '../../components/FaceIdPrompt'
import { SnapCarousel } from '../../components/SnapCarousel'
import { SwitchCard } from '../../components/SwitchCard'
import { BackButton, StepCount } from './parts'
import { counselFirms, dollars, type Counsel } from './sale'
import styles from './sell.module.css'
import sheetStyles from './sheets.module.css'

const services = [
  'Reviews and signs off the letter of intent, the purchase agreement and the closing documents',
  'Answers each version within 48 hours',
  'A private channel between you and them, which bizav.ai and the seller cannot read',
]

type Props = {
  counsel: Counsel
  /** `null` to go on without counsel. */
  onContinue: (counsel: Counsel | null) => void
  onBack: () => void
}

export function CounselPage({ counsel, onContinue, onBack }: Props) {
  const [selected, setSelected] = useState(() => counselFirms.indexOf(counsel))
  const [panel, setPanel] = useState<'engagement' | 'signing' | null>(null)
  const [mentionsSale, setMentionsSale] = useState(true)
  const firm = counselFirms[selected]

  return (
    <>
      <header className={styles.top} data-enter="1">
        <BackButton onBack={onBack} />
        <StepCount step={1} />
      </header>
      <main className={styles.steps}>
        <header className={styles.counselTitle} data-enter="1">
          <h1>Choose your counsel</h1>
          <p>
            bizav.ai drafts every document on its standard form. Your counsel reviews each one and
            signs off before you do.
          </p>
        </header>

        <div className={styles.fullWidth} data-enter="2">
          <SnapCarousel label="Law firms" cardWidth={316} active={selected} onChange={setSelected} dots>
            {counselFirms.map((item) => (
              <article key={item.id} className={styles.firm}>
                <h2>
                  {item.id === 'pellam' ? (
                    <img src={pellamLogo} width="48" height="48" alt="" />
                  ) : (
                    <span aria-hidden="true">{item.initials}</span>
                  )}
                  {item.name}
                </h2>
                <dl>
                  <dt>Price</dt>
                  <dd>
                    <img src={moneyIcon} alt="" />
                    {dollars(item.fee)}
                  </dd>
                  <dt>Location</dt>
                  <dd>
                    <img src={buildingsIcon} alt="" />
                    {item.city}
                  </dd>
                </dl>
                <p>typical turnaround 26 hours</p>
              </article>
            ))}
          </SnapCarousel>
        </div>

        <p className={styles.finePrint} data-enter="3">
          Every firm is vetted by bizav.ai and ranked on turnaround. Each sets its own fixed fee,
          paid from escrow at closing. Firms pay bizav.ai a membership fee, and bizav.ai takes no
          share of yours.
        </p>
        <button
          type="button"
          className={styles.light}
          data-enter="3"
          onClick={() => setPanel('engagement')}
        >
          Select this counsel
        </button>

        <button type="button" className={styles.option} data-enter="4">
          <img src={userTieIcon} alt="" />
          <span>
            <strong>Use my own counsel</strong>
            Invite your lawyer to the deal. They bill you as usual.
          </span>
          <img src={chevronIcon} alt="" />
        </button>
        <button
          type="button"
          className={styles.outline}
          data-enter="4"
          onClick={() => onContinue(null)}
        >
          Continue without counsel
        </button>
      </main>

      {panel === 'engagement' && (
        <BottomSheet
          title={firm.name}
          icon={
            firm.id === 'pellam' ? (
              <img className={sheetStyles.firmMark} src={pellamMark} alt="" />
            ) : (
              <span className={sheetStyles.monogram} aria-hidden="true">
                {firm.initials}
              </span>
            )
          }
          action={
            <button type="button" className={styles.primary} onClick={() => setPanel('signing')}>
              <img src={faceIdIcon} alt="" />
              Sign engagement with Face ID
            </button>
          }
          onClose={() => setPanel(null)}
        >
          <div className={sheetStyles.group}>
            <div className={sheetStyles.card}>
              <p>Their fee</p>
              <p className={sheetStyles.fee}>
                <img className={sheetStyles.tint} src={moneyDarkIcon} alt="" />
                {dollars(firm.fee)}, <span>fixed</span>
              </p>
            </div>
            <ul className={`${sheetStyles.card} ${sheetStyles.services}`}>
              {services.map((service) => (
                <li key={service}>
                  <i>
                    <img src={checkIcon} alt="" />
                  </i>
                  {service}
                </li>
              ))}
            </ul>
            <SwitchCard
              title="Mention that I’m preparing to sell"
              note="Left off, the email asks for a records update only."
              checked={mentionsSale}
              onChange={setMentionsSale}
            />
          </div>
          <p className={sheetStyles.footnote}>
            The documents, a viewing and a demo flight open once your letter of intent is accepted
            and your deposit is in escrow. That is this seller’s choice, and the usual one.
          </p>
        </BottomSheet>
      )}
      {panel === 'signing' && <FaceIdPrompt onDone={() => onContinue(firm)} />}
    </>
  )
}
