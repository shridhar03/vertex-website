'use client'
import { useEffect, useRef } from 'react'
import { sceneStore, useScene, type SceneId } from '@/lib/three/scene-store'

/**
 * Invisible helper: requests a 3D scene while its parent element is in view.
 * `initial` also declares the scene on mount (used by the hero for 'vertex').
 */
export function SceneTrigger({ scene, initial = false }: { scene: SceneId; initial?: boolean }) {
  const ref = useRef<HTMLSpanElement>(null)
  useEffect(() => {
    const parent = ref.current?.parentElement
    if (!parent || typeof IntersectionObserver === 'undefined') return
    const io = new IntersectionObserver(([e]) => {
      if (e.isIntersecting) sceneStore.set({ scene, progress: 0 })
    }, { threshold: 0.25 })
    io.observe(parent)
    return () => io.disconnect()
  }, [scene])
  return (
    <>
      {initial ? <InitialScene scene={scene} /> : null}
      <span ref={ref} aria-hidden className="hidden" />
    </>
  )
}

function InitialScene({ scene }: { scene: SceneId }) {
  useScene(scene)
  return null
}
