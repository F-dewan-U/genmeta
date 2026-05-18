import React, { useState, useEffect } from 'react';
import { X, Save, RotateCcw, Copy, Check } from 'lucide-react';
import KeywordManager from './KeywordManager.jsx';
import { updateMetadata } from '../lib/api.js';
import { CATEGORIES, copyToClipboard } from '../lib/constants.js';

export default function MetadataEditor({ file, onClose, onSaved }) {
  const [form, setForm] = useState({
    title: '', description: '', keywords: [], category: '', editorial: false, commercial: true,
  });
  const [saving, setSaving] = useState(false);
  const [copied, setCopied] = useState(null);

  useEffect(() => {
    if (file) {
      setForm({
        title: file.title || '',
        description: file.description || '',
        keywords: Array.isArray(file.keywords) ? file.keywords : [],
        category: file.category || '',
        editorial: !!file.editorial,
        commercial: file.commercial !== false,
      });
    }
  }, [file]);

  if (!file) return null;

  const handleSave = async () => {
    setSaving(true);
    try {
      await updateMetadata(file.id, form);
      onSaved?.({ ...file, ...form });
      onClose?.();
    } catch (e) {
      alert('Save failed: ' + e.message);
    } finally {
      setSaving(false);
    }
  };

  const handleCopy = async (field, value) => {
    await copyToClipboard(value);
    setCopied(field);
    setTimeout(() => setCopied(null), 1500);
  };

  const titleLen = form.title.length;
  const descLen = form.description.length;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4" style={{ background: 'rgba(0,0,0,0.7)', backdropFilter: 'blur(8px)' }}>
      <div className="glass-card w-full max-w-2xl max-h-[90vh] flex flex-col animate-slide-up">
        {/* Header */}
        <div className="flex items-center justify-between px-6 py-4 border-b" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
          <div>
            <h2 className="font-display font-semibold text-white">Edit Metadata</h2>
            <p className="text-xs text-slate-500 mt-0.5 font-mono truncate">{file.clean_filename || file.original_name}</p>
          </div>
          <button onClick={onClose} className="btn-icon"><X size={16} /></button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto px-6 py-5 space-y-5">
          {/* Title */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="section-label">Title</label>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-mono ${titleLen > 200 ? 'text-red-400' : titleLen > 150 ? 'text-amber-400' : 'text-slate-500'}`}>
                  {titleLen}/200
                </span>
                <button onClick={() => handleCopy('title', form.title)} className="btn-ghost text-xs py-0.5 px-2">
                  {copied === 'title' ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />} Copy
                </button>
              </div>
            </div>
            <input
              value={form.title}
              onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
              className="input-field"
              placeholder="Natural descriptive title..."
              maxLength={220}
            />
            {titleLen > 80 && (
              <p className="text-[11px] text-amber-400 mt-1">⚠ Dreamstime requires titles under 80 characters</p>
            )}
          </div>

          {/* Description */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="section-label">Description</label>
              <div className="flex items-center gap-2">
                <span className={`text-xs font-mono ${descLen > 2000 ? 'text-red-400' : 'text-slate-500'}`}>{descLen}</span>
                <button onClick={() => handleCopy('desc', form.description)} className="btn-ghost text-xs py-0.5 px-2">
                  {copied === 'desc' ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />} Copy
                </button>
              </div>
            </div>
            <textarea
              value={form.description}
              onChange={e => setForm(f => ({ ...f, description: e.target.value }))}
              className="textarea-field"
              rows={4}
              placeholder="Natural paragraph description..."
            />
          </div>

          {/* Keywords */}
          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label className="section-label">Keywords</label>
              <button onClick={() => handleCopy('kw', form.keywords.join(', '))} className="btn-ghost text-xs py-0.5 px-2">
                {copied === 'kw' ? <Check size={11} className="text-emerald-400" /> : <Copy size={11} />} Copy all
              </button>
            </div>
            <KeywordManager
              keywords={form.keywords}
              onChange={kws => setForm(f => ({ ...f, keywords: kws }))}
            />
          </div>

          {/* Category + Editorial */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <label className="section-label mb-1.5 block">Category</label>
              <select
                value={form.category}
                onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                className="input-field"
              >
                <option value="">— Select category —</option>
                {CATEGORIES.map(c => <option key={c} value={c}>{c}</option>)}
              </select>
            </div>
            <div>
              <label className="section-label mb-1.5 block">Usage Type</label>
              <div className="flex gap-2">
                <button
                  onClick={() => setForm(f => ({ ...f, commercial: true, editorial: false }))}
                  className={`flex-1 py-2 rounded-xl text-xs font-display font-medium border transition-all ${form.commercial && !form.editorial ? 'bg-emerald-500/20 border-emerald-500/40 text-emerald-300' : 'border-white/10 text-slate-400 hover:text-white'}`}
                >
                  Commercial
                </button>
                <button
                  onClick={() => setForm(f => ({ ...f, editorial: true, commercial: false }))}
                  className={`flex-1 py-2 rounded-xl text-xs font-display font-medium border transition-all ${form.editorial ? 'bg-amber-500/20 border-amber-500/40 text-amber-300' : 'border-white/10 text-slate-400 hover:text-white'}`}
                >
                  Editorial
                </button>
              </div>
            </div>
          </div>

          {/* Editorial warning */}
          {!form.editorial && (
            <div className="p-3 rounded-xl bg-amber-500/8 border border-amber-500/20">
              <p className="text-xs text-amber-300">⚠ AI suggestion only. Please verify release/editorial requirements before submission.</p>
            </div>
          )}
        </div>

        {/* Footer */}
        <div className="flex items-center justify-between px-6 py-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.08)' }}>
          <button onClick={onClose} className="btn-secondary">Cancel</button>
          <button onClick={handleSave} disabled={saving} className="btn-primary">
            {saving ? <><span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />Saving…</> : <><Save size={14} />Save Changes</>}
          </button>
        </div>
      </div>
    </div>
  );
}
