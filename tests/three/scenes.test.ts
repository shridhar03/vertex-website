import { describe, expect, it } from 'vitest'
import { buildLayout, nearestEdges, sceneParams } from '@/components/three/scenes'
import { defaultSceneForPath } from '@/components/three/routeScene'
import type { SceneId } from '@/lib/three/scene-store'

const scenes: SceneId[] = ['vertex', 'stack', 'roadmap', 'python', 'java', 'calm']

describe('scene layouts', () => {
  for (const scene of scenes) {
    for (const count of [600, 1200]) {
      it(`${scene} fills ${count} finite nodes`, () => {
        const l = buildLayout(scene, count)
        expect(l.positions).toHaveLength(count * 3)
        expect(l.mix).toHaveLength(count * 3)
        expect(l.structural).toBeGreaterThan(0)
        expect(l.structural).toBeLessThanOrEqual(count)
        for (const v of l.positions) expect(Number.isFinite(v)).toBe(true)
        // inside a sane bounding volume for the camera
        for (const v of l.positions) expect(Math.abs(v)).toBeLessThan(12)
      })
    }
    it(`${scene} is deterministic`, () => {
      expect(buildLayout(scene, 600).positions).toEqual(buildLayout(scene, 600).positions)
    })
  }

  it('python tints toward its accent, java toward its accent', () => {
    expect(sceneParams('python').accent).toBe('python')
    expect(sceneParams('java').accent).toBe('java')
    expect(sceneParams('vertex').accent).toBe('none')
  })
})

describe('nearestEdges', () => {
  it('links close nodes, skips far ones, and deduplicates', () => {
    const p = new Float32Array([0, 0, 0, 0.1, 0, 0, 0.2, 0, 0, 5, 5, 5])
    const e = Array.from(nearestEdges(p, 4, 2, 0.15))
    const pairs = new Set<string>()
    for (let i = 0; i < e.length; i += 2) pairs.add(`${e[i]}-${e[i + 1]}`)
    expect(pairs).toEqual(new Set(['0-1', '1-2']))
    expect(pairs.size * 2).toBe(e.length)
  })

  it('produces a bounded edge count for the vertex scene at 1,200 nodes', () => {
    const l = buildLayout('vertex', 1200)
    const { edgeK, edgeDist } = sceneParams('vertex')
    const e = nearestEdges(l.positions, l.structural, edgeK, edgeDist)
    expect(e.length / 2).toBeGreaterThan(l.structural / 2)
    expect(e.length / 2).toBeLessThanOrEqual(l.structural * edgeK)
  })
})

describe('defaultSceneForPath', () => {
  it('maps routes to default scenes', () => {
    expect(defaultSceneForPath('/')).toBe('vertex')
    expect(defaultSceneForPath('/courses/python-full-stack')).toBe('python')
    expect(defaultSceneForPath('/courses/java-full-stack/')).toBe('java')
    expect(defaultSceneForPath('/about')).toBe('calm')
    expect(defaultSceneForPath('/contact')).toBe('calm')
    expect(defaultSceneForPath(null)).toBe('vertex')
  })
})
