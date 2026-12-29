import engineIcon from '../../assets/cost-engine.svg'
import insuranceIcon from '../../assets/cost-insurance.svg'
import landingIcon from '../../assets/cost-landing.svg'
import maintenanceIcon from '../../assets/cost-maintenance.svg'
import managementIcon from '../../assets/cost-management.svg'
import subscriptionsIcon from '../../assets/cost-subscriptions.svg'
import trainingIcon from '../../assets/cost-training.svg'
import crewIcon from '../../assets/line-crew.svg'
import fuelIcon from '../../assets/line-fuel.svg'
import hangarIcon from '../../assets/line-hangar.svg'

/* Example data from the design. Nothing is read from the owner's PDF yet. */

export const PRIVATE_ADDRESS = 'n487jg@owners.bizav.ai'

export const PROFORMA_TOTAL = '$3.91M'

type LineAboveRange = {
  label: string
  icon: string
  amount: string
  usual: string
  reason?: string
  question?: string
}

export const linesAboveRange: LineAboveRange[] = [
  {
    label: 'Crew',
    icon: crewIcon,
    amount: '$848,000 a year.',
    usual: 'Usual range $700,000–$830,000.',
    reason:
      'A third pilot, a full-time flight attendant or retention pay above market each put crew above the range.',
    question:
      'Worth asking: how many crew are assigned to N487JG full-time, and is any of their time shared with other aircraft?',
  },
  {
    label: 'Hangar',
    icon: hangarIcon,
    amount: '$162,000 a year.',
    usual: 'Usual range $110,000–$150,000.',
  },
  {
    label: 'Fuel',
    icon: fuelIcon,
    amount: '$3,300 an hour.',
    usual: 'Usual range $2,900–$3,250 an hour.',
  },
]

export const linesInsideRange = [
  { label: 'Training', icon: trainingIcon, usual: '$88,000–$108,000', amount: '$98,000' },
  { label: 'Insurance', icon: insuranceIcon, usual: '$72,000–$92,000', amount: '$84,000' },
  { label: 'Management fee', icon: managementIcon, usual: '$130,000–$180,000', amount: '$150,000' },
  { label: 'Subscriptions and connectivity', icon: subscriptionsIcon, usual: '$60,000–$85,000', amount: '$74,000' },
  { label: 'Maintenance', icon: maintenanceIcon, usual: '$1,450–$1,800 an hour', amount: '$1,600', hourly: true },
  { label: 'Engine and APU programs', icon: engineIcon, usual: '$1,000–$1,120 an hour', amount: '$1,060', hourly: true },
  { label: 'Landing and trip costs', icon: landingIcon, usual: '$520–$700 an hour', amount: '$610', hourly: true },
]
