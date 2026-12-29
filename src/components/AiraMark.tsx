import styles from './AiraMark.module.css'

/**
 * The assistant's face: a cloud that keeps putting its aviator glasses on.
 * The glasses rest on its forehead, drop onto its eyes, and it looks left and right;
 * every 30 seconds it does it again.
 * Two sparkles twinkle beside it.
 */
export function AiraMark({ className }: { className?: string }) {
  return (
    <svg className={className} viewBox="0 0 640 640" fill="currentColor" aria-hidden="true">
      <g className={styles.cloud}>
        {/* Cloud outline: Font Awesome Pro 7.3.1 by @fontawesome - https://fontawesome.com License - https://fontawesome.com/license (Commercial License) Copyright 2026 Fonticons, Inc. */}
        <path d="M272 128C210.1 128 160 178.1 160 240C160 250.6 161.5 260.9 164.2 270.5C165.4 274.8 164.8 279.3 162.5 283.1C160.2 286.9 156.5 289.6 152.2 290.5C101.8 301.4 64 346.3 64 400C64 461.9 114.1 512 176 512L480 512C533 512 576 469 576 416C576 374.2 549.2 338.5 511.8 325.4C507.5 323.9 504 320.6 502.3 316.3C500.6 312 500.8 307.3 502.8 303.2C508.7 291.4 512 278.1 512 264C512 215.4 472.6 176 424 176C410.4 176 397.6 179.1 386.1 184.5C378.9 188 370.2 185.5 365.8 178.8C345.8 148.2 311.2 128 272 128zM128 240C128 160.5 192.5 96 272 96C317.7 96 358.5 117.3 384.8 150.5C397.1 146.3 410.3 144 424 144C490.3 144 544 197.7 544 264C544 277.2 541.9 289.9 537.9 301.8C579.5 322.9 608 366.1 608 416C608 486.7 550.7 544 480 544L176 544C96.5 544 32 479.5 32 400C32 336.6 73 282.8 129.9 263.5C128.7 255.9 128 248 128 240z" />
        {/* Seen only while the glasses are up. */}
        <g className={styles.eyes}>
          <ellipse cx="236" cy="408" rx="17" ry="24" />
          <ellipse cx="404" cy="408" rx="17" ry="24" />
        </g>
        <g className={styles.glasses}>
          <g className={styles.front}>
            <path
              fillRule="evenodd"
              d="M150 338L246 338C270 338 283 352 280 376C273 436 236 488 184 488C136 488 108 444 108 388C108 356 122 338 150 338ZM186 366L214 366L153 440C146 431 141 420 138 408Z"
            />
            <path
              fillRule="evenodd"
              d="M474 338L378 338C354 338 341 352 344 376C351 436 388 488 440 488C488 488 516 444 516 388C516 356 502 338 474 338ZM428 366L456 366L395 440C388 431 382 420 378 409Z"
            />
            <path d="M196 338C270 326 354 326 428 338L388 356C340 350 284 350 236 356Z" />
            <path d="M272 378C298 366 326 366 352 378L352 402C326 388 298 388 272 402Z" />
          </g>
          <path className={styles.templeLeft} d="M50 346L126 346L120 374L46 374Z" />
          <path className={styles.templeRight} d="M574 346L498 346L504 374L578 374Z" />
        </g>
      </g>
      {/* Sparkles beside the cloud mark it as the AI assistant. */}
      <path className={styles.sparkle} d="M580 14Q593.12 82.88 662 96Q593.12 109.12 580 178Q566.88 109.12 498 96Q566.88 82.88 580 14Z" />
      <path className={styles.sparkleSmall} d="M476 2Q482.08 33.92 514 40Q482.08 46.08 476 78Q469.92 46.08 438 40Q469.92 33.92 476 2Z" />
    </svg>
  )
}
