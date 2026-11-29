import { describe, expect, it } from 'vitest'
import { getTier, type TierEnv } from '@/lib/three/tier'

const strong: TierEnv = { webgl: true, deviceMemory: 8, cores: 8, saveData: false, reducedMotion: false, coarsePointer: false }

describe('getTier', () => {
  it('is high on a strong desktop', () => {
    expect(getTier(strong)).toBe('high')
  })

  it('is high when optional capability hints are missing', () => {
    expect(getTier({ webgl: true, reducedMotion: false, coarsePointer: false })).toBe('high')
  })

  it('is low without WebGL', () => {
    expect(getTier({ ...strong, webgl: false })).toBe('low')
  })

  it('is low under reduced motion', () => {
    expect(getTier({ ...strong, reducedMotion: true })).toBe('low')
  })

  it('is low with saveData', () => {
    expect(getTier({ ...strong, saveData: true })).toBe('low')
  })

  it('is low when deviceMemory <= 2', () => {
    expect(getTier({ ...strong, deviceMemory: 2 })).toBe('low')
    expect(getTier({ ...strong, deviceMemory: 1 })).toBe('low')
    expect(getTier({ ...strong, deviceMemory: 4 })).toBe('high')
  })

  it('is mid on a coarse pointer', () => {
    expect(getTier({ ...strong, coarsePointer: true })).toBe('mid')
  })

  it('is mid when cores <= 4', () => {
    expect(getTier({ ...strong, cores: 4 })).toBe('mid')
    expect(getTier({ ...strong, cores: 2 })).toBe('mid')
  })

  it('low conditions win over mid conditions', () => {
    expect(getTier({ ...strong, coarsePointer: true, saveData: true })).toBe('low')
  })
})
