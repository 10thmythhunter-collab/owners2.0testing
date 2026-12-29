type WithPermission = { requestPermission?: () => Promise<'granted' | 'denied'> }

/**
 * Asks for access to the phone's motion sensors: tilt, and movement for the shake.
 * iOS only allows the question straight after a tap, so call this from a click handler.
 * Elsewhere the sensors need no permission and this does nothing.
 */
export function requestMotionAccess() {
  const tilt = window.DeviceOrientationEvent as (typeof DeviceOrientationEvent & WithPermission) | undefined
  const movement = window.DeviceMotionEvent as (typeof DeviceMotionEvent & WithPermission) | undefined
  // A refusal just leaves the mascot facing forward, with its cap on.
  tilt?.requestPermission?.().catch(() => {})
  movement?.requestPermission?.().catch(() => {})
}
