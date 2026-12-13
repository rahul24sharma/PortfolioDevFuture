import { useEffect, useRef, useState } from 'react'
import { useAppPreferences } from '../contexts/AppPreferencesContext.jsx'

/** Source nodes around the hub — same layout idea as the 3D scene. */
const SOURCES = Array.from({ length: 9 }, (_, i) => {
  const a = (i / 9) * Math.PI * 2 - Math.PI / 2
  const r = i % 2 ? 150 : 128
  return { x: 200 + Math.cos(a) * r, y: 200 + Math.sin(a) * r }
})

/** Static diagram: shown first, on tablets, with reduced motion, or if WebGL is unavailable. */
function StaticGraph() {
  return (
    <svg className="hero-visual__svg" viewBox="0 0 400 400" aria-hidden>
      <defs>
        <radialGradient id="hub-grad" cx="35%" cy="35%" r="70%">
          <stop offset="0" stopColor="var(--grad-c)" />
          <stop offset="0.5" stopColor="var(--grad-b)" />
          <stop offset="1" stopColor="var(--grad-a)" />
        </radialGradient>
      </defs>
      <circle cx="200" cy="200" r="176" className="hero-visual__orbit" />
      {SOURCES.map((s, i) => (
        <line key={`l${i}`} x1={s.x} y1={s.y} x2="200" y2="200" className="hero-visual__edge" />
      ))}
      <circle cx="200" cy="200" r="58" className="hero-visual__halo" />
      <circle cx="200" cy="200" r="34" fill="url(#hub-grad)" />
      {SOURCES.map((s, i) => (
        <circle key={`n${i}`} cx={s.x} cy={s.y} r="6" className="hero-visual__node" />
      ))}
    </svg>
  )
}

function canUse3D() {
  if (!window.matchMedia('(min-width: 1024px)').matches) return false
  if (window.matchMedia('(prefers-reduced-motion: reduce)').matches) return false
  if (navigator.connection?.saveData) return false
  try {
    const c = document.createElement('canvas')
    return Boolean(c.getContext('webgl2') || c.getContext('webgl'))
  } catch {
    return false
  }
}

/**
 * Hero illustration: "many sources → one hub" (what an MCP server does).
 * Three.js is only downloaded on desktop, after the page is idle, so it never
 * competes with the first paint or with phones' bandwidth.
 */
export function HeroVisual() {
  const { resolvedTheme } = useAppPreferences()
  const mountRef = useRef(null)
  const sceneRef = useRef(null)
  const [ready3D, setReady3D] = useState(false)

  useEffect(() => {
    if (!canUse3D()) return
    let cancelled = false
    const idle = window.requestIdleCallback ?? ((cb) => window.setTimeout(cb, 1200))
    const cancelIdle = window.cancelIdleCallback ?? window.clearTimeout
    const handle = idle(async () => {
      const { createHeroGraph } = await import('./heroGraph3d.js')
      if (cancelled || !mountRef.current) return
      sceneRef.current = createHeroGraph(mountRef.current, {
        theme: document.documentElement.dataset.theme,
        onFirstFrame: () => !cancelled && setReady3D(true),
      })
    })
    return () => {
      cancelled = true
      cancelIdle(handle)
      sceneRef.current?.dispose()
      sceneRef.current = null
    }
  }, [])

  useEffect(() => {
    sceneRef.current?.setTheme(resolvedTheme)
  }, [resolvedTheme])

  return (
    <div className={`hero-visual ${ready3D ? 'hero-visual--3d' : ''}`} aria-hidden>
      <div className="hero-visual__glow" />
      <StaticGraph />
      <div ref={mountRef} className="hero-visual__canvas" />
    </div>
  )
}
