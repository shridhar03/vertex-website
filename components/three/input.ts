/**
 * Shared, mutable input state for the 3D world (no three.js; safe in first-load JS).
 * Pointer is tracked on window because the canvas layer is pointer-events-none.
 * Values are normalised to [-1, 1].
 */
export const worldInput = {
  x: 0,
  y: 0,
  /** true once the gyroscope is feeding values (mobile) */
  tilt: false,
}

export function trackPointer(): () => void {
  const onMove = (e: PointerEvent) => {
    if (e.pointerType !== 'mouse' || worldInput.tilt) return
    worldInput.x = (e.clientX / window.innerWidth) * 2 - 1
    worldInput.y = (e.clientY / window.innerHeight) * 2 - 1
  }
  window.addEventListener('pointermove', onMove, { passive: true })
  return () => window.removeEventListener('pointermove', onMove)
}

type OrientationCtor = typeof DeviceOrientationEvent & { requestPermission?: () => Promise<'granted' | 'denied'> }

/** iOS 13+ gates DeviceOrientationEvent behind a permission prompt that must come from a user tap. */
export function tiltNeedsPermission(): boolean {
  if (typeof window === 'undefined' || typeof DeviceOrientationEvent === 'undefined') return false
  return typeof (DeviceOrientationEvent as OrientationCtor).requestPermission === 'function'
}

/** Must be called from a user gesture on iOS. Resolves true when tilt is live. */
export async function requestTilt(): Promise<boolean> {
  const ctor = DeviceOrientationEvent as OrientationCtor
  try {
    if (ctor.requestPermission && (await ctor.requestPermission()) !== 'granted') return false
  } catch {
    return false
  }
  startTilt()
  return true
}

let stopTilt: (() => void) | null = null

/** Start listening to device orientation (no prompt; on iOS call requestTilt instead). */
export function startTilt(): () => void {
  if (stopTilt) return stopTilt
  const onOrient = (e: DeviceOrientationEvent) => {
    if (e.beta == null || e.gamma == null) return
    worldInput.tilt = true
    // gamma: left/right [-90, 90]; beta: front/back, ~45deg when held upright-ish
    worldInput.x = Math.max(-1, Math.min(1, e.gamma / 35))
    worldInput.y = Math.max(-1, Math.min(1, (e.beta - 45) / 35))
  }
  window.addEventListener('deviceorientation', onOrient)
  stopTilt = () => {
    window.removeEventListener('deviceorientation', onOrient)
    worldInput.tilt = false
    stopTilt = null
  }
  return stopTilt
}
