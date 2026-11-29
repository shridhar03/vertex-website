'use client'
import { useScene, type SceneId } from '@/lib/three/scene-store'

/** Lets server-rendered pages request a 3D scene state. Renders nothing. */
export function UseScene({ scene }: { scene: SceneId }) {
  useScene(scene)
  return null
}
