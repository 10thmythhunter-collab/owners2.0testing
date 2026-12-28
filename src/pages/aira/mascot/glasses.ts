import * as THREE from 'three'
import { gold } from './materials'

/** Outline of the right lens around its own center: flat on top, drooping to the outer bottom. */
const LENS_OUTLINE: [number, number][] = [
  [-0.255, 0.02],
  [-0.21, 0.17],
  [0, 0.21],
  [0.22, 0.175],
  [0.285, 0.03],
  [0.23, -0.15],
  [0.05, -0.235],
  [-0.15, -0.19],
]

const LENS_X = 0.365
/** Each lens turns slightly so the pair wraps around the face. */
const WRAP = 0.14

function tube(points: [number, number, number][], radius: number) {
  const curve = new THREE.CatmullRomCurve3(points.map((p) => new THREE.Vector3(...p)))
  const mesh = new THREE.Mesh(new THREE.TubeGeometry(curve, 32, radius, 10), gold)
  mesh.castShadow = true
  return mesh
}

function createLens(side: 1 | -1, glass: THREE.Material) {
  const outline = new THREE.CatmullRomCurve3(
    LENS_OUTLINE.map(([x, y]) => new THREE.Vector3(x * side, y, 0)),
    true,
    'centripetal',
  )

  const shape = new THREE.Shape(outline.getPoints(72).map((p) => new THREE.Vector2(p.x, p.y)))
  const lens = new THREE.Mesh(new THREE.ShapeGeometry(shape), glass)
  lens.castShadow = true

  const rim = new THREE.Mesh(new THREE.TubeGeometry(outline, 96, 0.014, 10, true), gold)
  rim.castShadow = true

  const group = new THREE.Group()
  group.add(lens, rim)
  group.position.x = LENS_X * side
  group.rotation.y = WRAP * side
  return group
}

/** Aviator sunglasses. The origin is between the lenses; they face +z. */
export function createGlasses() {
  const glass = new THREE.MeshPhysicalMaterial({
    color: '#0d0f13',
    metalness: 0.85,
    roughness: 0.1,
    clearcoat: 1,
    clearcoatRoughness: 0.05,
    side: THREE.DoubleSide,
    // Dark, but the eyes still show through.
    transparent: true,
    opacity: 0.8,
  })

  const glasses = new THREE.Group()
  glasses.name = 'glasses'
  glasses.add(createLens(1, glass), createLens(-1, glass))

  // Top bar and the nose bridge under it.
  glasses.add(
    tube(
      [
        [-0.157, 0.172, 0.029],
        [0, 0.18, 0.038],
        [0.157, 0.172, 0.029],
      ],
      0.011,
    ),
    tube(
      [
        [-0.112, 0.03, 0.036],
        [-0.06, 0.085, 0.045],
        [0, 0.1, 0.05],
        [0.06, 0.085, 0.045],
        [0.112, 0.03, 0.036],
      ],
      0.011,
    ),
  )

  // Temples, running back from the outer top of each lens.
  for (const side of [1, -1]) {
    glasses.add(
      tube(
        [
          [0.6 * side, 0.125, -0.03],
          [0.66 * side, 0.125, -0.07],
          [0.69 * side, 0.12, -0.3],
          [0.71 * side, 0.1, -0.62],
        ],
        0.012,
      ),
    )
    const hinge = new THREE.Mesh(new THREE.SphereGeometry(0.022, 12, 10), gold)
    hinge.position.set(0.655 * side, 0.125, -0.06)
    glasses.add(hinge)
  }

  return glasses
}
