import React from 'react';
import { X, Image, Video, FileText, CheckCircle, AlertCircle, Loader } from 'lucide-react';
import { formatBytes } from '../lib/constants.js';
import ProgressBar from './ProgressBar.jsx';
import clsx from 'clsx';

const TYPE_ICONS = {
  image: Image,
  video: Video,
  vector: FileText,
};

const STATUS_CONFIG = {
  pending: { label: 'Pending', color: 'gray' },
  processing: { label: 'Analyzing…', color: 'brand', spin: true },
  done: { label: 'Done', color: 'emerald' },
  error: { label: 'Error', color: 'red' },
};

export default function FileQueue({ files = [], uploadProgress = {}, onRemove }) {
  if (!files.length) return null;

  return (
    <div className="space-y-2">
      <div className="section-label mb-3">File Queue ({files.length})</div>
      {files.map((file) => {
        const progress = uploadProgress[file.id] || uploadProgress[file.name] || 0;
        const status = file.status || 'pending';
        const cfg = STATUS_CONFIG[status] || STATUS_CONFIG.pending;
        const Icon = TYPE_ICONS[file.fileType || file.type] || FileText;

        return (
          <div key={file.id || file.name} className="glass-card p-3 flex items-center gap-3 animate-fade-in">
            {/* Thumbnail / Icon */}
            <div className="w-10 h-10 rounded-lg bg-white/5 flex items-center justify-center shrink-0 overflow-hidden">
              {file.preview ? (
                <img src={file.preview} alt="" className="w-full h-full object-cover rounded-lg" />
              ) : (
                <Icon size={18} className="text-slate-400" />
              )}
            </div>

            {/* Info */}
            <div className="flex-1 min-w-0">
              <div className="flex items-center gap-2 mb-1">
                <span className="text-sm font-display font-medium text-white truncate">{file.originalName || file.name}</span>
                <span className="text-[10px] text-slate-500 shrink-0">{formatBytes(file.fileSize || file.size)}</span>
              </div>

              {status === 'processing' || progress > 0 ? (
                <ProgressBar value={progress || 50} size="xs" />
              ) : (
                <div className="flex items-center gap-1.5">
                  {cfg.spin ? (
                    <Loader size={11} className="animate-spin text-brand-400" />
                  ) : status === 'done' ? (
                    <CheckCircle size={11} className="text-emerald-400" />
                  ) : status === 'error' ? (
                    <AlertCircle size={11} className="text-red-400" />
                  ) : null}
                  <span className={clsx('text-xs', {
                    'text-slate-400': status === 'pending',
                    'text-brand-400': status === 'processing',
                    'text-emerald-400': status === 'done',
                    'text-red-400': status === 'error',
                  })}>
                    {file.error || cfg.label}
                  </span>
                </div>
              )}
            </div>

            {/* Remove */}
            {onRemove && (
              <button
                onClick={() => onRemove(file)}
                className="btn-icon shrink-0 text-slate-500 hover:text-red-400"
              >
                <X size={14} />
              </button>
            )}
          </div>
        );
      })}
    </div>
  );
}
