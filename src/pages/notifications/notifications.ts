export type AircraftRequest = {
  id: string
  aircraft: string
  note: string
  status: 'In review' | 'Sent'
}

export type Notice = {
  id: string
  aircraft: string
  note: string
}

/* Example data from the design. An empty list shows the empty state. */
export const requests: AircraftRequest[] = [
  { id: 'r1', aircraft: 'Falcon 8x', note: 'Expressed interest - Oct 23, 2026', status: 'In review' },
  { id: 'r2', aircraft: 'N824DP | Challenger 350', note: 'Expressed interest - Oct 23, 2026', status: 'Sent' },
]

export const notices: Notice[] = [
  { id: 'n1', aircraft: 'Falcon 8x', note: 'Expressed interest - Oct 23, 2026' },
  { id: 'n2', aircraft: 'Falcon 8x', note: 'Expressed interest - Oct 23, 2026' },
  { id: 'n3', aircraft: 'Falcon 8x', note: 'Expressed interest - Oct 23, 2026' },
]
