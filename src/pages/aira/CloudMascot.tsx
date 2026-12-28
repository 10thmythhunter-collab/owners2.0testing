import { useEffect, useRef } from 'react'
import { createCloudMascot } from './mascot/mascot'
import { requestTiltAccess } from './mascot/tilt'

/** Aira's mascot in 3D: a cloud that spins in, then gets its sunglasses and pilot's cap. */
export function CloudMascot({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const animate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    const dispose = createCloudMascot(canvasRef.current!, { animate })
    // If the page was opened directly, the first tap asks for the tilt sensor instead.
    window.addEventListener('click', requestTiltAccess, { once: true })
    return () => {
      window.removeEventListener('click', requestTiltAccess)
      dispose()
    }
  }, [])

  return (
    <canvas
      ref={canvasRef}
      className={className}
      role="img"
      aria-label="Aira: a smiling cloud wearing sunglasses and a pilot's cap"
    />
  )
}
