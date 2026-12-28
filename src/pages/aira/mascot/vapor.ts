import * as THREE from 'three'

type Puff = {
  sprite: THREE.Sprite
  velocity: THREE.Vector3
  age: number
  life: number
  from: number
  to: number
  opacity: number
}

export type VaporOptions = {
  /** Seconds until the puff has faded out. */
  life: number
  /** Size when it appears and when it is gone. */
  from: number
  to: number
  opacity: number
}

function createTexture() {
  const size = 128
  const canvas = document.createElement('canvas')
  canvas.width = canvas.height = size
  const context = canvas.getContext('2d')!
  const gradient = context.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2)
  gradient.addColorStop(0, 'rgb(255 255 255 / 1)')
  gradient.addColorStop(0.35, 'rgb(255 255 255 / 0.75)')
  gradient.addColorStop(0.7, 'rgb(255 255 255 / 0.28)')
  gradient.addColorStop(1, 'rgb(255 255 255 / 0)')
  context.fillStyle = gradient
  context.fillRect(0, 0, size, size)
  const texture = new THREE.CanvasTexture(canvas)
  texture.colorSpace = THREE.SRGBColorSpace
  return texture
}

/** Soft wisps of vapor that drift away from the cloud, grow and fade. */
export function createVapor(count = 64) {
  const texture = createTexture()
  const group = new THREE.Group()
  group.name = 'vapor'

  const puffs: Puff[] = []
  for (let i = 0; i < count; i++) {
    const material = new THREE.SpriteMaterial({
      map: texture,
      color: '#f3f8ff',
      transparent: true,
      opacity: 0,
      depthWrite: false,
      toneMapped: false,
    })
    const sprite = new THREE.Sprite(material)
    sprite.visible = false
    group.add(sprite)
    puffs.push({ sprite, velocity: new THREE.Vector3(), age: 0, life: 0, from: 0, to: 0, opacity: 0 })
  }

  let next = 0

  function emit(position: THREE.Vector3, velocity: THREE.Vector3, options: VaporOptions) {
    // The oldest puff is reused when all of them are in the air.
    const puff = puffs[next]
    next = (next + 1) % puffs.length
    puff.sprite.position.copy(position)
    puff.sprite.material.rotation = Math.random() * Math.PI * 2
    puff.sprite.visible = true
    puff.velocity.copy(velocity)
    puff.age = 0
    Object.assign(puff, options)
  }

  function update(dt: number) {
    for (const puff of puffs) {
      if (!puff.sprite.visible) continue
      puff.age += dt
      const progress = puff.age / puff.life
      if (progress >= 1) {
        puff.sprite.visible = false
        continue
      }
      puff.sprite.position.addScaledVector(puff.velocity, dt)
      // Air slows the wisp down as it spreads.
      puff.velocity.multiplyScalar(1 - Math.min(1, dt * 0.9))
      puff.sprite.scale.setScalar(THREE.MathUtils.lerp(puff.from, puff.to, 1 - (1 - progress) ** 2))
      // Quick fade in, long fade out.
      puff.sprite.material.opacity = puff.opacity * Math.min(1, progress / 0.12) * (1 - progress) ** 1.5
    }
  }

  function dispose() {
    for (const puff of puffs) puff.sprite.material.dispose()
    texture.dispose()
  }

  return { group, emit, update, dispose }
}
