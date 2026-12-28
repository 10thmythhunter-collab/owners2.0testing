import * as THREE from 'three'
import { gold } from './materials'
import { ribTexture, ropeTexture, weaveTexture } from './textures'

const BAND_RADIUS = 0.72
const BAND_HEIGHT = 0.2
const CROWN_RADIUS = 0.985
/** The crown stands higher at the front than at the back. */
const FRONT_RISE = 0.13
/** The visor covers this angle to each side of the front. */
const VISOR_ARC = 1.15

/** Crown outline from the band up to the middle of the top: radius, height. */
const CROWN_PROFILE: [number, number][] = [
  [0.735, 0.19],
  [0.78, 0.27],
  [0.87, 0.38],
  [0.955, 0.47],
  [0.985, 0.53],
  [0.965, 0.585],
  [0.88, 0.625],
  [0.6, 0.665],
  [0.3, 0.685],
  [0, 0.69],
]

const crownCurve = new THREE.SplineCurve(CROWN_PROFILE.map(([r, y]) => new THREE.Vector2(r, y)))

function frontRise(y: number, z: number) {
  return FRONT_RISE * (z / CROWN_RADIUS) * THREE.MathUtils.smoothstep(y, BAND_HEIGHT, 0.6)
}

function createCrown() {
  const geometry = new THREE.LatheGeometry(crownCurve.getPoints(48), 72)
  const position = geometry.attributes.position
  for (let i = 0; i < position.count; i++) {
    position.setY(i, position.getY(i) + frontRise(position.getY(i), position.getZ(i)))
  }
  geometry.computeVertexNormals()

  // White cotton twill: a fine weave, with the soft sheen of cloth at its edges.
  const weave = weaveTexture()
  weave.repeat.set(56, 16)
  const cloth = new THREE.MeshPhysicalMaterial({
    color: '#ffffff',
    roughness: 0.85,
    bumpMap: weave,
    bumpScale: 0.9,
    sheen: 0.8,
    sheenColor: '#e8f0ff',
    sheenRoughness: 0.5,
  })
  const crown = new THREE.Mesh(geometry, cloth)
  crown.castShadow = true

  // Piping along the widest edge of the crown, where its top and side panels are sewn together.
  const edge: THREE.Vector3[] = []
  const widest = CROWN_PROFILE[4]
  for (let i = 0; i < 72; i++) {
    const angle = (i / 72) * Math.PI * 2
    const z = Math.cos(angle) * widest[0]
    edge.push(new THREE.Vector3(Math.sin(angle) * widest[0], widest[1] + frontRise(widest[1], z), z))
  }
  const piping = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge, true), 144, 0.014, 8, true), cloth)

  const group = new THREE.Group()
  group.add(crown, piping)
  return group
}

function createBand() {
  // Ribbed ribbon around the band.
  const ribs = ribTexture()
  ribs.repeat.set(1, 26)
  const navy = new THREE.MeshStandardMaterial({
    color: '#1a2140',
    roughness: 0.7,
    bumpMap: ribs,
    bumpScale: 0.8,
    side: THREE.DoubleSide,
  })
  const profile = [
    new THREE.Vector2(BAND_RADIUS - 0.01, 0),
    new THREE.Vector2(BAND_RADIUS + 0.008, 0.012),
    new THREE.Vector2(BAND_RADIUS + 0.02, BAND_HEIGHT),
  ]
  const band = new THREE.Mesh(new THREE.LatheGeometry(profile, 72), navy)
  band.castShadow = true

  // Closes the cap from below, so it is not see-through while it falls.
  const lining = new THREE.Mesh(new THREE.CircleGeometry(BAND_RADIUS, 48), navy)
  lining.rotation.x = Math.PI / 2
  lining.position.y = 0.03

  const group = new THREE.Group()
  group.add(band, lining)
  return group
}

/** A point on the visor: `angle` runs around the front, `out` from the band (0) to the edge (1). */
function visorPoint(angle: number, out: number) {
  const width = 0.27 * Math.cos((angle / VISOR_ARC) * (Math.PI / 2)) ** 0.55
  const reach = out * width
  const radius = BAND_RADIUS + reach
  return new THREE.Vector3(Math.sin(angle) * radius, 0.04 - 0.3 * reach - 0.5 * reach * reach, Math.cos(angle) * radius)
}

function createVisor() {
  const columns = 56
  const rows = 8
  const vertices: number[] = []
  const indices: number[] = []
  for (let c = 0; c <= columns; c++) {
    const angle = (c / columns) * 2 * VISOR_ARC - VISOR_ARC
    for (let r = 0; r <= rows; r++) vertices.push(...visorPoint(angle, r / rows).toArray())
  }
  for (let c = 0; c < columns; c++) {
    for (let r = 0; r < rows; r++) {
      const a = c * (rows + 1) + r
      const b = a + rows + 1
      indices.push(a, b, a + 1, a + 1, b, b + 1)
    }
  }

  const geometry = new THREE.BufferGeometry()
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(vertices, 3))
  geometry.setIndex(indices)
  geometry.computeVertexNormals()

  const leather = new THREE.MeshPhysicalMaterial({
    color: '#090b10',
    roughness: 0.3,
    metalness: 0,
    envMapIntensity: 0.5,
    clearcoat: 1,
    clearcoatRoughness: 0.1,
    side: THREE.DoubleSide,
  })
  const visor = new THREE.Mesh(geometry, leather)
  visor.castShadow = true

  // A rounded rim gives the thin visor some thickness.
  const edge: THREE.Vector3[] = []
  for (let c = 0; c <= columns; c++) edge.push(visorPoint((c / columns) * 2 * VISOR_ARC - VISOR_ARC, 1))
  const rim = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(edge), 96, 0.012, 8), leather)

  // A row of stitching just inside the edge.
  const seam: THREE.Vector3[] = []
  for (let c = 0; c <= columns; c++) {
    const point = visorPoint((c / columns) * 1.9 * VISOR_ARC - 0.95 * VISOR_ARC, 0.86)
    seam.push(point.setY(point.y + 0.004))
  }
  const stitching = new THREE.Mesh(
    new THREE.TubeGeometry(new THREE.CatmullRomCurve3(seam), 96, 0.004, 6),
    new THREE.MeshStandardMaterial({ color: '#3a4152', roughness: 0.8 }),
  )

  const group = new THREE.Group()
  group.add(visor, rim, stitching, createLeaves())
  return group
}

/** Gold laurel leaves on the visor, in two rows running out from the middle. */
function createLeaves() {
  const leaves = new THREE.Group()
  const geometry = new THREE.SphereGeometry(1, 12, 8)
  const step = 0.01
  for (const side of [1, -1]) {
    for (let i = 0; i < 5; i++) {
      for (const row of [1, -1]) {
        const angle = side * (0.09 + i * 0.125)
        const out = 0.5 + row * 0.16
        const point = visorPoint(angle, out)
        const along = visorPoint(angle + step, out).sub(point).normalize()
        const outward = visorPoint(angle, out + step).sub(point).normalize()
        const up = new THREE.Vector3().crossVectors(outward, along).normalize()

        // Each leaf points away from the middle and leans towards its own row.
        const length = along
          .clone()
          .multiplyScalar(side * 0.8)
          .addScaledVector(outward, row * 0.6)
          .normalize()
        const width = new THREE.Vector3().crossVectors(up, length).normalize()

        const leaf = new THREE.Mesh(geometry, gold)
        leaf.matrixAutoUpdate = false
        leaf.matrix
          .makeBasis(length.multiplyScalar(0.055), up.clone().multiplyScalar(0.009), width.multiplyScalar(0.021))
          .setPosition(point.addScaledVector(up, 0.006))
        leaves.add(leaf)
      }
    }
  }
  return leaves
}

function createCord() {
  const cord = new THREE.Group()
  const radius = BAND_RADIUS + 0.035

  // Each strand is a twisted rope.
  const twist = ropeTexture()
  twist.repeat.set(46, 1)
  const rope = gold.clone()
  rope.bumpMap = twist
  rope.bumpScale = 2.2
  rope.roughness = 0.36
  const arc = 1.22

  for (const y of [0.078, 0.112]) {
    const points: THREE.Vector3[] = []
    for (let i = 0; i <= 40; i++) {
      const angle = (i / 40) * 2 * arc - arc
      points.push(new THREE.Vector3(Math.sin(angle) * radius, y, Math.cos(angle) * radius))
    }
    const strand = new THREE.Mesh(new THREE.TubeGeometry(new THREE.CatmullRomCurve3(points), 120, 0.019, 12), rope)
    strand.castShadow = true
    cord.add(strand)
  }

  for (const side of [1, -1]) {
    const angle = side * (arc + 0.05)
    const button = new THREE.Mesh(new THREE.SphereGeometry(0.042, 16, 12), gold)
    button.position.set(Math.sin(angle) * radius, 0.095, Math.cos(angle) * radius)
    cord.add(button)
  }

  return cord
}

function outline(points: [number, number][], smooth: boolean) {
  if (!smooth) return new THREE.Shape(points.map(([x, y]) => new THREE.Vector2(x, y)))
  const curve = new THREE.CatmullRomCurve3(
    points.map(([x, y]) => new THREE.Vector3(x, y, 0)),
    true,
  )
  return new THREE.Shape(curve.getPoints(80).map((p) => new THREE.Vector2(p.x, p.y)))
}

function plate(shape: THREE.Shape, depth: number, material: THREE.Material, z: number) {
  const geometry = new THREE.ExtrudeGeometry(shape, {
    depth,
    bevelEnabled: true,
    bevelSize: 0.004,
    bevelThickness: 0.004,
    bevelSegments: 2,
  })
  const mesh = new THREE.Mesh(geometry, material)
  mesh.position.z = z
  return mesh
}

/** Winged badge on the front of the crown. */
function createBadge() {
  const navy = new THREE.MeshStandardMaterial({ color: '#1a2140', roughness: 0.6 })
  const badge = new THREE.Group()

  const plaque: [number, number][] = [
    [-0.29, 0.085],
    [-0.2, 0.125],
    [-0.08, 0.115],
    [0, 0.14],
    [0.08, 0.115],
    [0.2, 0.125],
    [0.29, 0.085],
    [0.23, 0],
    [0.1, -0.07],
    [0, -0.125],
    [-0.1, -0.07],
    [-0.23, 0],
  ]
  badge.add(plate(outline(plaque, true), 0.02, navy, 0))

  // Gold edging around the plaque.
  const edging = new THREE.CatmullRomCurve3(
    plaque.map(([x, y]) => new THREE.Vector3(x, y, 0.022)),
    true,
  )
  badge.add(new THREE.Mesh(new THREE.TubeGeometry(edging, 120, 0.007, 6, true), gold))

  const wing: [number, number][] = [
    [0.05, 0.07],
    [0.14, 0.095],
    [0.25, 0.085],
    [0.212, 0.058],
    [0.232, 0.04],
    [0.185, 0.022],
    [0.2, 0.002],
    [0.14, -0.008],
    [0.148, -0.028],
    [0.05, -0.02],
  ]
  badge.add(plate(outline(wing, false), 0.014, gold, 0.022))
  badge.add(plate(outline(wing.map(([x, y]) => [-x, y] as [number, number]).reverse(), false), 0.014, gold, 0.022))

  const shield: [number, number][] = [
    [-0.058, 0.088],
    [0, 0.1],
    [0.058, 0.088],
    [0.058, 0],
    [0, -0.09],
    [-0.058, 0],
  ]
  badge.add(plate(outline(shield, false), 0.022, gold, 0.022))
  badge.add(plate(outline(shield.map(([x, y]) => [x * 0.55, y * 0.55 + 0.004] as [number, number]), false), 0.006, navy, 0.046))

  // Sits on the front of the crown and leans with its slope.
  const profile = crownCurve.getPoints(200)
  const at = profile.find((p) => p.y >= 0.37) ?? profile[0]
  badge.position.set(0, at.y + frontRise(at.y, at.x), at.x + 0.004)
  badge.rotation.x = 0.55
  badge.traverse((part) => {
    part.castShadow = true
  })
  return badge
}

/**
 * Rough distance from a point to the cap's outer shape, in the cap's own coordinates.
 * The cloud uses it to make room for the cap, so the two never cut through each other.
 */
export function hatHullDistance(x: number, y: number, z: number) {
  const radius = BAND_RADIUS + 0.07 + 0.27 * THREE.MathUtils.smoothstep(y, 0.12, 0.5)
  return Math.max(Math.hypot(x, z) - radius, -y, y - 0.95)
}

/** The cap is built a little larger than its measurements. */
export const HAT_SCALE = 1.08

/** Pilot's cap. The origin is the middle of the band's lower edge; the visor points to +z. */
export function createHat() {
  const hat = new THREE.Group()
  hat.name = 'hat'
  hat.add(createCrown(), createBand(), createVisor(), createCord(), createBadge())
  hat.scale.setScalar(HAT_SCALE)
  return hat
}
