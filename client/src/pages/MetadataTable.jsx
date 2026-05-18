import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Search, Filter, Edit2, Copy, Check, RotateCcw, AlertTriangle, CheckCircle, Upload } from 'lucide-react';
import { getBatch, generateSingleMetadata } from '../lib/api.js';
import { useApp } from '../App.jsx';
import MetadataEditor from '../components/MetadataEditor.jsx';
import { truncate, copyToClipboard, getStatusBadgeClass } from '../lib/constants.js';

export default function MetadataTable() {
  const { activeBatchId } = useApp();
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [filter, setFilter] = useState('all');
  const [editFile, setEditFile] = useState(null);
  const [copied, setCopied] = useState(null);
  const [selected, setSelected] = useState(new Set());

  const load = async () => {
    if (!activeBatchId) { setLoading(false); return; }
    try {
      const r = await getBatch(activeBatchId);
      setFiles(r.data.files || []);
    } catch (e) { console.error(e); }
    finally { setLoading(false); }
  };

  useEffect(() => { load(); }, [activeBatchId]);

  const handleCopy = async (id, text) => {
    await copyToClipboard(text);
    setCopied(id);
    setTimeout(() => setCopied(null), 1500);
  };

  const handleRegenerate = async (file) => {
    await generateSingleMetadata(file.id);
    load();
  };

  const handleSaved = (updated) => {
    setFiles(prev => prev.map(f => f.id === updated.id ? { ...f, ...updated } : f));
  };

  const toggleSelect = (id) => {
    setSelected(prev => {
      const s = new Set(prev);
      s.has(id) ? s.delete(id) : s.add(id);
      return s;
    });
  };

  const selectAll = () => setSelected(new Set(filtered.map(f => f.id)));
  const clearSelection = () => setSelected(new Set());

  const filtered = files.filter(f => {
    if (filter === 'done' && f.status !== 'done') return false;
    if (filter === 'error' && f.status !== 'error') return false;
    if (filter === 'pending' && f.status !== 'pending') return false;
    if (search) {
      const q = search.toLowerCase();
      return (f.original_name || '').toLowerCase().includes(q) ||
             (f.title || '').toLowerCase().includes(q);
    }
    return true;
  });

  if (!activeBatchId) return (
    <div className="max-w-lg mx-auto mt-20 text-center space-y-4">
      <Upload size={32} className="text-slate-600 mx-auto" />
      <p className="text-slate-400">Upload files first to see metadata.</p>
      <Link to="/upload" className="btn-primary inline-flex">Upload Files</Link>
    </div>
  );

  return (
    <div className="space-y-4 animate-fade-in">
      {/* Toolbar */}
      <div className="glass-card p-4 flex flex-wrap items-center gap-3">
        <div className="relative flex-1 min-w-48">
          <Search size={14} className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-500" />
          <input
            value={search}
            onChange={e => setSearch(e.target.value)}
            placeholder="Search files or titles…"
            className="input-field pl-8 py-2 text-xs"
          />
        </div>
        <div className="flex gap-1">
          {['all', 'done', 'error', 'pending'].map(f => (
            <button key={f} onClick={() => setFilter(f)}
              className={`px-3 py-1.5 rounded-lg text-xs font-display font-medium transition-all capitalize ${filter === f ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30' : 'text-slate-400 hover:text-white hover:bg-white/5'}`}>
              {f}
            </button>
          ))}
        </div>
        {selected.size > 0 ? (
          <div className="flex items-center gap-2 ml-auto">
            <span className="text-xs text-slate-400">{selected.size} selected</span>
            <button onClick={clearSelection} className="btn-ghost text-xs">Clear</button>
            <Link to="/export" className="btn-primary text-xs py-1.5">Export Selected →</Link>
          </div>
        ) : (
          <button onClick={selectAll} className="btn-ghost text-xs ml-auto">Select all</button>
        )}
      </div>

      {/* Table */}
      <div className="glass-card overflow-hidden">
        <div className="overflow-x-auto">
          <table className="data-table">
            <thead>
              <tr>
                <th className="w-8">
                  <input type="checkbox"
                    checked={selected.size === filtered.length && filtered.length > 0}
                    onChange={() => selected.size === filtered.length ? clearSelection() : selectAll()}
                    className="rounded" />
                </th>
                <th>File</th>
                <th>Title</th>
                <th>Keywords</th>
                <th>Category</th>
                <th>Type</th>
                <th>Status</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr><td colSpan={8} className="text-center py-12 text-slate-500">
                  <div className="w-5 h-5 border-2 border-brand-400/30 border-t-brand-400 rounded-full animate-spin mx-auto mb-2" />
                  Loading…
                </td></tr>
              ) : filtered.length === 0 ? (
                <tr><td colSpan={8} className="text-center py-12 text-slate-500">No files found</td></tr>
              ) : filtered.map(file => {
                const kwArr = Array.isArray(file.keywords) ? file.keywords : [];
                const isSelected = selected.has(file.id);
                return (
                  <tr key={file.id} className={isSelected ? 'bg-brand-500/5' : ''}>
                    <td>
                      <input type="checkbox" checked={isSelected} onChange={() => toggleSelect(file.id)} className="rounded" />
                    </td>
                    <td>
                      <div className="flex items-center gap-2">
                        {file.file_type === 'video' ? '🎬' : file.file_type === 'vector' ? '✏️' : '🖼️'}
                        <span className="text-xs font-mono text-slate-300 max-w-32 truncate" title={file.original_name}>
                          {file.clean_filename || file.original_name}
                        </span>
                      </div>
                    </td>
                    <td>
                      <span className="text-xs text-slate-200 max-w-48 block truncate" title={file.title}>
                        {file.title || <span className="text-slate-600 italic">—</span>}
                      </span>
                    </td>
                    <td>
                      <div className="flex flex-wrap gap-1 max-w-48">
                        {kwArr.slice(0, 4).map((kw, i) => (
                          <span key={i} className="text-[10px] px-1.5 py-0.5 rounded-md bg-brand-500/15 text-brand-300 font-mono">{kw}</span>
                        ))}
                        {kwArr.length > 4 && <span className="text-[10px] text-slate-500">+{kwArr.length - 4}</span>}
                      </div>
                    </td>
                    <td><span className="text-xs text-slate-400">{file.category || '—'}</span></td>
                    <td>
                      {file.editorial ? (
                        <span className="badge-warning text-[10px] py-0.5">Editorial</span>
                      ) : (
                        <span className="badge-ready text-[10px] py-0.5">Commercial</span>
                      )}
                    </td>
                    <td>
                      <span className={getStatusBadgeClass(file.status) + ' text-[10px] py-0.5 capitalize'}>
                        {file.status}
                      </span>
                    </td>
                    <td>
                      <div className="flex items-center gap-1">
                        <button onClick={() => setEditFile(file)} className="btn-icon" title="Edit">
                          <Edit2 size={12} />
                        </button>
                        {file.title && (
                          <button onClick={() => handleCopy(file.id + '-t', file.title)} className="btn-icon" title="Copy title">
                            {copied === file.id + '-t' ? <Check size={12} className="text-emerald-400" /> : <Copy size={12} />}
                          </button>
                        )}
                        <button onClick={() => handleRegenerate(file)} className="btn-icon" title="Re-generate">
                          <RotateCcw size={12} />
                        </button>
                      </div>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
        {filtered.length > 0 && (
          <div className="px-4 py-3 border-t text-xs text-slate-500 flex items-center justify-between" style={{ borderColor: 'rgba(255,255,255,0.06)' }}>
            <span>Showing {filtered.length} of {files.length} files</span>
            <Link to="/export" className="btn-primary text-xs py-1.5">Export CSV →</Link>
          </div>
        )}
      </div>

      {editFile && (
        <MetadataEditor file={editFile} onClose={() => setEditFile(null)} onSaved={handleSaved} />
      )}
    </div>
  );
}
