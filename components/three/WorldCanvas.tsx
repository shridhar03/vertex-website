'use client'
/**
 * The persistent 3D world. Loaded lazily by WorldMount (next/dynamic, ssr:false) and the ONLY entry point
 * that pulls three.js / @react-three into the bundle. Decorative: aria-hidden, no focusable content.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { Canvas } from '@react-three/fiber'
import { sceneStore } from '@/lib/three/scene-store'
import { SceneDirector, type WorldColors } from './SceneDirector'

export type WorldCanvasProps = {
  tier: 'high' | 'mid'
  /** first frame rendered: safe to fade in */
  onReady: () => void
  /** slow first frames or WebGL context lost: unmount and fall back to the still */
  onFail: (reason: 'slow' | 'lost') => void
}

function readColors(): WorldColors {
  const root = document.documentElement
  const cs = getComputedStyle(root)
  const v = (name: string) => cs.getPropertyValue(name).trim()
  return {
    signal: v('--color-signal'),
    primary: v('--color-primary'),
    python: v('--color-accent-python'),
    java: v('--color-accent-java'),
    dark: root.getAttribute('data-theme') !== 'light',
  }
}

/** Scene transitions keep the loop running this long even when the hero is off screen. */
const MORPH_MS = 3500

type Loop = 'always' | 'demand' | 'never'

function useFrameloop(): Loop {
  const [loop, setLoop] = useState<Loop>('always')
  const morphUntil = useRef(0)

  useEffect(() => {
    let raf = 0
    let timer = 0
    const compute = () => {
      raf = 0
      if (document.hidden) return setLoop('never')
      const heroOnScreen = window.scrollY < window.innerHeight * 1.2
      const morphing = performance.now() < morphUntil.current
      setLoop(heroOnScreen || morphing ? 'always' : 'demand')
    }
    const schedule = () => {
      if (!raf) raf = requestAnimationFrame(compute)
    }
    const onScene = () => {
      morphUntil.current = performance.now() + MORPH_MS
      compute()
      window.clearTimeout(timer)
      timer = window.setTimeout(compute, MORPH_MS + 50)
    }
    // visibilitychange must act even while rAF is throttled in a hidden tab
    document.addEventListener('visibilitychange', compute)
    window.addEventListener('scroll', schedule, { passive: true })
    window.addEventListener('resize', schedule, { passive: true })
    const unsub = sceneStore.subscribe(onScene)
    compute()
    return () => {
      document.removeEventListener('visibilitychange', compute)
      window.removeEventListener('scroll', schedule)
      window.removeEventListener('resize', schedule)
      unsub()
      if (raf) cancelAnimationFrame(raf)
      window.clearTimeout(timer)
    }
  }, [])

  return loop
}

export default function WorldCanvas({ tier, onReady, onFail }: WorldCanvasProps) {
  const [colors, setColors] = useState<WorldColors>(readColors)
  const frameloop = useFrameloop()
  const failed = useRef(false)

  useEffect(() => {
    const mo = new MutationObserver(() => setColors(readColors()))
    mo.observe(document.documentElement, { attributes: true, attributeFilter: ['data-theme', 'class', 'style'] })
    return () => mo.disconnect()
  }, [])

  const fail = useCallback(
    (reason: 'slow' | 'lost') => {
      if (failed.current) return
      failed.current = true
      onFail(reason)
    },
    [onFail],
  )
  const onSlow = useCallback(() => fail('slow'), [fail])

  return (
    <Canvas
      aria-hidden="true"
      style={{ pointerEvents: 'none', position: 'absolute', inset: 0 }}
      dpr={tier === 'high' ? [1, 2] : [1, 1.25]}
      gl={{ antialias: tier === 'high', powerPreference: 'high-performance', alpha: true }}
      camera={{ position: [0, 0, 7], fov: 45, near: 0.1, far: 60 }}
      frameloop={frameloop}
      onCreated={({ gl }) => {
        gl.setClearColor(0x000000, 0)
        gl.domElement.addEventListener(
          'webglcontextlost',
          () => {
            // Do not preventDefault: we are not restoring, we unmount and show the still (RF 5).
            fail('lost')
          },
          { once: true },
        )
      }}
    >
      <SceneDirector count={tier === 'high' ? 1200 : 600} colors={colors} onFirstFrame={onReady} onSlow={onSlow} />
    </Canvas>
  )
}
