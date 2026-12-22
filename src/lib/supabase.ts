import { createClient, SupabaseClient } from '@supabase/supabase-js';

const rawUrl = import.meta.env.VITE_SUPABASE_URL as string | undefined;
const rawAnonKey = import.meta.env.VITE_SUPABASE_ANON_KEY as string | undefined;

const isPlaceholder = (val?: string) =>
  !val ||
  val.trim() === '' ||
  val.includes('your-project-id.supabase.co') ||
  val.includes('your-supabase-anon-public-key');

export const isSupabaseConfigured = !isPlaceholder(rawUrl) && !isPlaceholder(rawAnonKey);

// Use valid fallback URL syntax when unconfigured so createClient never throws on initial boot
export const supabase: SupabaseClient = createClient(
  isSupabaseConfigured ? rawUrl!.trim() : 'https://placeholder-project.supabase.co',
  isSupabaseConfigured ? rawAnonKey!.trim() : 'placeholder-anon-key'
);

export const STORAGE_BUCKET = 'portfolio-assets';
