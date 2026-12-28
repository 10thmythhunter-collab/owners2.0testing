type OrientationPermission = { requestPermission?: () => Promise<'granted' | 'denied'> }

/**
 * Asks for access to the phone's tilt sensor. iOS only allows the question straight after a tap,
 * so call this from a click handler. Elsewhere the sensor needs no permission and this does nothing.
 */
export function requestTiltAccess() {
  const sensor = window.DeviceOrientationEvent as (typeof DeviceOrientationEvent & OrientationPermission) | undefined
  // A refusal just leaves the mascot facing forward.
  sensor?.requestPermission?.().catch(() => {})
}
