import SignalOrb from './SignalOrb'

/** The AI orb's moving cloud, with the settings shared by every place that shows it. */
export function OrbCloud({ size, className }: { size: number; className?: string }) {
  return (
    <SignalOrb
      className={className}
      state="thinking"
      size={size}
      speed={0.7}
      color="#395bb6"
      highlight="#aacae9"
    />
  )
}
