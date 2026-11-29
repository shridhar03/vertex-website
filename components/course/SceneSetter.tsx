'use client'
import { useScene } from '@/lib/three/scene-store'

/** Sets the persistent 3D scene for this page. Renders nothing. */
export function SceneSetter({ id }: { id: 'python' | 'java' | 'calm' }) {
  useScene(id)
  return null
}
