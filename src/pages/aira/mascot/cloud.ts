import * as THREE from 'three'
import { fluffTexture } from './textures'

/** Puffs of the cloud as spheres: x, y, z, radius. They are blended into one smooth body. */
const PUFFS: [number, number, number, number][] = [
  [0, 0.08, 0, 0.92], // middle, carries the face
  [1, 0.32, -0.1, 0.66], // top right
  [-0.62, 0.2, -0.08, 0.7], // top left, under the cap
  [-1.28, -0.14, 0, 0.7], // left
  [1.4, -0.14, 0, 0.68], // right
  [-0.74, -0.52, 0.2, 0.56], // bottom left
  [0.04, -0.62, 0.2, 0.56], // bottom middle
  [0.8, -0.52, 0.2, 0.56], // bottom right
  // Smaller puffs that break up the outline.
  [-1.72, 0.08, 0.05, 0.36],
  [1.82, 0.1, 0.02, 0.36],
  [1.38, 0.34, 0.1, 0.4],
  [-1.2, -0.56, 0.12, 0.38],
  [1.3, -0.56, 0.12, 0.38],
  [0.45, 0.2, -0.75, 0.5],
  [-0.5, -0.1, -0.75, 0.52],
]

/** Height of the eyes, and their distance from the middle of the face. */
export const EYE_Y = 0.24
const EYE_X = 0.3

/** How far the puffs melt into each other. */
const BLEND = 0.12

/** 1 on the face, 0 elsewhere. The face stays smooth while the rest gets lumps and wrinkles. */
function faceArea(x: number, y: number, z: number) {
  const { smoothstep } = THREE.MathUtils
  return smoothstep(z, 0.3, 0.6) * (1 - smoothstep(Math.abs(x), 0.6, 0.9)) * (1 - smoothstep(Math.abs(y - 0.05), 0.45, 0.65))
}

/** Distance from a point to the cloud's surface: negative inside, positive outside. */
function distance(x: number, y: number, z: number) {
  // Small lumps all over the puffs, like the knobbly surface of a real cumulus cloud.
  const lumps =
    Math.sin(x * 5.3 + 0.4) * Math.sin(y * 6.1 + 1.9) * Math.sin(z * 5.7 + 0.8) * 0.028 +
    Math.sin(x * 10.7 + 2.1) * Math.sin(y * 9.3 + 0.3) * Math.sin(z * 11.9 + 1.2) * 0.011
  return puffDistance(x, y, z) - lumps * (1 - faceArea(x, y, z))
}

function puffDistance(x: number, y: number, z: number) {
  let d = Infinity
  for (const [px, py, pz, r] of PUFFS) {
    const puff = Math.hypot(x - px, y - py, z - pz) - r
    if (d === Infinity) {
      d = puff
      continue
    }
    const h = Math.max(BLEND - Math.abs(d - puff), 0) / BLEND
    d = Math.min(d, puff) - h * h * BLEND * 0.25
  }
  return d
}

/** Walks from a point outside the cloud along a direction until it reaches the surface. */
function march(ox: number, oy: number, oz: number, dx: number, dy: number, dz: number) {
  let t = 0
  for (let i = 0; i < 80; i++) {
    const d = distance(ox + dx * t, oy + dy * t, oz + dz * t)
    if (d < 1e-4) break
    t += d * 0.85
  }
  return t
}

/** Where the front of the cloud is at a given x and y. */
export function cloudFrontZ(x: number, y: number) {
  return 4 - march(x, y, 4, 0, 0, -1)
}

const SHADE = new THREE.Color('#93b1e2')
const WHITE = new THREE.Color('#ffffff')

type Field = (x: number, y: number, z: number) => number

/** Finds the surface of a shape along one of the body's rays, with its normal there. */
function surface(field: Field, sx: number, sy: number, sz: number) {
  // Rays start on a line through the middle of the cloud instead of one point,
  // so the wide shape is sampled evenly from end to end.
  const ox = sx * 0.9
  let t = 3.2
  for (let i = 0; i < 90; i++) {
    const d = field(ox + sx * t, sy * t, sz * t)
    if (d < 1e-4) break
    t -= d * 0.85
  }
  const x = ox + sx * t
  const y = sy * t
  const z = sz * t

  const e = 0.002
  const nx = field(x + e, y, z) - field(x - e, y, z)
  const ny = field(x, y + e, z) - field(x, y - e, z)
  const nz = field(x, y, z + e) - field(x, y, z - e)
  const length = Math.hypot(nx, ny, nz) || 1
  return { x, y, z, nx: nx / length, ny: ny / length, nz: nz / length }
}

/**
 * The cloud's body. `dent` is the shape of something resting on it (the cap): the body gets a second
 * form with a soft seat pressed in for that shape, which `setDent` switches on.
 */
function createBody(dent: Field) {
  const geometry = new THREE.SphereGeometry(1, 256, 176)
  const position = geometry.attributes.position
  const normal = geometry.attributes.normal
  const colors = new Float32Array(position.count * 3)
  const drift = new Float32Array(position.count)
  const crease = new Float32Array(position.count)
  const dentedPosition = new Float32Array(position.count * 3)
  const dentedNormal = new Float32Array(position.count * 3)
  const color = new THREE.Color()

  const soft = 0.07
  const dented: Field = (x, y, z) => {
    const a = distance(x, y, z)
    const b = -dent(x, y, z)
    const h = Math.max(soft - Math.abs(a - b), 0) / soft
    return Math.max(a, b) + h * h * soft * 0.25
  }

  for (let i = 0; i < position.count; i++) {
    const sx = position.getX(i)
    const sy = position.getY(i)
    const sz = position.getZ(i)

    const p = surface(distance, sx, sy, sz)
    position.setXYZ(i, p.x, p.y, p.z)
    normal.setXYZ(i, p.nx, p.ny, p.nz)

    const q = surface(dented, sx, sy, sz)
    dentedPosition.set([q.x, q.y, q.z], i * 3)
    dentedNormal.set([q.nx, q.ny, q.nz], i * 3)

    // Folds between puffs have less open space in front of them, so they get a soft blue shade.
    const reach = 0.34
    const open = distance(p.x + p.nx * reach, p.y + p.ny * reach, p.z + p.nz * reach) / reach
    color.lerpColors(SHADE, WHITE, THREE.MathUtils.smoothstep(open, 0.3, 0.98))
    colors.set([color.r, color.g, color.b], i * 3)

    // How much this spot may drift: the outer puffs do, the face and the cap's seat stay still.
    const { smoothstep } = THREE.MathUtils
    const edge = Math.max(
      smoothstep(Math.abs(p.x), 0.85, 1.6),
      smoothstep(p.y, 0.55, 0.95),
      smoothstep(-p.y, 0.6, 1) * 0.7,
      smoothstep(-p.z, 0.3, 0.9) * 0.6,
    )
    const seat = smoothstep(dent(p.x, p.y, p.z), 0.08, 0.45)
    drift[i] = edge * seat

    // Where it can crumple when squeezed: everywhere but the face and the cap's seat.
    crease[i] = (1 - faceArea(p.x, p.y, p.z)) * seat
  }

  geometry.setAttribute('color', new THREE.BufferAttribute(colors, 3))
  geometry.setAttribute('drift', new THREE.BufferAttribute(drift, 1))
  geometry.setAttribute('crease', new THREE.BufferAttribute(crease, 1))
  geometry.morphAttributes.position = [new THREE.BufferAttribute(dentedPosition, 3)]
  geometry.morphAttributes.normal = [new THREE.BufferAttribute(dentedNormal, 3)]
  geometry.computeBoundingSphere()

  // Fine fluff on the surface, and a soft glow where it turns away from the eye.
  const fluff = fluffTexture()
  fluff.repeat.set(4, 2)
  const material = new THREE.MeshPhysicalMaterial({
    vertexColors: true,
    roughness: 0.95,
    metalness: 0,
    bumpMap: fluff,
    bumpScale: 0.9,
    sheen: 0.45,
    sheenColor: '#dcebff',
    sheenRoughness: 0.55,
  })

  // The outline slowly swells and settles, like a real cloud: slow waves push the outer puffs in and out.
  // Squeezing it adds small, quick wrinkles on top.
  const time = { value: 0 }
  const crumple = { value: 0 }
  material.onBeforeCompile = (shader) => {
    shader.uniforms.driftTime = time
    shader.uniforms.crumple = crumple
    shader.vertexShader =
      'uniform float driftTime;\nuniform float crumple;\nattribute float drift;\nattribute float crease;\n' +
      shader.vertexShader.replace(
        '#include <project_vertex>',
        `float slowWave = sin(position.x * 2.3 + driftTime * 0.8) * sin(position.y * 2.9 - driftTime * 0.6 + 1.3);
        float fastWave = sin(position.z * 3.1 + position.x * 1.7 + driftTime * 1.1 + 2.0);
        transformed += objectNormal * drift * (0.055 * slowWave + 0.03 * fastWave);
        float wrinkle = sin(position.x * 11.0 + driftTime * 4.0) * sin(position.y * 13.0 + 1.7) * sin(position.z * 9.0 + 0.5 - driftTime * 3.0);
        transformed += objectNormal * crease * crumple * (0.05 * wrinkle - 0.02);
        #include <project_vertex>`,
      )
  }

  const body = new THREE.Mesh(geometry, material)
  body.receiveShadow = true
  return { body, time, crumple }
}

function createSmile() {
  const points: THREE.Vector3[] = []
  for (let i = 0; i <= 20; i++) {
    const u = (i / 20) * 2 - 1
    const x = u * 0.33
    const y = -0.1 - 0.11 * (1 - u * u)
    points.push(new THREE.Vector3(x, y, cloudFrontZ(x, y) - 0.004))
  }

  const material = new THREE.MeshStandardMaterial({ color: '#9db0cd', roughness: 1 })
  const smile = new THREE.Group()
  smile.add(new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 48, 0.019, 10), material))
  for (const end of [points[0], points[points.length - 1]]) {
    const cap = new THREE.Mesh(new THREE.SphereGeometry(0.019, 12, 10), material)
    cap.position.copy(end)
    smile.add(cap)
  }

  // The same mouth, open in surprise: a round "O".
  const y = -0.17
  const z = cloudFrontZ(0, y)
  const gasp = new THREE.Group()
  const lips = new THREE.Mesh(new THREE.TorusGeometry(0.105, 0.022, 12, 40), material)
  const inside = new THREE.Mesh(
    new THREE.CircleGeometry(0.105, 32),
    new THREE.MeshStandardMaterial({ color: '#34466e', roughness: 1 }),
  )
  inside.position.z = -0.004
  gasp.add(lips, inside)
  // Stands a little proud of the face, which curves away around it.
  gasp.position.set(0, y, z + 0.03)
  gasp.scale.set(1, 1.15, 1)

  const mouth = new THREE.Group()
  mouth.add(smile, gasp)
  return {
    mouth,
    /** 0 is the smile, 1 the open mouth. */
    setSurprise(amount: number) {
      const open = THREE.MathUtils.clamp(amount, 0, 1.3)
      smile.visible = open < 0.5
      gasp.visible = !smile.visible
      // The smile shrinks towards its middle, then the "O" grows out of the same spot.
      const smileSize = Math.max(0.001, 1 - open * 2)
      smile.position.set(0, y * (1 - smileSize), z * (1 - smileSize))
      smile.scale.setScalar(smileSize)
      const gaspSize = Math.max(0.001, open * 2 - 1)
      gasp.scale.set(gaspSize, gaspSize * 1.15, 1)
    },
  }
}

function createEyes() {
  const material = new THREE.MeshStandardMaterial({ color: '#141a2c', roughness: 0.25 })
  const glint = new THREE.MeshBasicMaterial({ color: '#ffffff' })
  const eyes = new THREE.Group()
  const balls: THREE.Mesh[] = []
  for (const side of [1, -1]) {
    const x = side * EYE_X
    const eye = new THREE.Mesh(new THREE.SphereGeometry(1, 24, 16), material)
    eye.scale.set(0.07, 0.1, 0.03)
    eye.position.set(x, EYE_Y, cloudFrontZ(x, EYE_Y))
    // Follows the curve of the face.
    eye.rotation.y = side * 0.3

    const spark = new THREE.Mesh(new THREE.SphereGeometry(0.018, 10, 8), glint)
    spark.position.set(x - 0.02, EYE_Y + 0.04, cloudFrontZ(x, EYE_Y) + 0.026)
    eyes.add(eye, spark)
    balls.push(eye)
  }
  return {
    eyes,
    /** Eyes widen with surprise. */
    setSurprise(amount: number) {
      for (const eye of balls) eye.scale.set(0.07 * (1 + 0.3 * amount), 0.1 * (1 + 0.4 * amount), 0.03)
    },
  }
}

/**
 * The cloud with its eyes and smile. Centered on the origin, facing +z.
 * `dent` is the outer shape of the cap in the cloud's coordinates; `setDent(1)` presses its seat in.
 */
export function createCloud(dent: Field) {
  const cloud = new THREE.Group()
  cloud.name = 'cloud'
  const { body, time, crumple } = createBody(dent)
  const eyes = createEyes()
  const mouth = createSmile()
  mouth.setSurprise(0)
  cloud.add(body, eyes.eyes, mouth.mouth)
  return {
    cloud,
    /** Moves the slow drift of the outline to a moment in time, in seconds. */
    setTime(seconds: number) {
      time.value = seconds
    },
    /** 0 is smooth, 1 is crumpled from being squeezed. */
    setCrumple(amount: number) {
      crumple.value = amount
    },
    /** 0 is the smiling face, 1 the surprised one: wide eyes and a round open mouth. */
    setSurprise(amount: number) {
      eyes.setSurprise(amount)
      mouth.setSurprise(amount)
    },
    setDent(amount: number) {
      body.morphTargetInfluences![0] = amount
    },
  }
}
