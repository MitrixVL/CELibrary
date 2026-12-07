// Checks that the Supabase setup from supabase/migrations/001_init.sql works and is locked down.
// Uses only the public anon key from .env, exactly like a visitor's browser.
// Run: node scripts/check-db.mjs
import { createClient } from '@supabase/supabase-js';

try {
  process.loadEnvFile('.env');
} catch {
  console.error('No .env file found. Copy .env.example to .env and fill it in first.');
  process.exit(1);
}

const url = process.env.VITE_SUPABASE_URL;
const key = process.env.VITE_SUPABASE_ANON_KEY;
if (!url || !key) {
  console.error('VITE_SUPABASE_URL or VITE_SUPABASE_ANON_KEY is empty in .env.');
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false } });
let failed = 0;

function report(ok, label, detail = '') {
  if (!ok) failed += 1;
  console.log(`${ok ? 'PASS' : 'FAIL'}  ${label}${detail ? `  (${detail})` : ''}`);
}

// 1. Visitors can read published content.
for (const table of ['courses', 'resources']) {
  const { data, error } = await db.from(table).select('id').limit(5);
  report(!error, `visitor can read ${table}`, error ? error.message : `${data.length} rows visible`);
}

// 2. Visitors cannot change content.
{
  const { error } = await db
    .from('courses')
    .insert({ slug: 'check-db-test', title: 'Check DB test', stage: 1, semester: 1 });
  report(Boolean(error), 'visitor cannot add a course', error ? error.message : 'insert was ALLOWED');
}
{
  const { data, error } = await db
    .from('resources')
    .update({ title: 'hacked' })
    .not('id', 'is', null)
    .select('id');
  const blocked = Boolean(error) || (data ?? []).length === 0;
  report(blocked, 'visitor cannot edit resources', error ? error.message : `${(data ?? []).length} rows changed`);
}

// 3. Visitors cannot read private tables.
for (const table of ['suggestions', 'admins']) {
  const { data, error } = await db.from(table).select('*').limit(1);
  const blocked = Boolean(error) || (data ?? []).length === 0;
  report(blocked, `visitor cannot read ${table}`, error ? error.message : `${(data ?? []).length} rows visible`);
}

// 4. A visitor is not an admin.
{
  const { data, error } = await db.rpc('is_admin');
  report(!error && data === false, 'is_admin() is false for a visitor', error ? error.message : String(data));
}

console.log(failed ? `\n${failed} check(s) failed.` : '\nAll checks passed.');
process.exit(failed ? 1 : 0);
