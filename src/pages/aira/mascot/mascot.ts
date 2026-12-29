import * as THREE from 'three'
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js'
import { cloudFrontZ, createCloud, EYE_Y } from './cloud'
import { createGlasses } from './glasses'
import { createHat, HAT_SCALE, hatHullDistance } from './hat'
import { createVapor } from './vapor'

/* Where the glasses and the cap rest, measured from the middle of the cloud. */
const FACE_Z = cloudFrontZ(0, EYE_Y) + 0.035
const HAT_REST = new THREE.Vector3(-0.22, 0.74, 0)
const HAT_TILT = new THREE.Euler(0.1, 0.24, 0.15)

/* Intro timeline, in seconds. */
/* The glasses land while the cloud is still turning, about an eighth of a turn before it stops. */
const GLASSES_AT = 0.71
const GLASSES_FLIGHT = 0.55
const HAT_AT = GLASSES_AT + GLASSES_FLIGHT + 0.5
const HAT_FALL = 0.42
const HAT_DROP_HEIGHT = 4.6
/** Size on screen: at 1 the cloud fills the width of the canvas. */
const SIZE = 0.75
const INTRO_END = HAT_AT + HAT_FALL

/* Shaking the phone hard throws the cap and glasses off. */
const SHAKE_STRENGTH = 17 // m/s², well above walking or a firm tap
const SHAKE_JOLTS = 4 // this many jolts in quick succession count as a shake
const SHAKE_RETURN = 2 // seconds until the glasses come back
const SHAKE_HAT_DELAY = 0.15 // the cap follows this long after the glasses are on
const SHAKE_COOLDOWN = 30 // seconds before another shake counts

/** While it spins the cloud leans to the right; it straightens up as the spin runs out. */
const SPIN_LEAN = -0.42
const STRAIGHTEN_BELOW = 1.3

/** A value on a spring: it chases `target` and wobbles around it before coming to rest. */
type Spring = { x: number; v: number; target: number; stiffness: number; damping: number }

function spring(stiffness: number, damping: number, x = 0, target = 0): Spring {
  return { x, v: 0, target, stiffness, damping }
}

function stepSpring(s: Spring, dt: number) {
  s.v += (-s.stiffness * (s.x - s.target) - s.damping * s.v) * dt
  s.x += s.v * dt
}

const clamp01 = (value: number) => Math.min(1, Math.max(0, value))
const lerp = THREE.MathUtils.lerp

/**
 * Draws the cloud mascot on the canvas and plays its intro: the cloud spins and stops,
 * the sunglasses are put on, then the cap drops on its head. Every landing makes the cloud bobble.
 * Afterwards it follows the tilt of the phone (or the mouse), so it reads as a 3D object.
 * A tap squeezes it; a hard shake of the phone throws its cap and glasses off for a few seconds.
 * With `animate` off it is drawn dressed and still. Returns a function that cleans everything up.
 */
export function createCloudMascot(canvas: HTMLCanvasElement, { animate }: { animate: boolean }) {
  const renderer = new THREE.WebGLRenderer({ canvas, antialias: true, alpha: true })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2))
  renderer.shadowMap.enabled = true
  renderer.toneMapping = THREE.NeutralToneMapping

  const scene = new THREE.Scene()
  const pmrem = new THREE.PMREMGenerator(renderer)
  const environment = pmrem.fromScene(new RoomEnvironment(), 0.04)
  scene.environment = environment.texture
  scene.environmentIntensity = 0.55

  // Sky above, its blue bounced back from below.
  scene.add(new THREE.HemisphereLight('#ffffff', '#7ea6e6', 1.05))

  // The sun stands in the top left corner of the screen: warm light from there, shade to the lower right.
  const sun = new THREE.DirectionalLight('#fff0d4', 2.7)
  sun.position.set(-5, 5.5, 3.2)
  sun.castShadow = true
  sun.shadow.mapSize.set(1024, 1024)
  sun.shadow.camera.left = -3
  sun.shadow.camera.right = 3
  sun.shadow.camera.top = 3
  sun.shadow.camera.bottom = -3
  sun.shadow.camera.near = 1
  sun.shadow.camera.far = 16
  sun.shadow.radius = 5
  sun.shadow.bias = -0.0008
  sun.shadow.normalBias = 0.03
  scene.add(sun)

  // The same sun catching the edges from behind.
  const rim = new THREE.DirectionalLight('#ffd08a', 2.2)
  rim.position.set(-4.5, 4, -3.5)
  scene.add(rim)

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 50)

  // The cloud, the glasses and the cap are three separate objects that move together inside `root`.
  const root = new THREE.Group()
  // The cloud gets a soft seat where the cap rests, so the two never cut through each other.
  const toHat = new THREE.Matrix4()
    .compose(HAT_REST, new THREE.Quaternion().setFromEuler(HAT_TILT), new THREE.Vector3().setScalar(HAT_SCALE))
    .invert()
  const probe = new THREE.Vector3()
  const { cloud, setDent, setTime, setCrumple, setSurprise } = createCloud((x, y, z) => {
    probe.set(x, y, z).applyMatrix4(toHat)
    return hatHullDistance(probe.x, probe.y, probe.z) * HAT_SCALE
  })
  const glasses = createGlasses()
  const hat = createHat()
  // The glasses sit in a mount that turns with the cloud, so they stay on its face while it still spins.
  const glassesMount = new THREE.Group()
  glassesMount.rotation.order = 'ZYX'
  glassesMount.add(glasses)
  root.add(cloud, glassesMount, hat)
  scene.add(root)
  // Turn first, then lean: the cloud spins around its own leaning axis.
  cloud.rotation.order = 'ZYX'

  const vapor = createVapor()
  scene.add(vapor.group)

  /* Springs. Each landing gives some of them a push; they do the bobbling. */
  const pop = spring(130, 14, 0, 1) // cloud growing in
  const spin = spring(7, 4.3, -Math.PI * 4) // two turns, coming to a stop
  const lean = spring(70, 6, SPIN_LEAN, SPIN_LEAN) // cloud leaning to the right while it spins
  const squash = spring(150, 6.5) // cloud height: below zero is squashed, above is stretched
  const dip = spring(110, 7) // cloud pushed down
  const push = spring(120, 8) // cloud pushed back
  const nod = spring(85, 5) // cloud tipping forward and back
  const sway = spring(80, 5) // cloud tipping left and right
  const glassesPress = spring(260, 13) // glasses pressing into the face
  const glassesTilt = spring(190, 7)
  const hatHop = spring(95, 6.5) // cap lagging behind the cloud under it
  const hatTilt = spring(120, 5)
  const hatPitch = spring(120, 6)
  const lookX = spring(60, 13) // turning to follow the phone's tilt: -1 left, 1 right
  const lookY = spring(60, 13) // -1 up, 1 down
  const squeeze = spring(170, 9) // being squeezed by a tap: 1 while held, bouncing back on release
  const surprise = spring(220, 19, 1, 1) // the surprised face; it starts out surprised by its own spinning
  const springs = [squeeze, surprise, lookX, lookY, pop, spin, lean, squash, dip, push, nod, sway, glassesPress, glassesTilt, hatHop, hatTilt, hatPitch]

  let glassesOn = false
  let hatOn = false

  const random = (min: number, max: number) => min + Math.random() * (max - min)
  const from = new THREE.Vector3()
  const drift = new THREE.Vector3()

  function landGlasses() {
    glassesOn = true
    glassesPress.v = -1.7
    glassesTilt.v = 2.2
    push.v = -1.5
    nod.v = -2.3
    squash.v = 1
  }

  function landHat() {
    hatOn = true
    isShakenOff = false
    // The cap knocks a ring of vapor out from under its rim, and more from the sides of the squashed cloud.
    for (let i = 0; i < 18; i++) {
      const angle = (i / 18) * Math.PI * 2 + random(-0.15, 0.15)
      const out = random(0.8, 1.7)
      from.set(HAT_REST.x + Math.sin(angle) * 0.85, HAT_REST.y + random(-0.05, 0.12), Math.cos(angle) * 0.85)
      drift.set(Math.sin(angle) * out, random(0.1, 0.7), Math.cos(angle) * out * 0.6)
      vapor.emit(from, drift, { life: random(0.9, 1.4), from: 0.24, to: 0.95, opacity: 0.7 })
    }
    for (const side of [1, -1]) {
      for (let i = 0; i < 4; i++) {
        from.set(side * random(1.5, 1.8), random(-0.6, -0.2), random(-0.1, 0.3))
        drift.set(side * random(0.9, 1.5), random(-0.3, 0.15), 0)
        vapor.emit(from, drift, { life: random(0.9, 1.3), from: 0.25, to: 0.9, opacity: 0.6 })
      }
    }
    squash.v = -2.3
    dip.v = -2
    nod.v = 1.4
    sway.v = 1.2
    hatHop.v = -0.3
    hatTilt.v = -2.8
    hatPitch.v = -1.2
  }

  let time = 0

  /* When the glasses and the cap start their way onto the cloud. A shake sets new times for their return. */
  let glassesAt = GLASSES_AT
  let hatAt = HAT_AT
  let lastShake = -Infinity
  const shakenOff = [
    { object: glasses, velocity: new THREE.Vector3(), tumble: new THREE.Vector3(), returnsAt: () => glassesAt },
    { object: hat, velocity: new THREE.Vector3(), tumble: new THREE.Vector3(), returnsAt: () => hatAt },
  ]
  let isShakenOff = false

  /**
   * A hard shake throws the cap and the glasses off. They come back after a few seconds,
   * and the next shake only counts once the cooldown has passed.
   */
  function shakeOff() {
    if (!hatOn || time - lastShake < SHAKE_COOLDOWN) return
    lastShake = time
    isShakenOff = true
    glassesOn = hatOn = false
    glassesAt = time + SHAKE_RETURN
    hatAt = glassesAt + GLASSES_FLIGHT + SHAKE_HAT_DELAY

    const [lostGlasses, lostHat] = shakenOff
    lostGlasses.velocity.set(random(1.6, 2.4), random(2.6, 3.4), random(1.5, 2.5))
    lostGlasses.tumble.set(random(-7, -4), random(1, 3), random(-5, -2))
    lostHat.velocity.set(random(-2.2, -1.2), random(4, 5), random(0.5, 1.5))
    lostHat.tumble.set(random(2, 4), random(-2, 2), random(3, 6))

    // The cloud is startled and wobbles from the shake.
    surprise.target = 1
    surprisedUntil = time + 1.4
    squash.v = 1.8
    sway.v = 2.4
    nod.v = -1.6
  }

  let pressed = false
  let surprisedUntil = Infinity
  let spinning = true

  /** A tap squeezes the cloud: it crumples, vapor is pressed out of it and it looks surprised. */
  function press() {
    pressed = true
    squeeze.target = 1
    surprise.target = 1
    surprisedUntil = time + 0.9
    nod.v -= 1.3
    hatHop.v += 1
    hatTilt.v += 1.6
    glassesTilt.v -= 1.4
    for (const side of [1, -1]) {
      for (let i = 0; i < 7; i++) {
        from.set(side * random(1.4, 1.9), random(-0.6, 0.4), random(-0.2, 0.4)).add(root.position)
        drift.set(side * random(0.9, 1.9), random(-0.3, 0.6), random(-0.2, 0.4))
        vapor.emit(from, drift, { life: random(0.7, 1.1), from: 0.2, to: 0.85, opacity: 0.65 })
      }
    }
    for (let i = 0; i < 5; i++) {
      from.set(random(-1.2, 1.2), random(-1, -0.8), random(0, 0.4)).add(root.position)
      drift.set(random(-0.4, 0.4), random(-1.2, -0.6), 0.1)
      vapor.emit(from, drift, { life: random(0.7, 1), from: 0.2, to: 0.75, opacity: 0.55 })
    }
  }

  function release() {
    pressed = false
    squeeze.target = 0
  }

  /** Moves the whole intro forward by a small step of time. */
  function advance(dt: number) {
    time += dt
    if (Math.abs(spin.x) < STRAIGHTEN_BELOW) lean.target = 0
    if (!glassesOn && time >= glassesAt + GLASSES_FLIGHT) landGlasses()
    if (!hatOn && time >= hatAt + HAT_FALL) landHat()

    // Shaken off: the cap and the glasses tumble away and fall out of sight.
    for (const item of shakenOff) {
      if (!isShakenOff || time >= item.returnsAt()) continue
      item.object.position.addScaledVector(item.velocity, dt)
      item.velocity.y -= 9.5 * dt
      item.object.rotation.x += item.tumble.x * dt
      item.object.rotation.y += item.tumble.y * dt
      item.object.rotation.z += item.tumble.z * dt
    }
    for (const s of springs) stepSpring(s, dt)

    // The spin has run out: the surprise gives way to a smile.
    if (spinning && Math.abs(spin.x) < 0.08 && Math.abs(spin.v) < 0.7) {
      spinning = false
      surprisedUntil = time
    }
    if (!pressed && time > surprisedUntil) surprise.target = 0
    vapor.update(dt)
  }

  function pose() {
    const height = 1 + squash.x
    const width = 1 / Math.sqrt(Math.max(0.5, height))

    // Once dressed, the cloud floats gently.
    const float = THREE.MathUtils.smoothstep(time, INTRO_END + 0.5, INTRO_END + 2)
    // Tilting the phone turns the whole mascot and slides it a little, which shows its depth.
    root.position.set(lookX.x * 0.14, dip.x + float * Math.sin(time * 1.5) * 0.045 - lookY.x * 0.06, push.x)
    root.rotation.set(nod.x + lookY.x * 0.3, lookX.x * 0.45, sway.x + float * Math.sin(time * 0.95) * 0.022)
    setTime(time)

    // Squeezed from the sides, cap and glasses included, so nothing cuts through.
    const grip = squeeze.x
    root.scale.set(1 - 0.13 * grip, 1 + 0.07 * grip, 1 - 0.07 * grip)
    setCrumple(Math.max(0, grip))
    setSurprise(surprise.x)

    cloud.scale.set(pop.x * width, pop.x * height, pop.x * width)
    cloud.rotation.y = spin.x
    cloud.rotation.z = lean.x
    setDent(hatOn ? 1 : 0)

    const flight = clamp01((time - glassesAt) / GLASSES_FLIGHT)
    glasses.visible = time >= glassesAt || isShakenOff
    if (isShakenOff && time < glassesAt) {
      // In the air after a shake: `advance` moves them.
    } else if (flight < 1) {
      // They appear in front of the face, hover, then speed up towards it.
      const travel = flight ** 2.4
      // The mount swings round to meet the turning face.
      glassesMount.rotation.set(0, spin.x * travel, lean.x * travel)
      const grow = clamp01(flight / 0.4)
      glasses.scale.setScalar(1 - (1 - grow) ** 3)
      glasses.position.set(0, lerp(EYE_Y + 0.75, EYE_Y, travel), lerp(FACE_Z + 2.1, FACE_Z, travel))
      glasses.rotation.set(lerp(-0.85, 0, travel), 0, lerp(0.4, 0, travel))
    } else {
      glasses.scale.setScalar(1)
      glassesMount.rotation.set(0, spin.x, lean.x)
      // They ride down with the top of the cloud, keeping their distance to the cap.
      // Surprise lifts them a little, like raised eyebrows.
      glasses.position.set(0, EYE_Y - (1 - height) * HAT_REST.y + surprise.x * 0.05, FACE_Z * width + glassesPress.x)
      glasses.rotation.set(0, 0, glassesTilt.x)
    }

    const fall = clamp01((time - hatAt) / HAT_FALL)
    hat.visible = time >= hatAt || isShakenOff
    if (isShakenOff && time < hatAt) {
      // In the air after a shake.
    } else if (fall < 1) {
      // Falls faster and faster, straightening up on the way down.
      hat.position.set(HAT_REST.x, HAT_REST.y + HAT_DROP_HEIGHT * (1 - fall * fall), HAT_REST.z)
      hat.rotation.set(HAT_TILT.x + (1 - fall) * 0.5, HAT_TILT.y, HAT_TILT.z - (1 - fall) * 0.45)
    } else {
      hat.position.set(HAT_REST.x, HAT_REST.y * height + hatHop.x, HAT_REST.z)
      hat.rotation.set(HAT_TILT.x + hatPitch.x, HAT_TILT.y, HAT_TILT.z + hatTilt.x)
    }
  }

  function resize() {
    const width = canvas.clientWidth
    const height = canvas.clientHeight
    if (!width || !height) return
    renderer.setSize(width, height, false)
    camera.aspect = width / height

    // Far enough to fit the cloud's width, and its height with the cap on.
    const halfFov = Math.tan(THREE.MathUtils.degToRad(camera.fov / 2))
    const distance = Math.max(2.25 / (halfFov * camera.aspect), 1.75 / halfFov) + 1
    camera.position.set(0, 0.25, distance)
    camera.lookAt(0, 0.25, 0)
    camera.zoom = SIZE
    camera.updateProjectionMatrix()
    if (!animate) renderer.render(scene, camera)
  }

  const observer = new ResizeObserver(resize)
  observer.observe(canvas)

  /* Tilt of the phone, measured from how it was held when the page opened. */
  const clampLook = (value: number) => THREE.MathUtils.clamp(value, -1, 1)
  const FULL_TILT = 22 // degrees of tilt for the full turn
  let neutral: { beta: number; gamma: number } | undefined

  function onOrientation({ beta, gamma }: DeviceOrientationEvent) {
    if (beta === null || gamma === null) return
    neutral ??= { beta, gamma }
    // The neutral position follows slowly, so a new way of holding the phone becomes the middle again.
    neutral.beta += (beta - neutral.beta) * 0.004
    neutral.gamma += (gamma - neutral.gamma) * 0.004
    lookX.target = clampLook((gamma - neutral.gamma) / FULL_TILT)
    lookY.target = clampLook((beta - neutral.beta) / FULL_TILT)
  }

  // With a mouse there is no tilt, so the mascot follows the pointer instead.
  function onPointerMove(event: PointerEvent) {
    if (event.pointerType !== 'mouse') return
    lookX.target = clampLook((event.clientX / window.innerWidth) * 2 - 1)
    lookY.target = clampLook((event.clientY / window.innerHeight) * 2 - 1)
  }

  let jolts = 0
  let lastJolt = 0

  function onMotion(event: DeviceMotionEvent) {
    // Movement without gravity where the phone gives it; otherwise how far the total is from gravity alone.
    const moving = event.acceleration
    const total = event.accelerationIncludingGravity
    let strength: number
    if (moving?.x != null) strength = Math.hypot(moving.x, moving.y ?? 0, moving.z ?? 0)
    else if (total?.x != null) strength = Math.abs(Math.hypot(total.x, total.y ?? 0, total.z ?? 0) - 9.81)
    else return
    if (strength < SHAKE_STRENGTH) return

    const now = performance.now()
    if (now - lastJolt > 800) jolts = 0
    // Readings from the same swing of the hand count once.
    if (now - lastJolt < 80) return
    lastJolt = now
    if (++jolts >= SHAKE_JOLTS) {
      jolts = 0
      shakeOff()
    }
  }

  const raycaster = new THREE.Raycaster()
  const pointer = new THREE.Vector2()

  function onPointerDown(event: PointerEvent) {
    // Only once it is dressed, and only when the tap lands on the mascot itself.
    if (!hatOn) return
    const box = canvas.getBoundingClientRect()
    pointer.set(((event.clientX - box.left) / box.width) * 2 - 1, 1 - ((event.clientY - box.top) / box.height) * 2)
    raycaster.setFromCamera(pointer, camera)
    if (raycaster.intersectObject(root, true).length) press()
  }

  let frame = 0
  if (animate) {
    canvas.addEventListener('pointerdown', onPointerDown)
    window.addEventListener('pointerup', release)
    window.addEventListener('pointercancel', release)
    window.addEventListener('deviceorientation', onOrientation)
    window.addEventListener('devicemotion', onMotion)
    window.addEventListener('pointermove', onPointerMove)

    let last: number | undefined
    const STEP = 1 / 240

    const tick = (now: number) => {
      frame = requestAnimationFrame(tick)
      // After a pause (a hidden tab, a slow frame) the animation continues instead of jumping ahead.
      let elapsed = Math.min((now - (last ?? now)) / 1000, 1 / 20)
      last = now

      while (elapsed > 0) {
        const dt = Math.min(STEP, elapsed)
        elapsed -= dt
        advance(dt)
      }

      pose()
      renderer.render(scene, camera)
    }
    frame = requestAnimationFrame(tick)
  } else {
    // Dressed and at rest.
    time = INTRO_END
    pop.x = 1
    spin.x = 0
    lean.x = lean.target = 0
    surprise.x = surprise.target = 0
    glassesOn = hatOn = true
    pose()
  }
  resize()

  return () => {
    cancelAnimationFrame(frame)
    observer.disconnect()
    window.removeEventListener('deviceorientation', onOrientation)
    window.removeEventListener('devicemotion', onMotion)
    window.removeEventListener('pointermove', onPointerMove)
    canvas.removeEventListener('pointerdown', onPointerDown)
    window.removeEventListener('pointerup', release)
    window.removeEventListener('pointercancel', release)
    scene.traverse((object) => {
      if (!(object instanceof THREE.Mesh)) return
      object.geometry.dispose()
      for (const material of [object.material].flat()) material.dispose()
    })
    vapor.dispose()
    environment.dispose()
    pmrem.dispose()
    renderer.dispose()
  }
}
