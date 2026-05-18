import React, { useState, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Sparkles, AlertCircle } from 'lucide-react';
import UploadDropzone from '../components/UploadDropzone.jsx';
import FileQueue from '../components/FileQueue.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import { uploadFiles } from '../lib/api.js';
import { useApp } from '../App.jsx';
import { formatBytes } from '../lib/constants.js';

export default function Upload() {
  const [files, setFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [error, setError] = useState('');
  const { setActiveBatchId } = useApp();
  const navigate = useNavigate();

  const onFiles = useCallback((accepted) => {
    const newFiles = accepted.map(f => ({
      id: Math.random().toString(36).slice(2),
      name: f.name,
      size: f.size,
      type: f.type,
      fileType: getType(f),
      preview: f.type.startsWith('image/') ? URL.createObjectURL(f) : null,
      status: 'pending',
      _file: f,
    }));

    // Check for duplicates
    const existingNames = new Set(files.map(f => f.name));
    const unique = newFiles.filter(f => !existingNames.has(f.name));
    const dups = newFiles.length - unique.length;

    if (dups > 0) setError(`${dups} duplicate filename(s) skipped`);
    else setError('');

    setFiles(prev => [...prev, ...unique].slice(0, 50));
  }, [files]);

  const removeFile = (file) => setFiles(prev => prev.filter(f => f.id !== file.id));
  const clearAll = () => { setFiles([]); setError(''); };

  const handleUpload = async () => {
    if (!files.length) return;
    setUploading(true);
    setError('');

    try {
      const rawFiles = files.map(f => f._file);
      const response = await uploadFiles(rawFiles, (evt) => {
        if (evt.total) setUploadProgress(Math.round((evt.loaded / evt.total) * 100));
      });

      const { batchId } = response.data;
      setActiveBatchId(batchId);
      navigate('/generate');
    } catch (e) {
      setError(e.response?.data?.error || e.message || 'Upload failed');
      setUploading(false);
    }
  };

  const totalSize = files.reduce((a, f) => a + (f.size || 0), 0);

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl mx-auto">
      <UploadDropzone onFiles={onFiles} disabled={uploading} />

      {error && (
        <div className="flex items-center gap-2 p-3 rounded-xl bg-red-500/10 border border-red-500/25 text-red-400 text-sm">
          <AlertCircle size={14} className="shrink-0" />
          {error}
        </div>
      )}

      {files.length > 0 && (
        <>
          {/* Summary bar */}
          <div className="glass-card p-4 flex items-center justify-between gap-4">
            <div className="flex items-center gap-4 text-sm">
              <span className="font-display font-semibold text-white">{files.length} file{files.length !== 1 ? 's' : ''}</span>
              <span className="text-slate-400">{formatBytes(totalSize)}</span>
              {files.length >= 50 && <span className="badge-warning">Batch limit reached</span>}
            </div>
            <div className="flex items-center gap-2">
              <button onClick={clearAll} className="btn-ghost text-xs" disabled={uploading}>Clear all</button>
              <button
                onClick={handleUpload}
                disabled={uploading || !files.length}
                className="btn-primary"
              >
                {uploading ? (
                  <><span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />Uploading…</>
                ) : (
                  <><Sparkles size={14} />Upload & Generate</>
                )}
              </button>
            </div>
          </div>

          {uploading && (
            <ProgressBar value={uploadProgress} label="Uploading batch…" size="sm" />
          )}

          <FileQueue files={files} onRemove={!uploading ? removeFile : undefined} />
        </>
      )}
    </div>
  );
}

function getType(file) {
  if (file.type.startsWith('video/')) return 'video';
  const ext = file.name.split('.').pop().toLowerCase();
  if (['eps', 'svg', 'ai'].includes(ext)) return 'vector';
  return 'image';
}
