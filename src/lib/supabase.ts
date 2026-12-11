// The one Supabase client. Null when the keys are missing, so the site can still run on mock data.
import { createClient } from '@supabase/supabase-js';

const url = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const key = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

export const supabase = url && key ? createClient(url, key) : null;

export const PDF_BUCKET = 'pdfs';

/** For the PDF upload, which talks to Storage directly to report progress (see admin.ts). */
export const SUPABASE_URL = url ?? '';
export const SUPABASE_ANON_KEY = key ?? '';
