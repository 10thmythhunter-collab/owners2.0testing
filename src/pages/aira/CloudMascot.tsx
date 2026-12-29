import { useEffect, useRef } from 'react'
import { createCloudMascot } from './mascot/mascot'

/** Aira's mascot in 3D: a cloud that spins in, then gets its sunglasses and pilot's cap. */
export function CloudMascot({ className }: { className?: string }) {
  const canvasRef = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    const animate = !window.matchMedia('(prefers-reduced-motion: reduce)').matches
    return createCloudMascot(canvasRef.current!, { animate })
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
