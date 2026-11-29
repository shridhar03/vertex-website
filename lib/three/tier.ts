/**
 * Capability tier for the persistent 3D world (spec section 4 guard rails).
 * Pure: no three.js import, safe in first-load JS.
 */
export type Tier = 'high' | 'mid' | 'low'

export type TierEnv = {
  webgl: boolean
  deviceMemory?: number
  cores?: number
  saveData?: boolean
  reducedMotion: boolean
  coarsePointer: boolean
}

export function getTier(env: TierEnv): Tier {
  if (!env.webgl || env.reducedMotion || env.saveData) return 'low'
  if (env.deviceMemory !== undefined && env.deviceMemory <= 2) return 'low'
  if (env.coarsePointer) return 'mid'
  if (env.cores !== undefined && env.cores <= 4) return 'mid'
  return 'high'
}

type NavigatorHints = Navigator & {
  deviceMemory?: number
  connection?: { saveData?: boolean }
}

/** Browser-only: read the environment. Creates (and immediately releases) a throwaway WebGL context. */
export function detectTierEnv(): TierEnv {
  const nav = navigator as NavigatorHints
  let webgl = false
  try {
    const canvas = document.createElement('canvas')
    const gl = (canvas.getContext('webgl2') ?? canvas.getContext('webgl')) as WebGLRenderingContext | null
    webgl = !!gl
    gl?.getExtension('WEBGL_lose_context')?.loseContext()
  } catch {
    webgl = false
  }
  return {
    webgl,
    deviceMemory: typeof nav.deviceMemory === 'number' ? nav.deviceMemory : undefined,
    cores: typeof nav.hardwareConcurrency === 'number' ? nav.hardwareConcurrency : undefined,
    saveData: nav.connection?.saveData === true,
    reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    coarsePointer: window.matchMedia('(pointer: coarse)').matches,
  }
}
