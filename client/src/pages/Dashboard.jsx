import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Upload, Sparkles, Download, ShieldCheck, Files, CheckCircle, AlertTriangle, Clock } from 'lucide-react';
import { getBatches } from '../lib/api.js';
import { formatDate, formatBytes } from '../lib/constants.js';
import ProgressBar from '../components/ProgressBar.jsx';
import { useApp } from '../App.jsx';

const QUICK_ACTIONS = [
  { to: '/upload', icon: Upload, label: 'Upload Files', sub: 'Start a new batch', color: 'brand' },
  { to: '/generate', icon: Sparkles, label: 'AI Generator', sub: 'Generate metadata', color: 'accent' },
  { to: '/export', icon: Download, label: 'CSV Export', sub: 'Export for platforms', color: 'emerald' },
  { to: '/validation', icon: ShieldCheck, label: 'Validate', sub: 'Check before export', color: 'amber' },
];

export default function Dashboard() {
  const [batches, setBatches] = useState([]);
  const [loading, setLoading] = useState(true);
  const { setActiveBatchId } = useApp();

  useEffect(() => {
    getBatches().then(r => setBatches(r.data.batches || [])).catch(() => {}).finally(() => setLoading(false));
  }, []);

  const totalFiles = batches.reduce((a, b) => a + (b.total_files || 0), 0);
  const doneFiles = batches.reduce((a, b) => a + (b.done_files || 0), 0);

  const stats = [
    { label: 'Total Files', value: totalFiles, icon: Files, color: 'brand' },
    { label: 'Processed', value: doneFiles, icon: CheckCircle, color: 'emerald' },
    { label: 'Batches', value: batches.length, icon: Clock, color: 'accent' },
    { label: 'Pending', value: totalFiles - doneFiles, icon: AlertTriangle, color: 'amber' },
  ];

  return (
    <div className="space-y-8 animate-fade-in">
      {/* Hero */}
      <div className="glass-card p-8 relative overflow-hidden">
        <div className="absolute inset-0 opacity-30 pointer-events-none"
          style={{ background: 'radial-gradient(ellipse at 80% 50%, rgba(14,165,233,0.15) 0%, transparent 60%)' }} />
        <div className="relative">
          <div className="badge-info mb-4">AI-Powered Stock Metadata</div>
          <h2 className="text-3xl font-display font-bold text-white mb-2">
            Welcome to <span className="gradient-text">GenMeta CSV Pro</span>
          </h2>
          <p className="text-slate-400 max-w-xl mb-6">
            Generate marketplace-ready metadata for Adobe Stock, Shutterstock, Dreamstime, 123RF, Vecteezy, and Pond5 using AI vision analysis.
          </p>
          <div className="flex gap-3">
            <Link to="/upload" className="btn-primary">
              <Upload size={16} /> Start Uploading
            </Link>
            <Link to="/settings" className="btn-secondary">
              Configure AI Keys
            </Link>
          </div>
        </div>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        {stats.map(({ label, value, icon: Icon, color }) => (
          <div key={label} className="glass-card-hover p-5">
            <div className={`w-9 h-9 rounded-xl flex items-center justify-center mb-3 ${
              color === 'brand' ? 'bg-brand-500/15' :
              color === 'emerald' ? 'bg-emerald-500/15' :
              color === 'accent' ? 'bg-accent-500/15' :
              'bg-amber-500/15'
            }`}>
              <Icon size={18} className={
                color === 'brand' ? 'text-brand-400' :
                color === 'emerald' ? 'text-emerald-400' :
                color === 'accent' ? 'text-accent-400' :
                'text-amber-400'
              } />
            </div>
            <div className="text-2xl font-display font-bold text-white mb-0.5">{value}</div>
            <div className="text-xs text-slate-400">{label}</div>
          </div>
        ))}
      </div>

      {/* Quick Actions */}
      <div>
        <div className="section-label mb-4">Quick Actions</div>
        <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
          {QUICK_ACTIONS.map(({ to, icon: Icon, label, sub, color }) => (
            <Link key={to} to={to} className="glass-card-hover p-5 flex flex-col gap-3 group">
              <div className={`w-10 h-10 rounded-xl flex items-center justify-center transition-transform group-hover:scale-110 ${
                color === 'brand' ? 'bg-brand-500/20' :
                color === 'accent' ? 'bg-accent-500/20' :
                color === 'emerald' ? 'bg-emerald-500/20' :
                'bg-amber-500/20'
              }`}>
                <Icon size={20} className={
                  color === 'brand' ? 'text-brand-400' :
                  color === 'accent' ? 'text-accent-400' :
                  color === 'emerald' ? 'text-emerald-400' :
                  'text-amber-400'
                } />
              </div>
              <div>
                <div className="font-display font-semibold text-white text-sm">{label}</div>
                <div className="text-xs text-slate-500 mt-0.5">{sub}</div>
              </div>
            </Link>
          ))}
        </div>
      </div>

      {/* Recent Batches */}
      <div>
        <div className="flex items-center justify-between mb-4">
          <div className="section-label">Recent Batches</div>
          <Link to="/history" className="text-xs text-brand-400 hover:text-brand-300">View all →</Link>
        </div>
        {loading ? (
          <div className="glass-card p-8 text-center">
            <div className="w-6 h-6 border-2 border-brand-400/30 border-t-brand-400 rounded-full animate-spin mx-auto mb-2" />
            <p className="text-sm text-slate-500">Loading…</p>
          </div>
        ) : batches.length === 0 ? (
          <div className="glass-card p-10 text-center">
            <Files size={32} className="text-slate-600 mx-auto mb-3" />
            <p className="text-slate-400 font-display font-medium">No batches yet</p>
            <p className="text-sm text-slate-600 mt-1">Upload some files to get started</p>
            <Link to="/upload" className="btn-primary mt-4 inline-flex">
              <Upload size={14} /> Upload Files
            </Link>
          </div>
        ) : (
          <div className="space-y-2">
            {batches.slice(0, 5).map(batch => {
              const pct = batch.total_files > 0 ? (batch.done_files / batch.total_files) * 100 : 0;
              return (
                <div
                  key={batch.id}
                  className="glass-card-hover p-4 flex items-center gap-4 cursor-pointer"
                  onClick={() => setActiveBatchId(batch.id)}
                >
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-3 mb-2">
                      <span className="font-display font-medium text-white text-sm truncate">{batch.name}</span>
                      <span className="text-xs text-slate-500 shrink-0">{formatDate(batch.created_at)}</span>
                    </div>
                    <ProgressBar value={pct} size="xs" />
                  </div>
                  <div className="text-right shrink-0">
                    <div className="text-sm font-mono text-white">{batch.done_files}/{batch.total_files}</div>
                    <div className="text-xs text-slate-500">files done</div>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
}
