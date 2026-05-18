import React, { useState, useEffect } from 'react';
import { Key, Check, X, Loader, Eye, EyeOff, Save, ChevronDown, ChevronUp } from 'lucide-react';
import { getProviders, testApiKey } from '../lib/api.js';

const PROVIDER_META = {
  gemini: { label: 'Google Gemini', icon: '🌟', keyLabels: ['API Key 1 (Primary)', 'API Key 2 (Fallback)', 'API Key 3 (Last resort)'], keyCount: 3, color: 'blue' },
  grok: { label: 'Grok (xAI)', icon: '𝕏', keyLabels: ['API Key'], keyCount: 1, color: 'white' },
  mistral: { label: 'Mistral AI', icon: '🌀', keyLabels: ['API Key'], keyCount: 1, color: 'purple' },
  openrouter: { label: 'OpenRouter', icon: '🔀', keyLabels: ['API Key'], keyCount: 1, color: 'green' },
};

export default function AISettings() {
  const [providers, setProviders] = useState([]);
  const [keys, setKeys] = useState({});
  const [visible, setVisible] = useState({});
  const [testing, setTesting] = useState({});
  const [testResults, setTestResults] = useState({});
  const [expanded, setExpanded] = useState({ gemini: true });

  useEffect(() => {
    getProviders().then(r => setProviders(r.data.providers || [])).catch(() => {});
    // Load keys from localStorage (client-side only — server env vars take precedence for actual calls)
    try {
      const saved = JSON.parse(localStorage.getItem('genmeta_keys') || '{}');
      setKeys(saved);
    } catch {}
  }, []);

  const handleKeyChange = (provider, idx, value) => {
    setKeys(prev => {
      const arr = [...(prev[provider] || [])];
      arr[idx] = value;
      return { ...prev, [provider]: arr };
    });
  };

  const handleTest = async (provider, keyIdx = 0) => {
    const testKey = (keys[provider] || [])[keyIdx] || '';
    if (!testKey.trim()) {
      alert('Enter an API key first');
      return;
    }
    const tId = `${provider}-${keyIdx}`;
    setTesting(p => ({ ...p, [tId]: true }));
    try {
      const r = await testApiKey(provider, testKey.trim());
      setTestResults(p => ({ ...p, [tId]: r.data }));
    } catch (e) {
      setTestResults(p => ({ ...p, [tId]: { ok: false, error: e.message } }));
    } finally {
      setTesting(p => ({ ...p, [tId]: false }));
    }
  };

  const toggleVisible = (id) => setVisible(p => ({ ...p, [id]: !p[id] }));
  const toggleExpanded = (id) => setExpanded(p => ({ ...p, [id]: !p[id] }));

  const saveKeys = () => {
    localStorage.setItem('genmeta_keys', JSON.stringify(keys));
    alert('Settings saved locally.\n\nNote: For production, add API keys to your .env file — that is the secure method.');
  };

  return (
    <div className="space-y-6 animate-fade-in max-w-2xl">
      {/* Info banner */}
      <div className="glass-card p-4 border border-brand-500/25 bg-brand-500/5">
        <div className="flex gap-3">
          <Key size={16} className="text-brand-400 shrink-0 mt-0.5" />
          <div>
            <div className="font-display font-semibold text-white text-sm mb-1">Secure API Key Setup</div>
            <p className="text-xs text-slate-400 leading-relaxed">
              Add your API keys to the <code className="px-1.5 py-0.5 rounded bg-white/8 font-mono text-brand-300">.env</code> file for secure server-side storage.
              Keys in .env are never exposed to the browser. The fallback chain runs:
              <span className="text-slate-300"> Gemini Key 1 → Key 2 → Key 3 → Grok → Mistral → OpenRouter.</span>
            </p>
          </div>
        </div>
      </div>

      {/* Fallback Order */}
      <div className="glass-card p-5">
        <div className="section-label mb-4">AI Fallback Chain</div>
        <div className="flex items-center gap-2 flex-wrap">
          {['gemini', 'grok', 'mistral', 'openrouter'].map((id, i, arr) => {
            const meta = PROVIDER_META[id];
            const isConfigured = (keys[id] || []).some(k => k?.trim());
            return (
              <React.Fragment key={id}>
                <div className={`flex items-center gap-2 px-3 py-2 rounded-xl border text-sm ${
                  isConfigured ? 'border-emerald-500/30 bg-emerald-500/10 text-emerald-300' : 'border-white/8 bg-white/3 text-slate-500'
                }`}>
                  <span>{meta.icon}</span>
                  <span className="font-display font-medium">{meta.label}</span>
                  {isConfigured ? <Check size={12} className="text-emerald-400" /> : <X size={12} className="text-slate-600" />}
                </div>
                {i < arr.length - 1 && <span className="text-slate-600 text-xs">→</span>}
              </React.Fragment>
            );
          })}
        </div>
      </div>

      {/* Provider Cards */}
      {Object.entries(PROVIDER_META).map(([id, meta]) => {
        const isExp = expanded[id];
        const provInfo = providers.find(p => p.id === id);

        return (
          <div key={id} className="glass-card overflow-hidden">
            <button
              onClick={() => toggleExpanded(id)}
              className="w-full flex items-center justify-between px-5 py-4 hover:bg-white/3 transition-colors"
            >
              <div className="flex items-center gap-3">
                <span className="text-xl">{meta.icon}</span>
                <div className="text-left">
                  <div className="font-display font-semibold text-white">{meta.label}</div>
                  <div className="text-xs text-slate-500 mt-0.5">
                    {provInfo?.hasKeys ? '✓ Configured via .env' : 'Not configured'}
                    {' · '}Priority {provInfo?.priority || '—'}
                  </div>
                </div>
              </div>
              <div className="flex items-center gap-2">
                {provInfo?.hasKeys && <span className="badge-ready text-[10px]">Active</span>}
                {isExp ? <ChevronUp size={16} className="text-slate-400" /> : <ChevronDown size={16} className="text-slate-400" />}
              </div>
            </button>

            {isExp && (
              <div className="px-5 pb-5 space-y-3 border-t border-white/6">
                <div className="mt-4 p-3 rounded-xl bg-white/3 text-xs text-slate-400 font-mono">
                  # Add to your .env file:<br />
                  {id === 'gemini' ? (
                    <>GEMINI_API_KEY_1=your_key_here<br />GEMINI_API_KEY_2=your_key_here<br />GEMINI_API_KEY_3=your_key_here</>
                  ) : id === 'grok' ? 'GROK_API_KEY=your_key_here'
                  : id === 'mistral' ? 'MISTRAL_API_KEY=your_key_here'
                  : 'OPENROUTER_API_KEY=your_key_here'}
                </div>

                {meta.keyLabels.map((label, idx) => {
                  const tId = `${id}-${idx}`;
                  const testRes = testResults[tId];
                  const isVis = visible[tId];
                  const keyVal = (keys[id] || [])[idx] || '';

                  return (
                    <div key={idx} className="space-y-1">
                      <label className="section-label">{label}</label>
                      <div className="flex gap-2">
                        <div className="relative flex-1">
                          <input
                            type={isVis ? 'text' : 'password'}
                            value={keyVal}
                            onChange={e => handleKeyChange(id, idx, e.target.value)}
                            placeholder={`sk-... or AIza...`}
                            className="input-field pr-9 font-mono text-xs"
                          />
                          <button
                            onClick={() => toggleVisible(tId)}
                            className="absolute right-2 top-1/2 -translate-y-1/2 text-slate-500 hover:text-white"
                          >
                            {isVis ? <EyeOff size={13} /> : <Eye size={13} />}
                          </button>
                        </div>
                        <button
                          onClick={() => handleTest(id, idx)}
                          disabled={testing[tId]}
                          className="btn-secondary text-xs px-3 py-2 shrink-0"
                        >
                          {testing[tId] ? <Loader size={12} className="animate-spin" /> : 'Test'}
                        </button>
                      </div>
                      {testRes && (
                        <div className={`flex items-center gap-1.5 text-xs mt-1 ${testRes.ok ? 'text-emerald-400' : 'text-red-400'}`}>
                          {testRes.ok ? <Check size={11} /> : <X size={11} />}
                          {testRes.ok ? 'Connection successful!' : testRes.error}
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        );
      })}

      <div className="flex justify-end">
        <button onClick={saveKeys} className="btn-primary">
          <Save size={14} /> Save Settings
        </button>
      </div>
    </div>
  );
}
