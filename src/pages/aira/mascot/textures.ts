import * as THREE from 'three'

/** Turns a function of position (0–1 in both directions, returning 0–1) into a repeating grayscale texture. */
function heightTexture(size: number, height: (u: number, v: number) => number) {
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const context = canvas.getContext('2d')!
  const image = context.createImageData(size, size)
  for (let y = 0; y < size; y++) {
    for (let x = 0; x < size; x++) {
      const value = Math.round(THREE.MathUtils.clamp(height(x / size, y / size), 0, 1) * 255)
      image.data.set([value, value, value, 255], (y * size + x) * 4)
    }
  }
  context.putImageData(image, 0, 0)

  const texture = new THREE.CanvasTexture(canvas)
  texture.wrapS = texture.wrapT = THREE.RepeatWrapping
  texture.anisotropy = 4
  return texture
}

/** Soft, lumpy noise that repeats without a seam. Used for the fluff of the cloud. */
export function fluffTexture() {
  const cells = 8
  const random = (x: number, y: number, octave: number) => {
    const value = Math.sin(x * 127.1 + y * 311.7 + octave * 74.7) * 43758.5453
    return value - Math.floor(value)
  }
  const smooth = (t: number) => t * t * (3 - 2 * t)
  const layer = (u: number, v: number, octave: number) => {
    const count = cells * 2 ** octave
    const x = u * count
    const y = v * count
    const x0 = Math.floor(x)
    const y0 = Math.floor(y)
    const at = (i: number, j: number) => random((x0 + i) % count, (y0 + j) % count, octave)
    const tx = smooth(x - x0)
    const ty = smooth(y - y0)
    return THREE.MathUtils.lerp(
      THREE.MathUtils.lerp(at(0, 0), at(1, 0), tx),
      THREE.MathUtils.lerp(at(0, 1), at(1, 1), tx),
      ty,
    )
  }
  return heightTexture(256, (u, v) => layer(u, v, 0) * 0.55 + layer(u, v, 1) * 0.3 + layer(u, v, 2) * 0.15)
}

/** Woven cloth: threads crossing over and under each other. */
export function weaveTexture() {
  return heightTexture(64, (u, v) => {
    const across = Math.sin(u * Math.PI * 8) ** 2
    const along = Math.sin(v * Math.PI * 8) ** 2
    const over = Math.sin(u * Math.PI * 4) * Math.sin(v * Math.PI * 4) > 0
    return 0.25 + 0.6 * (over ? across : along)
  })
}

/** Ribbed ribbon, as on a cap's band: fine ridges running around it. */
export function ribTexture() {
  return heightTexture(32, (_u, v) => 0.5 + 0.5 * Math.sin(v * Math.PI * 2))
}

/** Twisted rope: rounded strands running diagonally. */
export function ropeTexture() {
  return heightTexture(64, (u, v) => Math.abs(Math.sin((u + v) * Math.PI)) ** 0.6)
}
