'use client';

import React, { useState } from 'react';
import { Cloud, Image as ImageIcon, Loader2, Trash2, Upload } from 'lucide-react';
import { adminService } from '@/services/apiServices';

interface CloudinaryImagePickerProps {
  label?: string;
  folder?: string;
  value: string;
  onChange: (url: string) => void;
  placeholder?: string;
}

export function CloudinaryImagePicker({
  label = 'Cover Image (Cloudinary Picker)',
  folder = 'kashi-catalog',
  value,
  onChange,
  placeholder = 'Upload via Cloudinary or paste image URL...',
}: CloudinaryImagePickerProps) {
  const [uploading, setUploading] = useState(false);
  const [statusMsg, setStatusMsg] = useState('');

  async function handleFileSelect(e: React.ChangeEvent<HTMLInputElement>) {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    setStatusMsg('');
    try {
      const res: any = await adminService.uploadMediaFile(file, folder);
      const url = res?.url || res?.data?.url || '';
      const provider = res?.data?.provider || res?.provider || 'cloud';
      if (url) {
        onChange(url);
        setStatusMsg(provider === 'cloudinary' ? 'Uploaded to Cloudinary' : 'Image uploaded');
      } else {
        setStatusMsg('Upload completed without URL');
      }
    } catch (err: any) {
      setStatusMsg(err?.message || 'Image upload failed');
    } finally {
      setUploading(false);
      e.target.value = '';
    }
  }

  return (
    <div className="rounded-xl border border-zinc-200 bg-[#FAF8F5] p-3 space-y-2">
      <div className="flex items-center justify-between gap-2">
        <span className="inline-flex items-center gap-1.5 text-[11px] font-extrabold text-[#09090B]">
          <Cloud size={12} className="text-indigo-600" /> {label}
        </span>
        {statusMsg && (
          <span className="text-[10.5px] font-bold text-emerald-700">{statusMsg}</span>
        )}
      </div>

      <div className="flex items-center gap-2.5">
        <div className="flex h-12 w-16 shrink-0 items-center justify-center overflow-hidden rounded-lg border border-zinc-200 bg-white">
          {value ? (
            <img src={value} alt="Preview" className="h-full w-full object-cover" />
          ) : (
            <ImageIcon size={16} className="text-zinc-400" />
          )}
        </div>

        <div className="flex-1 min-w-0 space-y-1.5">
          <div className="flex items-center gap-1.5">
            <label className="inline-flex items-center gap-1 rounded-lg bg-[#09090B] px-2.5 py-1.5 text-[11px] font-bold text-white cursor-pointer hover:bg-zinc-800 shrink-0">
              {uploading ? <Loader2 size={12} className="animate-spin" /> : <Upload size={12} />}
              <span>{uploading ? 'Uploading...' : 'Select Image'}</span>
              <input
                type="file"
                accept="image/*"
                className="hidden"
                disabled={uploading}
                onChange={handleFileSelect}
              />
            </label>
            {value && (
              <button
                type="button"
                onClick={() => {
                  onChange('');
                  setStatusMsg('');
                }}
                className="inline-flex items-center gap-1 rounded-lg border border-zinc-300 bg-white px-2 py-1.5 text-[11px] font-bold text-rose-600 cursor-pointer hover:bg-rose-50"
                title="Remove image"
              >
                <Trash2 size={11} /> Clear
              </button>
            )}
          </div>
          <input
            value={value}
            onChange={(e) => onChange(e.target.value)}
            placeholder={placeholder}
            className="w-full rounded-lg border border-zinc-300 bg-white px-2.5 py-1 text-[11px] text-[#09090B] outline-none focus:border-[#09090B]"
          />
        </div>
      </div>
    </div>
  );
}
