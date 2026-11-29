'use client'
import { useSyncExternalStore } from 'react'

function subscribeMq(query: string) {
  return (cb: () => void) => {
    const mq = window.matchMedia(query)
    mq.addEventListener('change', cb)
    return () => mq.removeEventListener('change', cb)
  }
}

export function useMediaQuery(query: string, serverValue = false): boolean {
  return useSyncExternalStore(
    subscribeMq(query),
    () => window.matchMedia(query).matches,
    () => serverValue,
  )
}

/** true when the user prefers reduced motion. Server render assumes reduced (no motion until hydrated). */
export function useReducedMotion(): boolean {
  return useMediaQuery('(prefers-reduced-motion: reduce)', true)
}

/** true on devices with a precise pointer (mouse/trackpad): enables cursor, tilt, magnetic effects. */
export function useFinePointer(): boolean {
  return useMediaQuery('(hover: hover) and (pointer: fine)', false)
}
