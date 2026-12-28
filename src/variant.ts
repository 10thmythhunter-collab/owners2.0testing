/** Design options: A is the original white cards, B is liquid glass. */
export type Variant = 'a' | 'b'

/** Shows the A/B switch on the home screen. While hidden, `?v=b` in the address still opens option B. */
export const SHOW_VARIANT_SWITCH = false

export function getInitialVariant(): Variant {
  return new URLSearchParams(window.location.search).get('v') === 'b' ? 'b' : 'a'
}

/** Keeps the option in the address, so `?v=b` can be shared and opened on a phone. */
export function saveVariant(variant: Variant) {
  const url = new URL(window.location.href)
  if (variant === 'b') url.searchParams.set('v', 'b')
  else url.searchParams.delete('v')
  window.history.replaceState(window.history.state, '', url)
}
