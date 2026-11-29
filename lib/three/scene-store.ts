'use client'
/**
 * Tiny external store that lets page sections request a 3D scene state without importing three.js.
 * The WorldCanvas (lazy-loaded) subscribes to it.
 */
import { useEffect, useSyncExternalStore } from 'react'

export type SceneId = 'vertex' | 'stack' | 'roadmap' | 'python' | 'java' | 'calm'

type State = { scene: SceneId; progress: number }
let state: State = { scene: 'calm', progress: 0 }
const listeners = new Set<() => void>()

export const sceneStore = {
  get: () => state,
  set(next: Partial<State>) {
    if ((next.scene ?? state.scene) === state.scene && (next.progress ?? state.progress) === state.progress) return
    state = { ...state, ...next }
    listeners.forEach((l) => l())
  },
  subscribe(l: () => void) {
    listeners.add(l)
    return () => listeners.delete(l)
  },
}

export function useSceneState(): State {
  return useSyncExternalStore(sceneStore.subscribe, sceneStore.get, sceneStore.get)
}

/** Declare the scene this page/section wants while mounted. */
export function useScene(scene: SceneId) {
  useEffect(() => {
    sceneStore.set({ scene, progress: 0 })
  }, [scene])
}
