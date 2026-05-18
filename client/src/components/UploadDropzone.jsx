import React, { useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { Upload, Image, Video, FileText } from 'lucide-react';
import clsx from 'clsx';

const ACCEPTED = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/svg+xml': ['.svg'],
  'application/postscript': ['.eps'],
  'video/mp4': ['.mp4'],
  'video/quicktime': ['.mov'],
  'video/x-m4v': ['.m4v'],
  'video/x-msvideo': ['.avi'],
  'video/x-matroska': ['.mkv'],
};

export default function UploadDropzone({ onFiles, disabled = false }) {
  const onDrop = useCallback((accepted, rejected) => {
    if (accepted.length > 0) onFiles?.(accepted, rejected);
  }, [onFiles]);

  const { getRootProps, getInputProps, isDragActive, isDragReject } = useDropzone({
    onDrop,
    accept: ACCEPTED,
    maxSize: 400 * 1024 * 1024,
    maxFiles: 50,
    disabled,
    multiple: true,
  });

  return (
    <div
      {...getRootProps()}
      className={clsx(
        'relative rounded-2xl border-2 border-dashed p-12 text-center cursor-pointer transition-all duration-300',
        isDragActive && !isDragReject && 'dropzone-active',
        isDragReject && 'border-red-500/50 bg-red-500/5',
        !isDragActive && 'border-white/10 hover:border-brand-500/40 hover:bg-brand-500/3',
        disabled && 'opacity-50 cursor-not-allowed',
      )}
    >
      <input {...getInputProps()} />

      {/* Background glow */}
      {isDragActive && (
        <div className="absolute inset-0 rounded-2xl opacity-10 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at center, #0ea5e9 0%, transparent 70%)' }} />
      )}

      <div className="relative flex flex-col items-center gap-5">
        {/* Icon cluster */}
        <div className="flex items-center gap-2">
          <div className="w-10 h-10 rounded-xl bg-brand-500/15 border border-brand-500/25 flex items-center justify-center">
            <Image size={18} className="text-brand-400" />
          </div>
          <div className="w-12 h-12 rounded-xl bg-brand-500/20 border border-brand-500/35 flex items-center justify-center">
            <Upload size={22} className={clsx('text-brand-400 transition-transform duration-300', isDragActive && '-translate-y-1')} />
          </div>
          <div className="w-10 h-10 rounded-xl bg-accent-500/15 border border-accent-500/25 flex items-center justify-center">
            <Video size={18} className="text-accent-400" />
          </div>
        </div>

        <div>
          {isDragReject ? (
            <p className="text-red-400 font-display font-semibold">File type not supported</p>
          ) : isDragActive ? (
            <p className="text-brand-400 font-display font-semibold text-lg">Drop to upload</p>
          ) : (
            <>
              <p className="text-white font-display font-semibold text-lg mb-1">
                Drag & drop files here
              </p>
              <p className="text-slate-400 text-sm">
                or <span className="text-brand-400 hover:text-brand-300 transition-colors">browse your files</span>
              </p>
            </>
          )}
        </div>

        <div className="flex flex-wrap justify-center gap-2 text-[11px] text-slate-500">
          {['.jpg', '.png', '.webp', '.svg', '.eps', '.mp4', '.mov', '.avi', '.mkv'].map(ext => (
            <span key={ext} className="px-2 py-0.5 rounded-md bg-white/5 border border-white/8 font-mono">{ext}</span>
          ))}
        </div>

        <p className="text-xs text-slate-600">Max 400MB per file · Up to 50 files per batch</p>
      </div>
    </div>
  );
}
