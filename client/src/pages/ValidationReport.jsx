import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { ShieldCheck, XCircle, AlertTriangle, CheckCircle, RefreshCw, Upload } from 'lucide-react';
import { validateMetadata, getPlatforms } from '../lib/api.js';
import { useApp } from '../App.jsx';
import ProgressBar from '../components/ProgressBar.jsx';

export default function ValidationReport() {
  const { activeBatchId } = useApp();
  const [report, setReport] = useState(null);
  const [platforms, setPlatforms] = useState([]);
  const [selectedPlatform, setSelectedPlatform] = useState('adobe_stock');
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    getPlatforms().then(r => setPlatforms(r.data.platforms || []));
  }, []);

  const runValidation = async () => {
    if (!activeBatchId) return;
    setLoading(true);
    try {
      const r = await validateMetadata(activeBatchId, selectedPlatform);
      setReport(r.data);
    } catch (e) {
      alert('Validation failed: ' + e.message);
    } finally {
      setLoading(false);
    }
  };

  if (!activeBatchId) return (
    <div className="max-w-lg mx-auto mt-20 text-center space-y-4">
      <Upload size={32} className="text-slate-600 mx-auto" />
      <p className="text-slate-400">Upload and generate metadata first.</p>
      <Link to="/upload" className="btn-primary inline-flex">Upload Files</Link>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in max-w-3xl">
      {/* Controls */}
      <div className="glass-card p-5 flex flex-wrap items-end gap-4">
        <div className="flex-1 min-w-48">
          <label className="section-label mb-2 block">Validate for Platform</label>
          <select value={selectedPlatform} onChange={e => setSelectedPlatform(e.target.value)} className="input-field">
            {platforms.map(p => <option key={p.id} value={p.id}>{p.icon} {p.name}</option>)}
          </select>
        </div>
        <button onClick={runValidation} disabled={loading} className="btn-primary">
          {loading ? (
            <><span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />Running…</>
          ) : (
            <><RefreshCw size={14} />Run Validation</>
          )}
        </button>
      </div>

      {report && (
        <>
          {/* Summary */}
          <div className="grid grid-cols-3 gap-4">
            <div className="glass-card p-5 text-center">
              <CheckCircle size={24} className="text-emerald-400 mx-auto mb-2" />
              <div className="text-2xl font-display font-bold text-emerald-400">{report.summary.ready}</div>
              <div className="text-xs text-slate-400">Ready</div>
            </div>
            <div className="glass-card p-5 text-center">
              <AlertTriangle size={24} className="text-amber-400 mx-auto mb-2" />
              <div className="text-2xl font-display font-bold text-amber-400">{report.summary.warnings}</div>
              <div className="text-xs text-slate-400">Warnings</div>
            </div>
            <div className="glass-card p-5 text-center">
              <XCircle size={24} className="text-red-400 mx-auto mb-2" />
              <div className="text-2xl font-display font-bold text-red-400">{report.summary.errors}</div>
              <div className="text-xs text-slate-400">Errors</div>
            </div>
          </div>

          {/* Overall progress */}
          <ProgressBar
            value={(report.summary.ready / report.summary.total) * 100}
            label={`${report.summary.ready} of ${report.summary.total} files ready for export`}
            color={report.summary.errors > 0 ? 'red' : report.summary.warnings > 0 ? 'amber' : 'emerald'}
          />

          {/* Per-file results */}
          <div className="space-y-3">
            {report.results.map(result => (
              <div key={result.fileId} className="glass-card p-4">
                <div className="flex items-center gap-3 mb-2">
                  {result.status === 'ready' && <CheckCircle size={16} className="text-emerald-400 shrink-0" />}
                  {result.status === 'warning' && <AlertTriangle size={16} className="text-amber-400 shrink-0" />}
                  {result.status === 'error' && <XCircle size={16} className="text-red-400 shrink-0" />}
                  <span className="font-display font-medium text-white text-sm truncate">{result.filename}</span>
                  <span className={`ml-auto shrink-0 text-xs px-2 py-0.5 rounded-lg ${
                    result.status === 'ready' ? 'bg-emerald-500/15 text-emerald-400' :
                    result.status === 'warning' ? 'bg-amber-500/15 text-amber-400' :
                    'bg-red-500/15 text-red-400'
                  }`}>{result.status}</span>
                </div>

                {result.errors.length > 0 && (
                  <div className="space-y-1 mt-2">
                    {result.errors.map((e, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-red-400">
                        <XCircle size={11} className="shrink-0 mt-0.5" />
                        <span>{e.message}</span>
                      </div>
                    ))}
                  </div>
                )}

                {result.warnings.length > 0 && (
                  <div className="space-y-1 mt-1">
                    {result.warnings.map((w, i) => (
                      <div key={i} className="flex items-start gap-2 text-xs text-amber-400">
                        <AlertTriangle size={11} className="shrink-0 mt-0.5" />
                        <span>{w.message}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </div>

          {/* CTA */}
          {report.summary.ready > 0 && (
            <div className="flex justify-end">
              <Link to="/export" className="btn-primary">
                <ShieldCheck size={14} /> Export {report.summary.ready} Ready Files →
              </Link>
            </div>
          )}
        </>
      )}
    </div>
  );
}
