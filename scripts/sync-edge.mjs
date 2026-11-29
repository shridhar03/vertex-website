// Copies lib/enquiry/schema.ts into the Supabase Edge Function (Deno) with the zod import rewritten.
import { readFileSync, writeFileSync, mkdirSync } from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..')
const src = path.join(root, 'lib/enquiry/schema.ts')
const dest = path.join(root, 'supabase/functions/_shared/schema.ts')

export function transformSchema(source) {
  return source.replace(/from 'zod'/g, "from 'npm:zod@4.6.7'")
}

if (process.argv[1] && path.resolve(process.argv[1]) === fileURLToPath(import.meta.url)) {
  mkdirSync(path.dirname(dest), { recursive: true })
  writeFileSync(dest, transformSchema(readFileSync(src, 'utf8')))
  console.log('synced', path.relative(root, dest))
}
