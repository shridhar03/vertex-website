import type { SceneId } from '@/lib/three/scene-store'

/** Route → default 3D scene. Sections can still request another scene with useScene(). */
export function defaultSceneForPath(pathname: string | null | undefined): SceneId {
  const p = (pathname ?? '/').replace(/\/+$/, '') || '/'
  if (p === '/') return 'vertex'
  if (p === '/courses/python-full-stack') return 'python'
  if (p === '/courses/java-full-stack') return 'java'
  return 'calm'
}
