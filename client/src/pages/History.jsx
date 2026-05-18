import React, { useState, useEffect } from 'react';
import { History as HistoryIcon, Files, ChevronRight, Download } from 'lucide-react';
import { getBatches, getBatch } from '../lib/api.js';
import { useApp } from '../App.jsx';
import { formatDate } from '../lib/constants.js';
import ProgressBar from '../components/ProgressBar.jsx';
import { useNavigate } from 'react-router-dom';

export default function History() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const { setActiveBatchId } = useApp();
  const navigate = useNavigate();

  useEffect(() => {
    getBatches().then(r => setBatches(r.data.batches || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const loadBatch = (batchId) => {
    setActiveBatchId(batchId);
    navigate('/metadata');
  };

  if (loading) return (
    <div className="flex items-center justify-center h-40">
      <div className="w-6 h-6 border-2 border-brand-400/30 border-t-brand-400 rounded-full animate-spin" />
    </div>
  );

  return (
    <div className="space-y-4 animate-fade-in max-w-3xl">
      <div className="section-label">Batch History ({batches.length})</div>

      {batches.length === 0 ? (
        <div className="glass-card p-12 text-center">
          <HistoryIcon size={32} className="text-slate-600 mx-auto mb-3" />
          <p className="text-slate-400 font-display font-medium">No history yet</p>
          <p className="text-sm text-slate-600 mt-1">Your batches will appear here</p>
        </div>
      ) : (
        <div className="space-y-3">
          {batches.map(batch => {
            const pct = batch.total_files > 0 ? (batch.done_files / batch.total_files) * 100 : 0;
            return (
              <div key={batch.id} className="glass-card-hover p-5 cursor-pointer" onClick={() => loadBatch(batch.id)}>
                <div className="flex items-start justify-between gap-4">
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <Files size={14} className="text-brand-400 shrink-0" />
                      <span className="font-display font-semibold text-white truncate">{batch.name}</span>
                    </div>
                    <div className="text-xs text-slate-500 mb-3">{formatDate(batch.created_at)}</div>
                    <ProgressBar value={pct} size="xs" />
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-lg font-display font-bold text-white">{batch.total_files}</div>
                    <div className="text-xs text-slate-500">files</div>
                    <div className={`text-xs mt-1 font-mono ${batch.done_files === batch.total_files ? 'text-emerald-400' : 'text-amber-400'}`}>
                      {batch.done_files}/{batch.total_files} done
                    </div>
                  </div>
                  <ChevronRight size={16} className="text-slate-600 shrink-0 mt-1" />
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}
