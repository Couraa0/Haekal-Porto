import React, { useRef, useState } from 'react';
import {
  Upload,
  Loader2,
  Trash2,
  FileText,
  ExternalLink,
  Image as ImageIcon,
} from 'lucide-react';
import { StorageFolder, uploadAssetFile } from '../../lib/storage';
import { useToast } from '../../contexts/ToastContext';
import { ADMIN_INPUT_CLASS, ADMIN_LABEL_CLASS } from '../admin/AdminUI';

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
    <div className="space-y-1.5 min-w-0">
      <label className={ADMIN_LABEL_CLASS}>{label}</label>

      <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3 rounded-2xl border border-slate-200 bg-slate-50/75 p-3">
        <div className="flex items-center gap-3 sm:block shrink-0">
          {mode === 'image' ? (
            <div className="h-14 w-14 sm:h-16 sm:w-16 shrink-0 overflow-hidden rounded-xl border border-emerald-100 bg-white flex items-center justify-center">
              {value ? (
                <img src={value} alt={label} className="h-full w-full object-cover" />
              ) : (
                <ImageIcon className="h-6 w-6 text-slate-300" />
              )}
            </div>
          ) : (
            <div className="h-12 w-12 sm:h-14 sm:w-14 shrink-0 rounded-xl border border-emerald-100 bg-emerald-50 flex items-center justify-center text-emerald-600">
              <FileText className="h-6 w-6" />
            </div>
          )}

          <div className="sm:hidden min-w-0 flex-1">
            <p className="text-xs font-bold text-slate-800 truncate">
              {value ? 'File aktif tersimpan' : 'Belum ada file dipilih'}
            </p>
            <p className="text-[11px] text-slate-500">
              {mode === 'pdf' ? 'Format PDF / Dokumen (Maks 10 MB)' : 'Gambar PNG/JPG/WebP (Maks 10 MB)'}
            </p>
          </div>
        </div>

        <div className="flex-1 min-w-0 space-y-2.5 w-full">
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
              className="flex-1 xs:flex-none min-h-[40px] inline-flex items-center justify-center gap-2 rounded-xl bg-emerald-600 px-3.5 py-2 text-xs font-bold text-white hover:bg-emerald-700 disabled:opacity-60 transition-colors"
            >
              {uploading ? (
                <>
                  <Loader2 className="h-3.5 w-3.5 animate-spin" />
                  <span>Mengunggah...</span>
                </>
              ) : (
                <>
                  <Upload className="h-3.5 w-3.5" />
                  <span>Upload File</span>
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
                    className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-slate-700 hover:border-emerald-200 hover:text-emerald-700 transition-colors"
                  >
                    <ExternalLink className="h-3.5 w-3.5" />
                    <span>Buka</span>
                  </a>
                )}
                <button
                  type="button"
                  onClick={() => onChange('')}
                  className="min-h-[40px] inline-flex items-center justify-center gap-1.5 rounded-xl border border-rose-200 bg-white px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 transition-colors"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                  <span>Hapus</span>
                </button>
              </>
            )}
          </div>

          {allowManualUrl && (
            <input
              type="text"
              value={
                value.startsWith('data:')
                  ? '(Gambar Bawaan Seed Data — Upload file baru untuk mengganti)'
                  : value
              }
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
              className={ADMIN_INPUT_CLASS}
            />
          )}
        </div>
      </div>

      {helperText && <p className="text-[11px] sm:text-xs text-slate-500">{helperText}</p>}
    </div>
  );
};
