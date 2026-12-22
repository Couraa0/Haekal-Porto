import React, { useRef, useState } from 'react';
import { Upload, Loader2, Trash2, FileText, ExternalLink, Image as ImageIcon } from 'lucide-react';
import { StorageFolder, uploadAssetFile } from '../../lib/storage';
import { useToast } from '../../contexts/ToastContext';

interface FileUploaderProps {
  label: string;
  value: string;
  onChange: (url: string) => void;
  folder: StorageFolder;
  accept?: string;
  helperText?: string;
  mode?: 'image' | 'pdf';
  allowManualUrl?: boolean;
}

export const FileUploader: React.FC<FileUploaderProps> = ({
  label,
  value,
  onChange,
  folder,
  accept = 'image/*',
  helperText,
  mode = 'image',
  allowManualUrl = true,
}) => {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const [uploading, setUploading] = useState(false);
  const { showToast } = useToast();

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Limit 10MB
    if (file.size > 10 * 1024 * 1024) {
      showToast('error', 'Ukuran file terlalu besar', 'Maksimal ukuran file adalah 10 MB.');
      e.target.value = '';
      return;
    }

    try {
      setUploading(true);
      const publicUrl = await uploadAssetFile(file, folder);
      onChange(publicUrl);
      showToast('success', 'Berhasil diunggah', `${file.name} tersimpan di Supabase Storage.`);
    } catch (err) {
      const msg = err instanceof Error ? err.message : 'Terjadi kesalahan saat upload.';
      showToast('error', 'Upload Gagal', msg);
    } finally {
      setUploading(false);
      if (inputRef.current) inputRef.current.value = '';
    }
  };

  return (
    <div className="space-y-2">
      <label className="block text-sm font-semibold text-slate-800">{label}</label>

      <div className="flex flex-col sm:flex-row items-start sm:items-center gap-3 rounded-xl border border-slate-200 bg-slate-50/70 p-3">
        {mode === 'image' ? (
          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-xl border border-emerald-100 bg-white flex items-center justify-center">
            {value ? (
              <img
                src={value}
                alt={label}
                className="h-full w-full object-cover"
              />
            ) : (
              <ImageIcon className="h-6 w-6 text-slate-300" />
            )}
          </div>
        ) : (
          <div className="h-12 w-12 shrink-0 rounded-xl border border-emerald-100 bg-emerald-50 flex items-center justify-center text-emerald-600">
            <FileText className="h-6 w-6" />
          </div>
        )}

        <div className="flex-1 min-w-0 space-y-2 w-full">
          <div className="flex flex-wrap items-center gap-2">
            <input
              ref={inputRef}
              type="file"
              accept={accept}
              onChange={handleFileChange}
              className="hidden"
            />
            <button
              type="button"
              disabled={uploading}
              onClick={() => inputRef.current?.click()}
              className="inline-flex items-center gap-2 rounded-lg bg-emerald-600 px-3.5 py-2 text-xs font-semibold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  Mengunggah...
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5" />
                  Upload ke Storage
                </>
              )}
            </button>

            {value && (
              <>
                {!value.startsWith('data:') && (
                  <a
                    href={value}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:border-emerald-200 hover:text-emerald-700 transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    Buka File
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onChange('')}
                  className="inline-flex items-center gap-1.5 rounded-lg border border-rose-200 bg-white px-3 py-2 text-xs font-medium text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  Hapus
                </button>
              </>
            )}
          </div>

          {allowManualUrl && (
            <input
              type="text"
              value={value.startsWith('data:') ? '(Gambar Bawaan Seed Data — Upload file baru untuk mengganti)' : value}
              onChange={(e) => {
                if (!e.target.value.startsWith('(Gambar Bawaan')) {
                  onChange(e.target.value);
                }
              }}
              placeholder={
                mode === 'pdf'
                  ? 'Atau tempel URL PDF / Google Drive / link eksternal...'
                  : 'Atau tempel URL gambar...'
              }
              className="w-full rounded-lg border border-slate-200 bg-white px-3 py-1.5 text-xs text-slate-700 placeholder:text-slate-400 focus:border-emerald-500 focus:outline-none focus:ring-2 focus:ring-emerald-500/15"
            />
          )}
        </div>
      </div>

      {helperText && <p className="text-xs text-slate-500">{helperText}</p>}
    </div>
  );
};
