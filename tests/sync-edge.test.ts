import { describe, it, expect } from 'vitest'
import { readFileSync } from 'node:fs'
import path from 'node:path'
import { transformSchema } from '../scripts/sync-edge.mjs'

const root = path.resolve(__dirname, '..')

describe('sync-edge', () => {
  it('rewrites the zod import', () => {
    expect(transformSchema("import { z } from 'zod'\n")).toBe("import { z } from 'npm:zod@4.6.7'\n")
  })

  it('supabase/functions/_shared/schema.ts is in sync with lib/enquiry/schema.ts (run `npm run sync:edge`)', () => {
    const src = readFileSync(path.join(root, 'lib/enquiry/schema.ts'), 'utf8')
    const copy = readFileSync(path.join(root, 'supabase/functions/_shared/schema.ts'), 'utf8')
    expect(copy).toBe(transformSchema(src))
    expect(copy).toContain("from 'npm:zod@4.6.7'")
    expect(copy).not.toMatch(/from 'zod'/)
  })
})
