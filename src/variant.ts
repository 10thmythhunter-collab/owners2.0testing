/** Design options: A is the original white cards, B is liquid glass. */
export type Variant = 'a' | 'b'

/** While false, the A/B switch is hidden and option A is always used, even with `?v=b` in the address. */
export const SHOW_VARIANT_SWITCH: boolean = false

export function getInitialVariant(): Variant {
  if (!SHOW_VARIANT_SWITCH) return 'a'
  return new URLSearchParams(window.location.search).get('v') === 'b' ? 'b' : 'a'
}

/** Keeps the option in the address, so `?v=b` can be shared and opened on a phone. */
export function saveVariant(variant: Variant) {
  const url = new URL(window.location.href)
  if (variant === 'b') url.searchParams.set('v', 'b')
  else url.searchParams.delete('v')
  window.history.replaceState(window.history.state, '', url)
}
