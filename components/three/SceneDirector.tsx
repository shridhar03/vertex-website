'use client'
/**
 * Lives inside the R3F <Canvas>. Owns one shared node set (Points with a glow sprite shader) plus
 * nearest-neighbour line segments, and lerps every node toward the active scene's layout.
 */
import { useEffect, useRef, useState } from 'react'
import { useFrame, useThree } from '@react-three/fiber'
import {
  AdditiveBlending,
  BufferAttribute,
  BufferGeometry,
  Color,
  DynamicDrawUsage,
  LineBasicMaterial,
  NormalBlending,
  ShaderMaterial,
  type Group,
} from 'three'
import { sceneStore, useSceneState, type SceneId } from '@/lib/three/scene-store'
import { mulberry32 } from '@/lib/art/network'
import { buildLayout, nearestEdges, sceneParams, type Layout } from './scenes'
import { worldInput } from './input'

export type WorldColors = { signal: string; primary: string; python: string; java: string; dark: boolean }

const VERT = /* glsl */ `
attribute float aSize;
attribute float aSeed;
attribute vec3 aMix;
uniform float uTime;
uniform float uScale;
uniform float uIntensity;
uniform float uAccentOn;
uniform vec3 uSignal;
uniform vec3 uPrimary;
uniform vec3 uAccent;
varying vec3 vColor;
varying float vAlpha;
void main() {
  vec3 p = position;
  float flow = aMix.z;
  float f = fract(uTime * 0.12 + aSeed);
  p.y += flow * f * 1.4;
  p.x += flow * sin(uTime * 0.8 + aSeed * 6.2831) * 0.08;
  p += sin(uTime * 0.6 + aSeed * 6.2831) * 0.015;
  vec4 mv = modelViewMatrix * vec4(p, 1.0);
  gl_Position = projectionMatrix * mv;
  gl_PointSize = aSize * (1.0 + aMix.x * 1.4) * uScale / -mv.z;
  vec3 c = mix(uSignal, uAccent, aMix.y * uAccentOn);
  vColor = mix(c, uPrimary, aMix.x);
  float twinkle = 0.78 + 0.22 * sin(uTime * 1.3 + aSeed * 40.0);
  float fade = mix(1.0, (1.0 - f) * smoothstep(0.0, 0.15, f), flow);
  vAlpha = uIntensity * twinkle * (0.6 + 0.4 * aMix.x) * fade;
}`

const FRAG = /* glsl */ `
uniform float uHalo;
varying vec3 vColor;
varying float vAlpha;
void main() {
  float d = length(gl_PointCoord - 0.5);
  float core = smoothstep(0.16, 0.04, d);
  float halo = pow(max(0.0, 1.0 - d * 2.0), 2.6) * uHalo;
  float a = (core + halo) * vAlpha;
  if (a < 0.004) discard;
  gl_FragColor = vec4(vColor, a);
}`

type Props = {
  count: number
  colors: WorldColors
  /** called once after the first rendered frame */
  onFirstFrame: () => void
  /** FPS probe: first 60 measured frames averaged under 30 fps */
  onSlow: () => void
}

const PROBE_SKIP = 10
const PROBE_FRAMES = 60

type FrameInfo = { dt: number; rawDelta: number; now: number; width: number; height: number; dpr: number; probing: boolean }

/**
 * Imperative node world: GPU buffers, materials and morph state. Kept outside React state semantics on purpose:
 * it is mutated every frame (three.js style), and React only holds the instance.
 */
class NodeWorld {
  readonly count: number
  readonly pointsGeo = new BufferGeometry()
  readonly lineGeo = new BufferGeometry()
  readonly pointsMat: ShaderMaterial
  readonly lineMat = new LineBasicMaterial({ transparent: true, depthWrite: false, opacity: 0 })
  private readonly positions: Float32Array
  private readonly mix: Float32Array
  private readonly speed: Float32Array
  private readonly posAttr: BufferAttribute
  private readonly mixAttr: BufferAttribute
  private readonly lineAttr: BufferAttribute
  private readonly maxEdges: number
  private readonly layouts = new Map<SceneId, { layout: Layout; edges: Uint16Array }>()
  private readonly accent = new Color()
  private colors: WorldColors | null = null
  private sceneId: SceneId | null = null
  private since = 0
  private edgesFor: SceneId | null = null
  private edgeAlpha = 0
  private accentOn = 0
  private scale = 1
  private pitch = 0
  private depth = 0
  private offset = 0
  private intensity = 1
  private probeFrames = 0
  private probeTotal = 0
  private probeDone = false
  private rendered = false

  constructor(count: number, initial: SceneId) {
    this.count = count
    const start = this.layout(initial).layout
    const rand = mulberry32(99)
    this.positions = Float32Array.from(start.positions)
    // start slightly exploded so the first appearance is a gentle gather
    for (let i = 0; i < this.positions.length; i++) this.positions[i] *= 1.6
    this.mix = Float32Array.from(start.mix)
    const size = new Float32Array(count)
    const seed = new Float32Array(count)
    this.speed = new Float32Array(count)
    for (let i = 0; i < count; i++) {
      size[i] = 60 + rand() * 80
      seed[i] = rand()
      this.speed[i] = 0.6 + rand() * 0.8
    }
    this.posAttr = new BufferAttribute(this.positions, 3).setUsage(DynamicDrawUsage)
    this.mixAttr = new BufferAttribute(this.mix, 3).setUsage(DynamicDrawUsage)
    this.pointsGeo.setAttribute('position', this.posAttr)
    this.pointsGeo.setAttribute('aMix', this.mixAttr)
    this.pointsGeo.setAttribute('aSize', new BufferAttribute(size, 1))
    this.pointsGeo.setAttribute('aSeed', new BufferAttribute(seed, 1))

    this.maxEdges = count * 3
    this.lineAttr = new BufferAttribute(new Float32Array(this.maxEdges * 6), 3).setUsage(DynamicDrawUsage)
    this.lineGeo.setAttribute('position', this.lineAttr)
    this.lineGeo.setDrawRange(0, 0)

    this.pointsMat = new ShaderMaterial({
      vertexShader: VERT,
      fragmentShader: FRAG,
      transparent: true,
      depthWrite: false,
      uniforms: {
        uTime: { value: 0 },
        uScale: { value: 1 },
        uIntensity: { value: 1 },
        uAccentOn: { value: 0 },
        uHalo: { value: 0.55 },
        uSignal: { value: new Color() },
        uPrimary: { value: new Color() },
        uAccent: { value: new Color() },
      },
    })
  }

  private layout(id: SceneId) {
    let entry = this.layouts.get(id)
    if (!entry) {
      const layout = buildLayout(id, this.count)
      const p = sceneParams(id)
      entry = { layout, edges: nearestEdges(layout.positions, layout.structural, p.edgeK, p.edgeDist) }
      this.layouts.set(id, entry)
    }
    return entry
  }

  /** Theme colours: dark uses additive glow, light uses normal blending (additive vanishes on light backgrounds). */
  setColors(colors: WorldColors) {
    this.colors = colors
    const u = this.pointsMat.uniforms
    setColor(u.uSignal.value, colors.signal, '#990011')
    setColor(u.uPrimary.value, colors.primary, '#990011')
    setColor(this.lineMat.color, colors.signal, '#990011')
    const blending = colors.dark ? AdditiveBlending : NormalBlending
    this.pointsMat.blending = blending
    this.lineMat.blending = blending
    u.uHalo.value = colors.dark ? 0.55 : 0.28
    this.pointsMat.needsUpdate = true
    this.lineMat.needsUpdate = true
  }

  /** Advance one frame. Returns 'slow' once if the FPS probe fails, 'first' after the first frame. */
  step(f: FrameInfo, sceneId: SceneId, progress: number, outer: Group, inner: Group): 'slow' | 'first' | null {
    const { dt, now } = f
    let signal: 'slow' | 'first' | null = null
    if (this.sceneId !== sceneId) {
      this.sceneId = sceneId
      this.since = now
    }
    const params = sceneParams(sceneId)
    const target = this.layout(sceneId).layout

    // FPS probe: only meaningful while the loop runs continuously and the tab is visible
    if (!this.probeDone && f.probing) {
      this.probeFrames++
      if (this.probeFrames > PROBE_SKIP) {
        this.probeTotal += f.rawDelta
        if (this.probeFrames - PROBE_SKIP >= PROBE_FRAMES) {
          this.probeDone = true
          if (PROBE_FRAMES / this.probeTotal < 30) signal = 'slow'
        }
      }
    }

    // Lerp nodes toward the target layout (per-node speed variation keeps it organic)
    const { positions, mix, speed } = this
    const tp = target.positions
    const tm = target.mix
    let moving = false
    for (let i = 0; i < this.count; i++) {
      const k = 1 - Math.exp(-dt * 1.9 * speed[i])
      const o = i * 3
      for (let c = 0; c < 3; c++) {
        const d = tp[o + c] - positions[o + c]
        if (d > 0.002 || d < -0.002) moving = true
        positions[o + c] += d * k
        mix[o + c] += (tm[o + c] - mix[o + c]) * k
      }
    }
    this.posAttr.needsUpdate = true
    this.mixAttr.needsUpdate = true

    // Edges: fade out on scene change, swap pairs once nodes are mostly in place, fade back in
    const settled = now - this.since > 1.1 || !moving
    if (this.edgesFor !== sceneId && (this.edgeAlpha < 0.02 || this.edgesFor === null) && settled) this.edgesFor = sceneId
    const edgeTarget = this.edgesFor === sceneId ? 1 : 0
    this.edgeAlpha += (edgeTarget - this.edgeAlpha) * (1 - Math.exp(-dt * (edgeTarget ? 1.6 : 5)))
    const pairs = this.layout(this.edgesFor ?? sceneId).edges
    const nEdges = Math.min(pairs.length / 2, this.maxEdges)
    const lp = this.lineAttr.array as Float32Array
    for (let e = 0; e < nEdges; e++) {
      const a = pairs[e * 2] * 3
      const b = pairs[e * 2 + 1] * 3
      const o = e * 6
      lp[o] = positions[a]
      lp[o + 1] = positions[a + 1]
      lp[o + 2] = positions[a + 2]
      lp[o + 3] = positions[b]
      lp[o + 4] = positions[b + 1]
      lp[o + 5] = positions[b + 2]
    }
    this.lineAttr.needsUpdate = true
    this.lineGeo.setDrawRange(0, nEdges * 2)

    // Scene-level params
    const kk = 1 - Math.exp(-dt * 1.5)
    const wide = f.width / Math.max(1, f.height) > 1.1
    const roadmapShift = sceneId === 'roadmap' ? (0.5 - progress) * 2.4 : 0
    this.scale += (params.scale - this.scale) * kk
    this.pitch += (params.pitch - this.pitch) * kk
    this.depth += (params.depth - this.depth) * kk
    this.offset += ((wide ? params.offsetWide : 0) + roadmapShift - this.offset) * kk
    this.intensity += (params.intensity - this.intensity) * kk
    this.accentOn += ((params.accent === 'none' ? 0 : 1) - this.accentOn) * kk
    const dark = this.colors?.dark ?? true
    if (params.accent !== 'none') {
      setColor(this.accent, (params.accent === 'python' ? this.colors?.python : this.colors?.java) ?? '', '#ffd43b')
    }

    const u = this.pointsMat.uniforms
    u.uTime.value = now
    u.uScale.value = f.dpr * Math.min(1.2, Math.max(0.7, f.height / 900))
    u.uIntensity.value = this.intensity * (dark ? 1 : 0.9)
    u.uAccentOn.value = this.accentOn
    u.uAccent.value.copy(this.accent)
    this.lineMat.opacity = this.edgeAlpha * this.intensity * (dark ? 0.22 : 0.3)

    outer.position.x = this.offset
    outer.position.z = this.depth
    outer.scale.setScalar(this.scale)
    // cursor / tilt reaction
    outer.rotation.x += (this.pitch + worldInput.y * 0.22 - outer.rotation.x) * kk
    outer.rotation.y += (worldInput.x * 0.32 - outer.rotation.y) * kk
    if (sceneId === 'roadmap') inner.rotation.y += (0 - inner.rotation.y) * kk
    else inner.rotation.y += dt * params.spin

    if (!this.rendered) {
      this.rendered = true
      signal ??= 'first'
    }
    return signal
  }

  dispose() {
    this.pointsGeo.dispose()
    this.lineGeo.dispose()
    this.pointsMat.dispose()
    this.lineMat.dispose()
  }
}

function setColor(c: Color, value: string, fallback: string) {
  try {
    c.set(value || fallback)
  } catch {
    c.set(fallback)
  }
}

export function SceneDirector({ count, colors, onFirstFrame, onSlow }: Props) {
  const { scene: sceneId, progress } = useSceneState()
  const invalidate = useThree((s) => s.invalidate)
  const getState = useThree((s) => s.get)
  const outer = useRef<Group>(null)
  const inner = useRef<Group>(null)
  // sceneId only seeds the very first layout; later scene changes morph instead of rebuilding
  const [world] = useState(() => new NodeWorld(count, sceneStore.get().scene))

  useEffect(() => () => world.dispose(), [world])

  useEffect(() => {
    world.setColors(colors)
    invalidate()
  }, [world, colors, invalidate])

  useEffect(() => {
    invalidate()
  }, [sceneId, progress, invalidate])

  useFrame((state, rawDelta) => {
    if (!outer.current || !inner.current) return
    const signal = world.step(
      {
        dt: Math.min(rawDelta, 0.1),
        rawDelta,
        now: state.clock.elapsedTime,
        width: state.size.width,
        height: state.size.height,
        dpr: state.viewport.dpr,
        probing: getState().frameloop === 'always' && !document.hidden,
      },
      sceneId,
      progress,
      outer.current,
      inner.current,
    )
    if (signal === 'slow') onSlow()
    else if (signal === 'first') onFirstFrame()
  })

  return (
    <group ref={outer}>
      <group ref={inner}>
        <points geometry={world.pointsGeo} material={world.pointsMat} frustumCulled={false} />
        <lineSegments geometry={world.lineGeo} material={world.lineMat} frustumCulled={false} />
      </group>
    </group>
  )
}
