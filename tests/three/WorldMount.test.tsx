import { describe, expect, it, vi, beforeEach } from 'vitest'
import { render, act } from '@testing-library/react'
import { sceneStore } from '@/lib/three/scene-store'

vi.mock('next/navigation', () => ({ usePathname: () => '/courses/java-full-stack' }))
const canvasSpy = vi.fn()
vi.mock('next/dynamic', () => ({
  default: () =>
    function FakeCanvas(props: unknown) {
      canvasSpy(props)
      return <div data-testid="world-canvas" />
    },
}))

function mockMatchMedia(matches: (q: string) => boolean) {
  window.matchMedia = ((query: string) => ({
    matches: matches(query),
    media: query,
    onchange: null,
    addEventListener: () => {},
    removeEventListener: () => {},
    addListener: () => {},
    removeListener: () => {},
    dispatchEvent: () => false,
  })) as unknown as typeof window.matchMedia
}

describe('WorldMount', () => {
  beforeEach(() => {
    canvasSpy.mockReset()
    vi.useFakeTimers()
  })

  it('always renders a decorative still layer and sets the route scene', async () => {
    mockMatchMedia(() => false)
    const { WorldMount } = await import('@/components/three/WorldMount')
    const { container } = render(<WorldMount />)
    const layer = container.firstElementChild as HTMLElement
    expect(layer).toHaveAttribute('aria-hidden', 'true')
    expect(layer.className).toContain('pointer-events-none')
    expect(layer.className).toContain('fixed')
    expect(layer.querySelector('[class*="--still-dark"]')).not.toBeNull()
    expect(sceneStore.get().scene).toBe('java')
    expect(container.querySelector('button, a, [tabindex]')).toBeNull()
  })

  it('never mounts the canvas under reduced motion', async () => {
    mockMatchMedia((q) => q.includes('reduce'))
    const { WorldMount } = await import('@/components/three/WorldMount')
    const { queryByTestId } = render(<WorldMount />)
    await act(async () => {
      vi.advanceTimersByTime(5000)
    })
    expect(queryByTestId('world-canvas')).toBeNull()
  })

  it('never mounts the canvas without WebGL (low tier)', async () => {
    mockMatchMedia(() => false)
    // jsdom has no WebGL: getContext returns null
    HTMLCanvasElement.prototype.getContext = (() => null) as unknown as HTMLCanvasElement['getContext']
    const { WorldMount } = await import('@/components/three/WorldMount')
    const { queryByTestId } = render(<WorldMount />)
    await act(async () => {
      vi.advanceTimersByTime(5000)
    })
    expect(queryByTestId('world-canvas')).toBeNull()
  })

  it('waits for the first interaction, then mounts the canvas after idle on a capable device', async () => {
    mockMatchMedia(() => false)
    HTMLCanvasElement.prototype.getContext = (() => ({ getExtension: () => null })) as unknown as HTMLCanvasElement['getContext']
    Object.defineProperty(navigator, 'hardwareConcurrency', { value: 8, configurable: true })
    const { WorldMount } = await import('@/components/three/WorldMount')
    const { queryByTestId } = render(<WorldMount />)
    expect(queryByTestId('world-canvas')).toBeNull()
    await act(async () => {
      vi.advanceTimersByTime(10000)
    })
    expect(queryByTestId('world-canvas')).toBeNull()
    await act(async () => {
      window.dispatchEvent(new Event('scroll'))
      vi.advanceTimersByTime(5000)
    })
    expect(queryByTestId('world-canvas')).not.toBeNull()
    expect(canvasSpy.mock.lastCall?.[0]).toMatchObject({ tier: 'high' })
  })
})
