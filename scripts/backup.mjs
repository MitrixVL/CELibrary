// Saves every CE Library table to backups/<date>.json, plus the list of uploaded PDF files.
// Needs the Supabase service_role (secret) key, which can read everything, so it lives only in
// .env.local on your own computer: never in .env, the repo, Vercel or a chat. backups/ is
// git-ignored. Run it once a month: npm run backup
import { createClient } from '@supabase/supabase-js';
import { mkdir, writeFile } from 'node:fs/promises';

for (const file of ['.env', '.env.local']) {
  try {
    process.loadEnvFile(file); // .env.local is loaded last, so it wins
  } catch {
    // a missing file is fine; the checks below say what is needed
  }
}

const url = process.env.SUPABASE_URL || process.env.VITE_SUPABASE_URL;
const key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url) {
  console.error('No Supabase URL. Fill in VITE_SUPABASE_URL in .env first.');
  process.exit(1);
}
if (!key) {
  console.error(
    'No SUPABASE_SERVICE_ROLE_KEY. Add it to .env.local (see README > Backups). Never use a VITE_ name for it.',
  );
  process.exit(1);
}
if (key.startsWith('sb_publishable_')) {
  console.error(
    'That is the publishable (anon) key. The backup needs the secret / service_role key.',
  );
  process.exit(1);
}

const db = createClient(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
const TABLES = ['courses', 'resources', 'suggestions', 'admins'];
const PAGE = 1000;

async function readTable(table) {
  const rows = [];
  for (let from = 0; ; from += PAGE) {
    const { data, error } = await db
      .from(table)
      .select('*')
      .order('created_at', { ascending: true })
      .range(from, from + PAGE - 1);
    if (error) throw new Error(`${table}: ${error.message}`);
    rows.push(...data);
    if (data.length < PAGE) return rows;
  }
}

async function listFiles(bucket, prefix = '') {
  const files = [];
  for (let offset = 0; ; offset += PAGE) {
    const { data, error } = await db.storage.from(bucket).list(prefix, { limit: PAGE, offset });
    if (error) throw new Error(`storage ${bucket}: ${error.message}`);
    for (const item of data) {
      const path = prefix ? `${prefix}/${item.name}` : item.name;
      if (item.id === null) {
        files.push(...(await listFiles(bucket, path))); // a folder
      } else {
        files.push({ path, size: item.metadata?.size ?? null, updatedAt: item.updated_at });
      }
    }
    if (data.length < PAGE) return files;
  }
}

const backup = { createdAt: new Date().toISOString(), project: new URL(url).host, tables: {} };
for (const table of TABLES) {
  backup.tables[table] = await readTable(table);
  console.log(`${table.padEnd(12)} ${backup.tables[table].length} rows`);
}
backup.pdfFiles = await listFiles('pdfs');
console.log(`${'pdf files'.padEnd(12)} ${backup.pdfFiles.length} listed (names only)`);

const date = backup.createdAt.slice(0, 10);
await mkdir('backups', { recursive: true });
const path = `backups/${date}.json`;
await writeFile(path, `${JSON.stringify(backup, null, 2)}\n`);
console.log(`Saved ${path}`);
