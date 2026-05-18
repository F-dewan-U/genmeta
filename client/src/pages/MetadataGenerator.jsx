import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { Sparkles, Play, RotateCcw, CheckCircle, XCircle, Loader, Table2, Upload } from 'lucide-react';
import { getBatch, generateBatchMetadata, generateSingleMetadata } from '../lib/api.js';
import { useApp } from '../App.jsx';
import ProgressBar from '../components/ProgressBar.jsx';
import { PLATFORMS } from '../lib/constants.js';

export default function MetadataGenerator() {
  const { activeBatchId } = useApp();
  const [batch, setBatch] = useState(null);
  const [files, setFiles] = useState([]);
  const [running, setRunning] = useState(false);
  const [log, setLog] = useState([]);
  const [progress, setProgress] = useState(0);
  const navigate = useNavigate();

  const loadBatch = async () => {
    if (!activeBatchId) return;
    try {
      const r = await getBatch(activeBatchId);
      setBatch(r.data.batch);
      setFiles(r.data.files || []);
    } catch (e) {
      addLog('error', 'Failed to load batch: ' + e.message);
    }
  };

  useEffect(() => { loadBatch(); }, [activeBatchId]);

  const addLog = (type, msg) => setLog(prev => [{ type, msg, time: new Date().toLocaleTimeString() }, ...prev].slice(0, 100));

  const runGeneration = async () => {
    if (!activeBatchId || running) return;
    setRunning(true);
    setLog([]);
    addLog('info', `Starting AI metadata generation for ${files.length} file(s)…`);
    addLog('info', 'Using fallback chain: Gemini → Grok → Mistral → OpenRouter');

    try {
      const response = await generateBatchMetadata(activeBatchId);
      const results = response.data.results || [];
      const updated = response.data.files || [];

      results.forEach(r => {
        if (r.success) addLog('success', `✓ File processed successfully`);
        else addLog('error', `✗ Error: ${r.error}`);
      });

      setFiles(updated);
      setProgress(100);
      addLog('success', `Generation complete — ${results.filter(r => r.success).length}/${results.length} succeeded`);
    } catch (e) {
      addLog('error', 'Generation failed: ' + (e.response?.data?.error || e.message));
    } finally {
      setRunning(false);
    }
  };

  const regenerateSingle = async (fileId, filename) => {
    addLog('info', `Re-generating: ${filename}…`);
    try {
      await generateSingleMetadata(fileId);
      addLog('success', `✓ ${filename} regenerated`);
      loadBatch();
    } catch (e) {
      addLog('error', `✗ ${filename}: ${e.response?.data?.error || e.message}`);
    }
  };

  const done = files.filter(f => f.status === 'done').length;
  const errors = files.filter(f => f.status === 'error').length;
  const pending = files.filter(f => f.status === 'pending').length;
  const pct = files.length > 0 ? (done / files.length) * 100 : 0;

  if (!activeBatchId) {
    return (
      <div className="max-w-lg mx-auto mt-20 text-center space-y-4">
        <div className="w-16 h-16 rounded-2xl bg-brand-500/15 flex items-center justify-center mx-auto">
          <Upload size={28} className="text-brand-400" />
        </div>
        <h2 className="font-display font-bold text-xl text-white">No active batch</h2>
        <p className="text-slate-400">Upload files first to generate metadata.</p>
        <Link to="/upload" className="btn-primary inline-flex">Upload Files</Link>
      </div>
    );
  }

  return (
    <div className="space-y-6 animate-fade-in">
      {/* Batch Summary */}
      <div className="glass-card p-6">
        <div className="flex items-start justify-between mb-4">
          <div>
            <h2 className="font-display font-bold text-white">{batch?.name || 'Current Batch'}</h2>
            <p className="text-sm text-slate-400 mt-0.5">{files.length} files · {done} done · {errors} errors · {pending} pending</p>
          </div>
          <div className="flex gap-2">
            <button onClick={loadBatch} className="btn-icon" title="Refresh"><RotateCcw size={14} /></button>
            <button
              onClick={runGeneration}
              disabled={running || pending === 0}
              className="btn-primary"
            >
              {running ? (
                <><Loader size={14} className="animate-spin" />Analyzing…</>
              ) : (
                <><Play size={14} />Generate Metadata</>
              )}
            </button>
          </div>
        </div>
        <ProgressBar value={pct} size="sm" label={`${done}/${files.length} files processed`} />
      </div>

      {/* File Status Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-3">
        {files.map(file => (
          <div key={file.id} className="glass-card p-4 flex items-center gap-3">
            {/* Status icon */}
            <div className="shrink-0">
              {file.status === 'done' && <CheckCircle size={18} className="text-emerald-400" />}
              {file.status === 'error' && <XCircle size={18} className="text-red-400" />}
              {file.status === 'processing' && <Loader size={18} className="text-brand-400 animate-spin" />}
              {file.status === 'pending' && <div className="w-4.5 h-4.5 rounded-full border-2 border-slate-600" />}
            </div>

            <div className="flex-1 min-w-0">
              <div className="text-sm font-display font-medium text-white truncate">
                {file.clean_filename || file.original_name}
              </div>
              <div className="text-xs text-slate-500 mt-0.5 flex items-center gap-2">
                <span className="capitalize">{file.file_type}</span>
                {file.title && <span className="truncate text-slate-400">{file.title.substring(0, 50)}…</span>}
                {file.error_message && <span className="text-red-400 truncate">{file.error_message}</span>}
              </div>
            </div>

            {(file.status === 'error' || file.status === 'done') && (
              <button
                onClick={() => regenerateSingle(file.id, file.original_name)}
                className="btn-ghost text-xs shrink-0"
                title="Re-generate"
              >
                <RotateCcw size={12} />
              </button>
            )}
          </div>
        ))}
      </div>

      {/* Log */}
      {log.length > 0 && (
        <div className="glass-card p-4">
          <div className="section-label mb-3">Generation Log</div>
          <div className="space-y-1 max-h-48 overflow-y-auto font-mono text-xs">
            {log.map((entry, i) => (
              <div key={i} className={`flex items-start gap-2 ${
                entry.type === 'success' ? 'text-emerald-400' :
                entry.type === 'error' ? 'text-red-400' :
                'text-slate-400'
              }`}>
                <span className="text-slate-600 shrink-0">{entry.time}</span>
                <span>{entry.msg}</span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Done CTA */}
      {done > 0 && (
        <div className="flex gap-3 justify-end">
          <Link to="/metadata" className="btn-secondary"><Table2 size={14} />Edit Metadata</Link>
          <Link to="/export" className="btn-primary">Export CSV →</Link>
        </div>
      )}
    </div>
  );
}
