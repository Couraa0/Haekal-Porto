import { supabase, STORAGE_BUCKET, isSupabaseConfigured } from './supabase';
import { isLocalFallbackActive } from './localCmsFallback';

export type StorageFolder =
  | 'profile'
  | 'cv'
  | 'projects'
  | 'attachments'
  | 'logos'
  | 'certifications';

function readFileAsDataUrl(file: File): Promise<string> {
  return new Promise((resolve, reject) => {
    // Cap localStorage Data URL fallback at 3.5 MB to avoid browser storage quota overflow
    if (file.size > 3.5 * 1024 * 1024) {
      reject(
        new Error(
          'Storage Supabase belum diizinkan (401/RLS). Untuk mode lokal, ukuran file maksimal 3.5 MB atau tempel link URL eksternal.'
        )
      );
      return;
    }
    const reader = new FileReader();
    reader.onload = () => resolve(String(reader.result || ''));
    reader.onerror = () => reject(new Error('Gagal membaca file lokal.'));
    reader.readAsDataURL(file);
  });
}

/**
 * Uploads a file to Supabase Storage bucket `portfolio-assets` and returns its public URL.
 * Automatically falls back to Base64 Data URL when Supabase Storage returns 401/RLS error.
 */
export async function uploadAssetFile(
  file: File,
  folder: StorageFolder
): Promise<string> {
  if (!isSupabaseConfigured || isLocalFallbackActive()) {
    return await readFileAsDataUrl(file);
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
    // Fallback to inline Data URL if bucket / RLS policy for `anon` isn't configured yet
    return await readFileAsDataUrl(file);
  }

  const { data } = supabase.storage.from(STORAGE_BUCKET).getPublicUrl(uniquePath);
  return data.publicUrl;
}
