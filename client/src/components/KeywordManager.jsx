import React, { useState } from 'react';
import { X, Plus, ArrowUp, ArrowDown, AlertTriangle } from 'lucide-react';
import clsx from 'clsx';

const SPAM_WORDS = ['beautiful', 'amazing', 'stunning', 'gorgeous', 'breathtaking', 'perfect', 'best', 'awesome', 'wonderful', 'incredible', 'fantastic', 'excellent'];
const TRADEMARK_WORDS = ['photoshop', 'instagram', 'facebook', 'twitter', 'google', 'apple', 'microsoft', 'amazon', 'netflix', 'youtube', 'tiktok', 'nike', 'adidas'];

export default function KeywordManager({ keywords = [], onChange, maxKeywords = 49 }) {
  const [newKw, setNewKw] = useState('');

  const add = () => {
    const kw = newKw.trim().toLowerCase();
    if (!kw || keywords.includes(kw) || keywords.length >= maxKeywords) return;
    onChange([...keywords, kw]);
    setNewKw('');
  };

  const remove = (idx) => onChange(keywords.filter((_, i) => i !== idx));

  const moveUp = (idx) => {
    if (idx === 0) return;
    const arr = [...keywords];
    [arr[idx - 1], arr[idx]] = [arr[idx], arr[idx - 1]];
    onChange(arr);
  };

  const moveDown = (idx) => {
    if (idx === keywords.length - 1) return;
    const arr = [...keywords];
    [arr[idx], arr[idx + 1]] = [arr[idx + 1], arr[idx]];
    onChange(arr);
  };

  const removeDuplicates = () => {
    const seen = new Set();
    onChange(keywords.filter(kw => {
      const k = kw.toLowerCase();
      if (seen.has(k)) return false;
      seen.add(k); return true;
    }));
  };

  const removeSpam = () => onChange(keywords.filter(kw => !SPAM_WORDS.includes(kw.toLowerCase())));
  const removeTrademark = () => onChange(keywords.filter(kw => !TRADEMARK_WORDS.some(tm => kw.toLowerCase().includes(tm))));

  const spamCount = keywords.filter(kw => SPAM_WORDS.includes(kw.toLowerCase())).length;
  const tmCount = keywords.filter(kw => TRADEMARK_WORDS.some(tm => kw.toLowerCase().includes(tm))).length;
  const dupCount = keywords.length - new Set(keywords.map(k => k.toLowerCase())).size;

  return (
    <div className="space-y-3">
      {/* Stats row */}
      <div className="flex items-center gap-3 flex-wrap">
        <span className={clsx('text-xs font-mono px-2 py-1 rounded-lg',
          keywords.length < 10 ? 'bg-amber-500/15 text-amber-400' :
          keywords.length > 49 ? 'bg-red-500/15 text-red-400' :
          'bg-emerald-500/15 text-emerald-400'
        )}>
          {keywords.length}/{maxKeywords} keywords
        </span>
        {dupCount > 0 && (
          <button onClick={removeDuplicates} className="text-xs text-amber-400 hover:text-amber-300 underline">
            {dupCount} duplicates — remove
          </button>
        )}
        {spamCount > 0 && (
          <button onClick={removeSpam} className="text-xs text-amber-400 hover:text-amber-300 underline">
            {spamCount} spam words — remove
          </button>
        )}
        {tmCount > 0 && (
          <button onClick={removeTrademark} className="text-xs text-red-400 hover:text-red-300 underline flex items-center gap-1">
            <AlertTriangle size={11} /> {tmCount} trademark — remove
          </button>
        )}
      </div>

      {/* Keyword chips */}
      <div className="flex flex-wrap gap-1.5 max-h-48 overflow-y-auto p-3 rounded-xl bg-white/3 border border-white/8">
        {keywords.length === 0 && (
          <span className="text-xs text-slate-500 italic">No keywords yet</span>
        )}
        {keywords.map((kw, idx) => {
          const isSpam = SPAM_WORDS.includes(kw.toLowerCase());
          const isTm = TRADEMARK_WORDS.some(tm => kw.toLowerCase().includes(tm));
          return (
            <span
              key={idx}
              className={clsx(
                'group inline-flex items-center gap-1 px-2 py-0.5 rounded-lg text-xs font-mono transition-all',
                idx < 10 ? 'bg-brand-500/20 text-brand-300 border border-brand-500/30' :
                isSpam ? 'bg-amber-500/15 text-amber-400 border border-amber-500/25' :
                isTm ? 'bg-red-500/15 text-red-400 border border-red-500/25' :
                'bg-white/6 text-slate-300 border border-white/10'
              )}
            >
              <button onClick={() => moveUp(idx)} className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-white transition-opacity">
                <ArrowUp size={9} />
              </button>
              {idx < 10 && <span className="text-[9px] opacity-50">{idx + 1}.</span>}
              {kw}
              <button onClick={() => moveDown(idx)} className="opacity-0 group-hover:opacity-100 text-slate-400 hover:text-white transition-opacity">
                <ArrowDown size={9} />
              </button>
              <button onClick={() => remove(idx)} className="opacity-0 group-hover:opacity-60 hover:!opacity-100 text-red-400 transition-opacity ml-0.5">
                <X size={9} />
              </button>
            </span>
          );
        })}
      </div>

      {/* Add keyword */}
      <div className="flex gap-2">
        <input
          value={newKw}
          onChange={e => setNewKw(e.target.value)}
          onKeyDown={e => e.key === 'Enter' && add()}
          placeholder="Add keyword..."
          className="input-field flex-1 text-xs py-2"
          maxLength={60}
        />
        <button onClick={add} disabled={!newKw.trim() || keywords.length >= maxKeywords} className="btn-secondary text-xs py-2 px-3">
          <Plus size={14} /> Add
        </button>
      </div>
    </div>
  );
}
