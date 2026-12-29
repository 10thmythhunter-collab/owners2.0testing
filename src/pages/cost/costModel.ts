/* Yearly cost = fixed costs (sum of the "Fixed" list) + cost of every hour flown.
   At 380 hours this gives the $3.7M and $9,830 per flight hour from the design. */
const FIXED_COST = 1_302_000
const COST_PER_HOUR = 6_403.7

export const NOW_HOURS = 380

export function yearlyCost(hours: number) {
  return FIXED_COST + COST_PER_HOUR * hours
}

/** Usual yearly range for this aircraft at the current hours, from the design. */
export const USUAL_RANGE = { from: 3_390_000, to: 4_060_000, label: '$3.39M–$4.06M' }
