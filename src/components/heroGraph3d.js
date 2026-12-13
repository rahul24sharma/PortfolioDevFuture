import {
  AdditiveBlending,
  BufferGeometry,
  Color,
  Float32BufferAttribute,
  Group,
  IcosahedronGeometry,
  LineBasicMaterial,
  LineLoop,
  LineSegments,
  Mesh,
  MeshBasicMaterial,
  NormalBlending,
  PerspectiveCamera,
  Points,
  PointsMaterial,
  Scene,
  SphereGeometry,
  Vector3,
  WebGLRenderer,
  WireframeGeometry,
} from 'three'

const PALETTE = {
  dark: { edge: '#4fb8ff', node: '#8be3ff', hub: '#2f6bff', wire: '#00a9f4', pulse: '#bdf0ff', edgeOpacity: 0.32 },
  light: { edge: '#1f5fff', node: '#0089d1', hub: '#1f4fff', wire: '#0089d1', pulse: '#0b5fff', edgeOpacity: 0.28 },
}

const SOURCE_COUNT = 11
const SOURCE_RADIUS = 2.55
const HUB_RADIUS = 0.5

/** Evenly spread points on a sphere (Fibonacci lattice). */
function fibonacciSphere(n, r) {
  const pts = []
  const golden = Math.PI * (3 - Math.sqrt(5))
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2
    const rad = Math.sqrt(1 - y * y)
    const t = golden * i
    pts.push(new Vector3(Math.cos(t) * rad * r, y * r * 0.82, Math.sin(t) * rad * r))
  }
  return pts
}

/**
 * Vanilla three.js scene (no React renderer) — keeps the lazy chunk small.
 * Returns { setTheme, dispose }.
 */
export function createHeroGraph(container, { theme = 'dark', onFirstFrame } = {}) {
  const renderer = new WebGLRenderer({ antialias: true, alpha: true, powerPreference: 'low-power' })
  renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2))
  renderer.setClearColor(0x000000, 0)
  container.appendChild(renderer.domElement)

  const scene = new Scene()
  const camera = new PerspectiveCamera(38, 1, 0.1, 50)
  camera.position.set(0, 0.4, 8.2)
  camera.lookAt(0, 0, 0)

  const root = new Group()
  root.rotation.x = 0.18
  scene.add(root)

  // Hub
  const hubMat = new MeshBasicMaterial()
  const hub = new Mesh(new SphereGeometry(HUB_RADIUS, 40, 40), hubMat)
  root.add(hub)
  const wireMat = new LineBasicMaterial({ transparent: true, opacity: 0.35 })
  const wire = new LineSegments(new WireframeGeometry(new IcosahedronGeometry(0.92, 1)), wireMat)
  root.add(wire)

  // Sources
  const sources = fibonacciSphere(SOURCE_COUNT, SOURCE_RADIUS)
  const nodeMat = new MeshBasicMaterial()
  const nodeGeo = new SphereGeometry(0.075, 16, 16)
  for (const p of sources) {
    const m = new Mesh(nodeGeo, nodeMat)
    m.position.copy(p)
    root.add(m)
  }

  // Edges: source → hub surface, plus a few faint neighbour links
  const edgePos = []
  const ends = sources.map((p) => p.clone().setLength(HUB_RADIUS + 0.02))
  sources.forEach((p, i) => edgePos.push(p.x, p.y, p.z, ends[i].x, ends[i].y, ends[i].z))
  const edgeGeo = new BufferGeometry()
  edgeGeo.setAttribute('position', new Float32BufferAttribute(edgePos, 3))
  const edgeMat = new LineBasicMaterial({ transparent: true })
  root.add(new LineSegments(edgeGeo, edgeMat))

  const meshPos = []
  for (let i = 0; i < sources.length; i++) {
    const a = sources[i]
    const b = sources[(i + 3) % sources.length]
    meshPos.push(a.x, a.y, a.z, b.x, b.y, b.z)
  }
  const meshGeo = new BufferGeometry()
  meshGeo.setAttribute('position', new Float32BufferAttribute(meshPos, 3))
  const meshMat = new LineBasicMaterial({ transparent: true, opacity: 0.08 })
  root.add(new LineSegments(meshGeo, meshMat))

  // Orbit ring
  const ringPos = []
  for (let i = 0; i < 128; i++) {
    const a = (i / 128) * Math.PI * 2
    ringPos.push(Math.cos(a) * 3.15, 0, Math.sin(a) * 3.15)
  }
  const ringGeo = new BufferGeometry()
  ringGeo.setAttribute('position', new Float32BufferAttribute(ringPos, 3))
  const ringMat = new LineBasicMaterial({ transparent: true, opacity: 0.18 })
  const ring = new LineLoop(ringGeo, ringMat)
  ring.rotation.set(0.35, 0, 0.2)
  root.add(ring)

  // Pulses: data travelling from each source into the hub
  const PULSES_PER_EDGE = 2
  const pulseCount = sources.length * PULSES_PER_EDGE
  const pulseArr = new Float32Array(pulseCount * 3)
  const pulseGeo = new BufferGeometry()
  pulseGeo.setAttribute('position', new Float32BufferAttribute(pulseArr, 3))
  const pulseMat = new PointsMaterial({ size: 0.07, transparent: true, depthWrite: false })
  root.add(new Points(pulseGeo, pulseMat))
  const offsets = Array.from({ length: pulseCount }, (_, i) => (i % PULSES_PER_EDGE) / PULSES_PER_EDGE + Math.random() * 0.3)
  const speeds = sources.map(() => 0.22 + Math.random() * 0.18)

  function setTheme(next) {
    const p = PALETTE[next === 'light' ? 'light' : 'dark']
    hubMat.color = new Color(p.hub)
    nodeMat.color = new Color(p.node)
    wireMat.color = new Color(p.wire)
    edgeMat.color = new Color(p.edge)
    edgeMat.opacity = p.edgeOpacity
    meshMat.color = new Color(p.edge)
    ringMat.color = new Color(p.edge)
    pulseMat.color = new Color(p.pulse)
    pulseMat.blending = next === 'light' ? NormalBlending : AdditiveBlending
    pulseMat.needsUpdate = true
  }
  setTheme(theme)

  // Sizing
  function resize() {
    const { clientWidth: w, clientHeight: h } = container
    if (!w || !h) return
    renderer.setSize(w, h, false)
    camera.aspect = w / h
    camera.updateProjectionMatrix()
  }
  const ro = new ResizeObserver(resize)
  ro.observe(container)
  resize()

  // Pointer parallax (desktop only — this module never loads on touch-first screens)
  const target = { x: 0, y: 0 }
  const onPointer = (e) => {
    target.x = (e.clientX / window.innerWidth - 0.5) * 2
    target.y = (e.clientY / window.innerHeight - 0.5) * 2
  }
  window.addEventListener('pointermove', onPointer, { passive: true })

  // Only animate while visible on screen and the tab is active
  let onScreen = true
  const io = new IntersectionObserver(([e]) => {
    onScreen = e.isIntersecting
    if (onScreen) start()
  })
  io.observe(container)
  const onVis = () => document.visibilityState === 'visible' && start()
  document.addEventListener('visibilitychange', onVis)

  let raf = 0
  let last = performance.now()
  let elapsed = 0
  let firstFrame = true

  function frame(now) {
    raf = 0
    if (!onScreen || document.visibilityState !== 'visible') return
    const dt = Math.min(0.05, (now - last) / 1000)
    last = now
    elapsed += dt

    root.rotation.y += dt * 0.1
    root.rotation.x += (0.18 + target.y * 0.12 - root.rotation.x) * 0.04
    root.position.x += (target.x * 0.15 - root.position.x) * 0.04
    wire.rotation.y -= dt * 0.15
    hub.scale.setScalar(1 + Math.sin(elapsed * 1.6) * 0.03)

    for (let i = 0; i < pulseCount; i++) {
      const e = Math.floor(i / PULSES_PER_EDGE)
      const t = (elapsed * speeds[e] + offsets[i]) % 1
      const a = sources[e]
      const b = ends[e]
      pulseArr[i * 3] = a.x + (b.x - a.x) * t
      pulseArr[i * 3 + 1] = a.y + (b.y - a.y) * t
      pulseArr[i * 3 + 2] = a.z + (b.z - a.z) * t
    }
    pulseGeo.attributes.position.needsUpdate = true

    renderer.render(scene, camera)
    if (firstFrame) {
      firstFrame = false
      onFirstFrame?.()
    }
    raf = requestAnimationFrame(frame)
  }

  function start() {
    if (raf) return
    last = performance.now()
    raf = requestAnimationFrame(frame)
  }
  start()

  function dispose() {
    cancelAnimationFrame(raf)
    ro.disconnect()
    io.disconnect()
    window.removeEventListener('pointermove', onPointer)
    document.removeEventListener('visibilitychange', onVis)
    scene.traverse((o) => {
      o.geometry?.dispose()
      o.material?.dispose()
    })
    renderer.dispose()
    renderer.domElement.remove()
  }

  return { setTheme, dispose }
}
