'use client'
/**
 * Persistent 3D world layer, rendered once by the root layout (behind <main>, which is z-10).
 *
 * 1. Always paints the generative still immediately (never a blank hero; the still, not WebGL, is LCP).
 * 2. After the first user interaction + idle (requestIdleCallback, 1.5 s timeout) computes the capability tier.
 * 3. Only for tier high/mid (and no reduced motion) lazy-loads WorldCanvas (the only three.js entry) and fades it in.
 * 4. Slow FPS probe or WebGL context loss → unmount the canvas for the rest of the session, keep the still.
 */
import { useCallback, useEffect, useState, useSyncExternalStore } from 'react'
import dynamic from 'next/dynamic'
import { usePathname } from 'next/navigation'
import { cn } from '@/lib/utils'
import { useReducedMotion } from '@/lib/motion/useReducedMotion'
import { detectTierEnv, getTier, type Tier } from '@/lib/three/tier'
import { sceneStore } from '@/lib/three/scene-store'
import { defaultSceneForPath } from './routeScene'
import { StillHero } from './StillHero'
import { requestTilt, startTilt, tiltNeedsPermission, trackPointer } from './input'

const WorldCanvas = dynamic(() => import('./WorldCanvas'), { ssr: false, loading: () => null })

/** Survives client navigations: once the world has failed, it stays off for this page session. */
let worldDisabled = false

const getScene = () => sceneStore.get().scene

type Ric = (cb: () => void, opts?: { timeout: number }) => number

export function WorldMount() {
  const reduced = useReducedMotion()
  const pathname = usePathname()
  // scene id only (not progress), so scroll-driven progress updates do not re-render the canvas tree
  const scene = useSyncExternalStore(sceneStore.subscribe, getScene, getScene)
  const [tier, setTier] = useState<Tier | null>(null)
  const [failed, setFailed] = useState(worldDisabled)
  const [ready, setReady] = useState(false)
  const [tiltPrompt, setTiltPrompt] = useState(false)

  // Route → default scene. Runs before the page's own useScene() effects in the same commit, so sections win.
  useEffect(() => {
    sceneStore.set({ scene: defaultSceneForPath(pathname), progress: 0 })
  }, [pathname])

  // Tier detection after first paint, the visitor's first interaction (scroll, touch, pointer, key) and idle.
  // Waiting for interaction keeps three.js entirely off the critical path on phones; the still image covers the wait.
  useEffect(() => {
    if (reduced || failed) return
    let cancelled = false
    let idleId = 0
    const w = window as Window & { requestIdleCallback?: Ric; cancelIdleCallback?: (id: number) => void }
    const run = () => {
      if (!cancelled) setTier(getTier(detectTierEnv()))
    }
    const events = ['pointermove', 'pointerdown', 'touchstart', 'wheel', 'scroll', 'keydown'] as const
    const onFirst = () => {
      events.forEach((e) => window.removeEventListener(e, onFirst))
      if (typeof w.requestIdleCallback === 'function') idleId = w.requestIdleCallback(run, { timeout: 1500 })
      else idleId = window.setTimeout(run, 300)
    }
    events.forEach((e) => window.addEventListener(e, onFirst, { passive: true, once: true }))
    return () => {
      cancelled = true
      events.forEach((e) => window.removeEventListener(e, onFirst))
      if (typeof w.cancelIdleCallback === 'function') w.cancelIdleCallback(idleId)
      else window.clearTimeout(idleId)
    }
  }, [reduced, failed])

  const mountCanvas = !reduced && !failed && (tier === 'high' || tier === 'mid')
  const visible = mountCanvas && ready

  // Input: cursor on fine pointers; gyroscope on touch devices (iOS needs an explicit tap, see button below).
  useEffect(() => {
    if (!visible) return
    const stopPointer = trackPointer()
    let stopTilt: (() => void) | undefined
    let promptTimer = 0
    if (window.matchMedia('(pointer: coarse)').matches) {
      if (tiltNeedsPermission()) promptTimer = window.setTimeout(() => setTiltPrompt(true), 0)
      else stopTilt = startTilt()
    }
    return () => {
      stopPointer()
      stopTilt?.()
      window.clearTimeout(promptTimer)
    }
  }, [visible])

  const onReady = useCallback(() => setReady(true), [])
  const onFail = useCallback(() => {
    worldDisabled = true
    setFailed(true)
    setReady(false)
  }, [])

  const showTiltButton = visible && tiltPrompt && scene === 'vertex'

  return (
    <>
      <div aria-hidden="true" className={cn('pointer-events-none fixed inset-0 z-0 overflow-hidden transition-opacity duration-500', pathname.startsWith('/handbook') && 'opacity-15')}>
        <StillHero hidden={visible} />
        {mountCanvas && (
          <div
            className={cn(
              'absolute inset-0 transition-opacity duration-[1400ms] ease-out',
              visible ? 'opacity-70 md:opacity-100' : 'opacity-0',
            )}
          >
            <WorldCanvas tier={tier} onReady={onReady} onFail={onFail} />
          </div>
        )}
      </div>
      {showTiltButton && (
        <button
          type="button"
          onClick={async () => {
            await requestTilt()
            setTiltPrompt(false)
          }}
          className="glass fixed right-4 top-[calc(var(--header-height)+0.75rem)] z-30 inline-flex min-h-11 items-center rounded-full border border-border px-4 text-sm text-foreground"
        >
          Enable tilt
        </button>
      )}
    </>
  )
}
