/**
 * Loads the Computer Science Handbook content (data/*.js) into the handbook_subjects table.
 *
 *   npx tsx scripts/handbook/import.ts <path-to-ComputerScienceHandbook> --sql out.sql   # write an upsert SQL file
 *   npx tsx scripts/handbook/import.ts <path> --json public/handbook-data/subjects.json   # free mode: static file
 *   SUPABASE_URL=... SUPABASE_SERVICE_ROLE_KEY=... npx tsx scripts/handbook/import.ts <path>   # upsert directly
 *
 * The content is paid, so it is never committed to this repo or shipped in the site bundle:
 * it lives only in the database, behind the has_handbook_access() RLS policy.
 */
import { readFileSync, readdirSync, writeFileSync } from 'node:fs'
import path from 'node:path'
import vm from 'node:vm'

type Raw = { id: string; name: string; icon?: string; color?: string; category?: string; description?: string } & Record<string, unknown>

export function loadSubjects(dir: string): Raw[] {
  const ctx: Record<string, unknown> = {}
  ctx.window = ctx
  vm.createContext(ctx)
  vm.runInContext(readFileSync(path.join(dir, 'js/registry.js'), 'utf8'), ctx)
  // Keep the original order from index.html when present.
  const html = readFileSync(path.join(dir, 'index.html'), 'utf8')
  const ordered = [...html.matchAll(/src="data\/([\w-]+)\.js"/g)].map((m) => m[1])
  const files = readdirSync(path.join(dir, 'data')).filter((f) => f.endsWith('.js')).map((f) => f.slice(0, -3))
  const ids = [...ordered.filter((f) => files.includes(f)), ...files.filter((f) => !ordered.includes(f))]
  for (const id of ids) vm.runInContext(readFileSync(path.join(dir, 'data', `${id}.js`), 'utf8'), ctx, { filename: `${id}.js` })
  return (ctx.CSH as { subjects: Raw[] }).subjects
}

export function toRows(subjects: Raw[]) {
  return subjects.map((s, i) => {
    const { id, name, icon, color, category, description, ...data } = s
    return { id, name, icon: icon ?? null, color: color ?? null, category: category ?? null, description: description ?? null, sort: i, data }
  })
}

const q = (v: unknown) => (v == null ? 'null' : `'${String(v).replace(/'/g, "''")}'`)

export function toSql(rows: ReturnType<typeof toRows>) {
  return rows
    .map((r) => `insert into public.handbook_subjects (id, name, icon, color, category, description, sort, data, updated_at) values (${q(r.id)}, ${q(r.name)}, ${q(r.icon)}, ${q(r.color)}, ${q(r.category)}, ${q(r.description)}, ${r.sort}, ${q(JSON.stringify(r.data))}::jsonb, now())
on conflict (id) do update set name = excluded.name, icon = excluded.icon, color = excluded.color, category = excluded.category, description = excluded.description, sort = excluded.sort, data = excluded.data, updated_at = now();`)
    .join('\n')
}

async function main() {
  const [dir, ...rest] = process.argv.slice(2)
  if (!dir) throw new Error('Usage: import.ts <handbook-folder> [--sql out.sql]')
  const rows = toRows(loadSubjects(dir))
  const jsonAt = rest.indexOf('--json')
  if (jsonAt >= 0) {
    writeFileSync(rest[jsonAt + 1], JSON.stringify(rows))
    console.log(`Wrote ${rows.length} subjects to ${rest[jsonAt + 1]}`)
    return
  }
  const sqlAt = rest.indexOf('--sql')
  if (sqlAt >= 0) {
    writeFileSync(rest[sqlAt + 1], toSql(rows))
    console.log(`Wrote ${rows.length} subjects to ${rest[sqlAt + 1]}`)
    return
  }
  const url = process.env.SUPABASE_URL, key = process.env.SUPABASE_SERVICE_ROLE_KEY
  if (!url || !key) throw new Error('Set SUPABASE_URL and SUPABASE_SERVICE_ROLE_KEY, or pass --sql out.sql')
  const { createClient } = await import('@supabase/supabase-js')
  const { error } = await createClient(url, key).from('handbook_subjects').upsert(rows)
  if (error) throw error
  console.log(`Upserted ${rows.length} subjects`)
}

if (process.argv[1]?.endsWith('import.ts')) main().catch((e) => { console.error(e); process.exit(1) })
