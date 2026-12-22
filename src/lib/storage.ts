import { supabase, STORAGE_BUCKET, isSupabaseConfigured } from './supabase';

export type StorageFolder =
  | 'profile'
  | 'cv'
  | 'projects'
  | 'attachments'
  | 'logos'
  | 'certifications';

/**
 * Uploads a file to Supabase Storage bucket `portfolio-assets` and returns its public URL.
 */
export async function uploadAssetFile(
  file: File,
  folder: StorageFolder
): Promise<string> {
  if (!isSupabaseConfigured) {
    throw new Error(
      'Konfigurasi Supabase (.env) belum diisi. Silakan lengkapi VITE_SUPABASE_URL dan VITE_SUPABASE_ANON_KEY.'
    );
  }

  const ext = file.name.split('.').pop()?.toLowerCase() || 'bin';
  const safeBase = file.name
    .replace(/\.[^/.]+$/, '')
    .toLowerCase()
    .replace(/[^a-z0-9-_]/g, '-')
    .replace(/-+/g, '-')
    .slice(0, 48);

  const uniquePath = `${folder}/${Date.now()}-${Math.random()
    .toString(36)
    .slice(2, 8)}-${safeBase || 'asset'}.${ext}`;

  const { error: uploadError } = await supabase.storage
    .from(STORAGE_BUCKET)
    .upload(uniquePath, file, {
      cacheControl: '3600',
      upsert: false,
      contentType: file.type || undefined,
    });

  if (uploadError) {
    throw new Error(`Gagal mengunggah file: ${uploadError.message}`);
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(uniquePath);
  return data.publicUrl;
}
