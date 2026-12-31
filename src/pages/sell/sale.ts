import type { Route } from '../../navigation'

/* Example figures from the design. Nothing here talks to buyers, banks or registries yet. */

export const TAIL_NUMBER = 'N487JG'
export const ESTIMATE = 20_900_000
export const SELLER = 'John Smith'
export const PAYOUT_ACCOUNT = '4417'
const SELL_FEE = 0.015
const ESCROW_FEE = 4_000

export type Offer = {
  id: string
  name: string
  legalName: string
  kind: string
  price: number
  deposit: number
  /** Days from accepting to the money arriving. */
  days: number
  closeDay: string
  surveyDays: 1 | 2
  money: string
  best?: boolean
}

export const offers: Offer[] = [
  {
    id: 'brantwood',
    name: 'Brantwood',
    legalName: 'Brantwood Aircraft Trading',
    kind: 'Dealer',
    price: 19_350_000,
    deposit: 1_000_000,
    days: 9,
    closeDay: '11 Dec',
    surveyDays: 1,
    money: 'Own cash',
  },
  {
    id: 'ostrander',
    name: 'Ostrander',
    legalName: 'Ostrander Aviation Credit Fund II LP',
    kind: 'Credit fund',
    price: 19_600_000,
    deposit: 500_000,
    days: 14,
    closeDay: '16 Dec',
    surveyDays: 2,
    money: 'Committed',
    best: true,
  },
  {
    id: 'fenmoor',
    name: 'Fenmoor',
    legalName: 'Fenmoor Jet Group',
    kind: 'Dealer',
    price: 18_900_000,
    deposit: 2_000_000,
    days: 6,
    closeDay: '8 Dec',
    surveyDays: 1,
    money: 'Own cash',
  },
]

export const bestOffer = offers.find((offer) => offer.best)!

export type Counsel = { id: string; name: string; initials: string; fee: number; city: string }

export const counselFirms: Counsel[] = [
  { id: 'ashford', name: 'Ashford & Lane', initials: 'AL', fee: 6_900, city: 'Boston' },
  { id: 'pellam', name: 'Pellam Hart LLP', initials: 'PH', fee: 7_500, city: 'New York' },
  { id: 'whitmore', name: 'Whitmore Reed', initials: 'WR', fee: 8_200, city: 'Miami' },
]

/** "Pellam Hart LLP" is "Pellam Hart" in running text. */
export const shortName = (counsel: Counsel) => counsel.name.replace(/ LLP$/, '')

export const buyers = [
  { initials: 'BA', name: 'Brantwood Aircraft Trading', note: 'Dealer · offer in, sealed', status: 'in' },
  { initials: 'FJ', name: 'Fenmoor Jet Group', note: 'Dealer · offer in, sealed', status: 'in' },
  { initials: 'OA', name: 'Ostrander Aviation Credit', note: 'Credit fund · still pricing', status: 'pricing' },
  { initials: 'HV', name: 'Halden & Vance Aircraft', note: 'Dealer · still pricing', status: 'pricing' },
  {
    initials: 'CR',
    name: 'Calder Ridge Capital',
    note: 'Credit fund · passed, not buying this type right now',
    status: 'passed',
  },
] as const

export const surveyChecks = [
  'Airframe and engine serial numbers against the record',
  'The paper logbooks against the digital records you shared',
  'Visible condition, inside and out',
  'Engine borescope images, taken by Western Air Charter’s mechanic',
]

export type DealStage = 'agreement' | 'payout' | 'survey' | 'booked' | 'checks' | 'closing'

/** Counsel and the agreement are step 1 of 6; the sale itself is step 6. */
export const STEP_COUNT = 6
export const STAGE_STEP: Record<DealStage, number> = {
  agreement: 1,
  payout: 2,
  survey: 3,
  booked: 3,
  checks: 4,
  closing: 5,
}

export type Sale = {
  /** idle → pricing (buyers were asked) → offers → deal (one was accepted) → sold */
  status: 'idle' | 'pricing' | 'offers' | 'deal' | 'sold'
  offer: Offer
  /** `null` when the owner goes on without counsel. */
  counsel: Counsel | null
  stage: DealStage
  surveyDay: string
}

export const newSale: Sale = {
  status: 'idle',
  offer: bestOffer,
  counsel: counselFirms[1],
  stage: 'agreement',
  surveyDay: 'Thu 3 Dec',
}

export const sellFee = (offer: Offer) => offer.price * SELL_FEE
export const netOfFee = (offer: Offer) => offer.price - sellFee(offer)

/** Everything between the price and what reaches the owner's account. */
export function closingStatement({ offer, counsel }: Sale) {
  const costs = [
    { label: 'bizav.ai fee to sell, 1.5%', amount: sellFee(offer) },
    { label: 'Escrow fee, your half', amount: ESCROW_FEE },
    ...(counsel ? [{ label: `${shortName(counsel)}, fixed review fee`, amount: counsel.fee }] : []),
  ]
  return { costs, net: costs.reduce((left, { amount }) => left - amount, offer.price) }
}

/** $19,600,000 */
export const dollars = (amount: number) => `$${Math.round(amount).toLocaleString('en-US')}`
/** $19.60M */
export const millions = (amount: number) => `$${(amount / 1e6).toFixed(2)}M`
/** $1.0M or $500K */
export const compact = (amount: number) =>
  amount >= 1e6 ? `$${(amount / 1e6).toFixed(1)}M` : `$${amount / 1e3}K`
/** −6.2% */
export const vsEstimate = (offer: Offer) =>
  `−${((1 - offer.price / ESTIMATE) * 100).toFixed(1)}%`

/** Where "Quick sell" leads, depending on how far the sale is. */
export const saleRoute: Record<Sale['status'], Route> = {
  idle: 'sell',
  pricing: 'sell-buyers',
  offers: 'sell-offers',
  deal: 'sell-deal',
  sold: 'sell-sold',
}

type StageContent = { title: string; status: string; text: string; action: string }

/** Texts of the current stage of an accepted sale. */
export function stageContent({ stage, offer, counsel }: Sale): StageContent {
  const content: Record<DealStage, StageContent> = {
    agreement: {
      title: 'Sign the sell-now agreement',
      status: 'Waiting on you',
      text: `One agreement, and ${offer.name} has already accepted its wording. ${
        counsel ? `${shortName(counsel)} has reviewed it for you. ` : ''
      }About three minutes to read.`,
      action: 'Review and sign',
    },
    payout: {
      title: 'Confirm where your proceeds go',
      status: 'Waiting on you',
      text: `${offer.name}’s ${dollars(offer.deposit)} deposit is in escrow. Lock your payout account now so it can never be changed by email.`,
      action: 'Confirm your account',
    },
    survey: {
      title: 'Give the surveyor access',
      status: 'Waiting on you',
      text: `${offer.name}’s surveyor checks the aircraft against its verified record. Pick a day at Hobby.`,
      action: 'Arrange the survey',
    },
    booked: {
      title: 'The survey is booked',
      status: 'Nothing needed from you',
      text: 'Nothing is needed from you until the surveyor reports.',
      action: 'See the survey',
    },
    checks: {
      title: 'Pre-closing checks are under way',
      status: 'Aira is working on it',
      text: 'Aira is clearing title, the registry filings and the closing statement. Nothing is needed from you yet.',
      action: 'See the checks',
    },
    closing: {
      title: 'Sign to close',
      status: 'Waiting on you',
      text: `Title is clear and ${offer.name}’s funds are in escrow. Your signature releases the aircraft and your proceeds.`,
      action: 'Review and close',
    },
  }
  return content[stage]
}
