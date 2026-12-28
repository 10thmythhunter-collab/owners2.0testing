import { useEffect, useRef, type ButtonHTMLAttributes } from 'react'
import { SMOKE_FRAGMENT, SMOKE_VERTEX } from './smokeShader'
import styles from './SmokyButton.module.css'

/* Blues from the sky, the AI orb and the app's navy. */
const COLORS = {
  uPrimary: [0x1f, 0x5f, 0xd0],
  uSecondary: [0x5b, 0x9a, 0xe6],
  uShadow: [0x0c, 0x22, 0x5c],
}
const SPEED = 0.8

function createProgram(gl: WebGLRenderingContext) {
  const program = gl.createProgram()
  for (const [type, source] of [
    [gl.VERTEX_SHADER, SMOKE_VERTEX],
    [gl.FRAGMENT_SHADER, SMOKE_FRAGMENT],
  ] as const) {
    const shader = gl.createShader(type)
    if (!shader) return null
    gl.shaderSource(shader, source)
    gl.compileShader(shader)
    gl.attachShader(program, shader)
    gl.deleteShader(shader)
  }
  gl.linkProgram(program)
  return gl.getProgramParameter(program, gl.LINK_STATUS) ? program : null
}

/** Draws the smoke until the returned function is called. Without WebGL the CSS gradient stays. */
function startSmoke(canvas: HTMLCanvasElement) {
  const gl = canvas.getContext('webgl', { antialias: false })
  const program = gl && createProgram(gl)
  if (!gl || !program) return

  const buffer = gl.createBuffer()
  gl.bindBuffer(gl.ARRAY_BUFFER, buffer)
  gl.bufferData(gl.ARRAY_BUFFER, new Float32Array([-1, -1, 3, -1, -1, 3]), gl.STATIC_DRAW)
  const position = gl.getAttribLocation(program, 'aPosition')
  gl.enableVertexAttribArray(position)
  gl.vertexAttribPointer(position, 2, gl.FLOAT, false, 0, 0)

  gl.useProgram(program)
  const uniform = (name: string) => gl.getUniformLocation(program, name)
  gl.uniform1f(uniform('uSpeed'), SPEED)
  for (const [name, [r, g, b]] of Object.entries(COLORS)) {
    gl.uniform3f(uniform(name), r / 255, g / 255, b / 255)
  }
  const resolution = uniform('uResolution')
  const time = uniform('uTime')

  const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)')
  const startedAt = performance.now()
  let visible = true
  let frame = 0

  function render(now: number) {
    frame = 0
    gl!.uniform1f(time, Math.max(0, now - startedAt) / 1000)
    gl!.drawArrays(gl!.TRIANGLES, 0, 3)
    if (!reducedMotion.matches) schedule()
  }
  function schedule() {
    if (visible && !frame) frame = requestAnimationFrame(render)
  }

  const resizeObserver = new ResizeObserver(() => {
    const density = Math.min(window.devicePixelRatio, 1.5)
    canvas.width = Math.max(1, Math.round(canvas.clientWidth * density))
    canvas.height = Math.max(1, Math.round(canvas.clientHeight * density))
    gl.viewport(0, 0, canvas.width, canvas.height)
    gl.uniform2f(resolution, canvas.width, canvas.height)
    schedule()
  })
  const visibility = new IntersectionObserver((entries) => {
    visible = entries[entries.length - 1].isIntersecting
    schedule()
  })
  resizeObserver.observe(canvas)
  visibility.observe(canvas)
  reducedMotion.addEventListener('change', schedule)

  return () => {
    visible = false
    cancelAnimationFrame(frame)
    resizeObserver.disconnect()
    visibility.disconnect()
    reducedMotion.removeEventListener('change', schedule)
    gl.deleteBuffer(buffer)
    gl.deleteProgram(program)
  }
}

/** Button with slowly moving blue smoke behind its content. */
export function SmokyButton({
  children,
  className = '',
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement>) {
  const canvas = useRef<HTMLCanvasElement>(null)

  useEffect(() => {
    if (canvas.current) return startSmoke(canvas.current)
  }, [])

  return (
    <button type="button" {...props} className={`${styles.button} ${className}`}>
      <canvas ref={canvas} className={styles.smoke} aria-hidden="true" />
      {children}
    </button>
  )
}
