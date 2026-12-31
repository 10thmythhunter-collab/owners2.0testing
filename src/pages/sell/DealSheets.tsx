import { useState } from 'react'
import radioOff from '../../assets/radio-off.svg'
import radioOn from '../../assets/radio-on.svg'
import ballotIcon from '../../assets/sell/ballot-check.svg'
import bankIcon from '../../assets/sell/bank.svg'
import checkGreen from '../../assets/sell/check-green.svg'
import checkGreenLarge from '../../assets/sell/check-green-large.svg'
import checkTodo from '../../assets/sell/check-todo.svg'
import checkWhite from '../../assets/sell/check-white.svg'
import chevronIcon from '../../assets/sell/chevron-right-dark.svg'
import faceIdIcon from '../../assets/sell/face-id.svg'
import verifiedIcon from '../../assets/sell/verified.svg'
import { AiOrb } from '../../components/AiOrb'
import { BottomSheet } from '../../components/BottomSheet'
import { AmberNote, GreenChip } from './parts'
import {
  closingStatement,
  dollars,
  PAYOUT_ACCOUNT,
  SELLER,
  shortName,
  STAGE_STEP,
  STEP_COUNT,
  surveyChecks,
  TAIL_NUMBER,
  type DealStage,
  type Sale,
} from './sale'
import pageStyles from './sell.module.css'
import styles from './sheets.module.css'

type SheetProps = { sale: Sale; onClose: () => void }

const stepOf = (stage: DealStage) => `Step ${STAGE_STEP[stage]} of ${STEP_COUNT}`

function Continue({ children, onClick }: { children: string; onClick: () => void }) {
  return (
    <button type="button" className={pageStyles.primary} onClick={onClick}>
      {children}
    </button>
  )
}

function Rows({ rows }: { rows: { label: string; value: string }[] }) {
  return (
    <dl className={styles.rows}>
      {rows.map(({ label, value }) => (
        <div key={label}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
    </dl>
  )
}

function SurveyChecks() {
  return (
    <div className={styles.card}>
      <h3>What the surveyor checks</h3>
      <ul className={styles.todo}>
        {surveyChecks.map((check) => (
          <li key={check}>
            <img className={styles.tint} src={checkTodo} alt="" />
            {check}
          </li>
        ))}
      </ul>
    </div>
  )
}

const WithdrawNote = () => (
  <AmberNote>
    The buyer can withdraw only if the aircraft does not match its record. Wear, cosmetics and
    anything the record already shows do not count.
  </AmberNote>
)

export function AgreementSheet({ sale, onClose, onSign }: SheetProps & { onSign: () => void }) {
  const { offer, counsel } = sale
  return (
    <BottomSheet
      title={`Aircraft sale agreement · ${TAIL_NUMBER}`}
      subtitle="9 pages, bizav.ai standard form, New York law"
      icon={<img className={styles.tint} src={ballotIcon} alt="" />}
      action={
        <button type="button" className={pageStyles.primary} onClick={onSign}>
          <img src={faceIdIcon} alt="" />
          Sign agreement with Face ID
        </button>
      }
      onClose={onClose}
    >
      <button type="button" className={styles.readMore}>
        Read more
        <img className={styles.tint} src={chevronIcon} alt="" />
      </button>
      <div className={styles.card}>
        <h3>The terms, from the offer you accepted</h3>
        <Rows
          rows={[
            { label: 'Buyer', value: offer.legalName },
            { label: 'Price', value: dollars(offer.price) },
            { label: 'Deposit', value: `${dollars(offer.deposit)}, in escrow within 24 hours` },
            { label: 'Condition', value: 'As is, where is. No repairs' },
            {
              label: 'Survey',
              value: `${offer.surveyDays === 1 ? 'One day' : 'Two days'} at Hobby. The buyer can withdraw only if the aircraft does not match its verified record`,
            },
            { label: 'Close by', value: `${offer.closeDay} 2026` },
          ]}
        />
      </div>
      <div className={`${styles.card} ${styles.agreeing}`}>
        <AiOrb size={48} />
        <div>
          <h3>What you are agreeing to</h3>
          <p>
            This letter fixes the terms above and takes the aircraft off the market for you. The
            purchase agreement that follows is the binding contract
            {counsel && `, and ${shortName(counsel)} reviews it before you sign`}.
          </p>
        </div>
      </div>
      <div className={`${styles.card} ${styles.signature}`}>
        <p>Signing as</p>
        <p>
          {SELLER}
          <img src={verifiedIcon} alt="Verified" />
        </p>
        <p>Authorised signatory for the seller</p>
      </div>
    </BottomSheet>
  )
}

export function PayoutSheet({ sale, onClose, onLock }: SheetProps & { onLock: () => void }) {
  return (
    <BottomSheet
      title={<span className={styles.amount}>{dollars(sale.offer.deposit)}</span>}
      subtitle="Deposit into escrow"
      action={<Continue onClick={onLock}>Lock payout account</Continue>}
      onClose={onClose}
    >
      <div className={styles.chips}>
        <GreenChip>Receipt confirmed by the escrow agent</GreenChip>
        <GreenChip>Phone callback made to the number on file</GreenChip>
        <GreenChip>Sending account is in the buyer’s name</GreenChip>
      </div>
      <p className={styles.footnote}>
        Held by an approved escrow agent in Oklahoma City. Refundable only if the survey finds the
        aircraft does not match its record.
      </p>
      <div className={styles.card}>
        <div className={styles.between}>
          <h3>Your payout account</h3>
          <GreenChip>Verified</GreenChip>
        </div>
        <Rows rows={[{ label: 'Pay to', value: `Account ending ${PAYOUT_ACCOUNT}` }]} />
        <p className={styles.small}>
          Once locked, any change freezes payments on this deal until you confirm it by phone and
          the account is verified again.
        </p>
      </div>
      <AmberNote title="bizav.ai never sends or changes bank details by email">
        Wire details only ever appear here in the app. An email with new details is fraud: tell us
        straight away.
      </AmberNote>
    </BottomSheet>
  )
}

const surveyDays = ['Thu 3 Dec', 'Fri 4 Dec']

export function SurveyDaySheet({ sale, onClose, onPick }: SheetProps & { onPick: (day: string) => void }) {
  const [day, setDay] = useState<string | null>(null)
  const { offer } = sale
  return (
    <BottomSheet
      title={`Give ${offer.name}’s surveyor access`}
      subtitle="A check of the aircraft against its verified record, in the hangar at William P. Hobby. It is not an inspection: nothing is opened up and nothing is repaired."
      action={
        <button
          type="button"
          className={pageStyles.primary}
          disabled={!day}
          onClick={() => day && onPick(day)}
        >
          {day ? `Book ${day}` : 'Pick a day'}
        </button>
      }
      onClose={onClose}
    >
      <fieldset className={styles.days}>
        <legend>Which day suits?</legend>
        <p>
          Both are before {offer.name}’s closing date of {offer.closeDay} 2026.
        </p>
        <div>
          {surveyDays.map((option) => (
            <label key={option}>
              <input
                type="radio"
                name="survey-day"
                checked={day === option}
                onChange={() => setDay(option)}
              />
              <img className={styles.tint} src={day === option ? radioOn : radioOff} alt="" />
              {option}
            </label>
          ))}
        </div>
      </fieldset>
      <SurveyChecks />
      <WithdrawNote />
    </BottomSheet>
  )
}

export function BookedSheet({ sale, onClose, onContinue }: SheetProps & { onContinue: () => void }) {
  return (
    <BottomSheet
      title="Survey"
      subtitle={`${stepOf('booked')} · at William P. Hobby`}
      action={<Continue onClick={onContinue}>Continue</Continue>}
      onClose={onClose}
    >
      <div className={styles.card}>
        <div className={styles.between}>
          <span className={styles.quietChip}>Nothing needed from you</span>
          <span className={styles.small}>
            {sale.offer.surveyDays === 1 ? 'One day on site' : 'Two days on site'}
          </span>
        </div>
        <h3>Survey booked for {sale.surveyDay}</h3>
        <p>
          Aira has asked Western Air Charter, on your behalf, to open the hangar and have the
          logbooks out. You do not need to be there.
        </p>
      </div>
      <SurveyChecks />
      <WithdrawNote />
    </BottomSheet>
  )
}

export function PassedSheet({ onClose, onContinue }: SheetProps & { onContinue: () => void }) {
  return (
    <BottomSheet
      title="Survey passed"
      subtitle={`${stepOf('booked')} · at William P. Hobby`}
      icon={
        <span className={styles.passed}>
          <img src={checkGreenLarge} alt="" />
        </span>
      }
      action={<Continue onClick={onContinue}>Continue</Continue>}
      onClose={onClose}
    />
  )
}

export function ChecksSheet({ sale, onClose, onContinue }: SheetProps & { onContinue: () => void }) {
  const { offer, counsel } = sale
  const checks = [
    { label: 'Title and lien search', note: 'Clear. No liens on the aircraft.', clear: true },
    {
      label: 'International Registry',
      note: 'Clear. Nothing registered against the airframe or engines.',
      clear: true,
    },
    { label: 'Survey', note: 'Passed. The aircraft matches its verified record.', clear: true },
    ...(counsel
      ? [{ label: shortName(counsel), note: 'Has cleared title for you.', clear: true }]
      : []),
    {
      label: 'Buyer’s funds',
      note: 'The balance is due in escrow the day before closing.',
      clear: false,
    },
    {
      label: 'Bill of sale and FAA filings',
      note: 'Drafted by Aira. You sign them at closing.',
      clear: false,
    },
  ]

  return (
    <BottomSheet
      title="Before closing"
      subtitle={`${stepOf('checks')} · closing ${offer.closeDay} 2026`}
      action={<Continue onClick={onContinue}>Continue to closing</Continue>}
      onClose={onClose}
    >
      <div className={styles.card}>
        <div className={styles.between}>
          <span className={styles.quietChip}>Nothing needed from you</span>
          <span className={styles.small}>
            {checks.filter(({ clear }) => clear).length} of {checks.length} clear
          </span>
        </div>
        <h3>Aira is clearing the way to closing</h3>
        <p>
          You next sign on closing day. Everything here is being handled with escrow, the
          registries and counsel.
        </p>
      </div>
      <ul className={`${styles.card} ${styles.checks}`}>
        {checks.map(({ label, note, clear }) => (
          <li key={label}>
            <i data-clear={clear || undefined}>{clear && <img src={checkGreen} alt="Clear" />}</i>
            <span>
              {label}
              <small>{note}</small>
            </span>
          </li>
        ))}
      </ul>
      <AmberNote>
        One for your tax adviser: where the aircraft is when title passes can affect sales and use
        tax. Handover is in Texas. bizav.ai does not give tax advice.
      </AmberNote>
      <p className={styles.footnote}>Aira tells you straight away if anything here needs you.</p>
    </BottomSheet>
  )
}

const readyToClose = [
  'Title and liens clear',
  'Buyer’s funds in escrow',
  'Survey passed',
  'Registry filings ready',
]

export function ClosingSheet({ sale, onClose, onContinue }: SheetProps & { onContinue: () => void }) {
  const { costs, net } = closingStatement(sale)
  return (
    <BottomSheet
      title="Closing"
      subtitle={`${stepOf('closing')} · ${sale.offer.closeDay} 2026`}
      action={<Continue onClick={onContinue}>Continue to closing</Continue>}
      onClose={onClose}
    >
      <div className={styles.card}>
        <div className={styles.between}>
          <h3>Ready to close</h3>
          <GreenChip plain>Checklist at zero</GreenChip>
        </div>
        <ul className={styles.ready}>
          {readyToClose.map((item) => (
            <li key={item}>
              <i>
                <img src={checkWhite} width="12" height="12" alt="" />
              </i>
              {item}
            </li>
          ))}
        </ul>
      </div>
      <div className={`${styles.card} ${styles.statement}`}>
        <h3>Closing statement</h3>
        <Rows
          rows={[
            { label: 'Sale price', value: dollars(sale.offer.price) },
            ...costs.map(({ label, amount }) => ({ label, value: `−${dollars(amount)}` })),
            { label: 'Net to you', value: dollars(net) },
          ]}
        />
      </div>
      <div className={styles.wire}>
        <span>
          <img className={styles.tint} src={bankIcon} alt="" />
        </span>
        <p>
          Wired to your locked account ending {PAYOUT_ACCOUNT} once both sides have signed. Escrow
          confirms each wire with a phone callback.
        </p>
      </div>
    </BottomSheet>
  )
}
