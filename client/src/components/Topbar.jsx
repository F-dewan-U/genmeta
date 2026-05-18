import React from 'react';
import { useLocation, Link } from 'react-router-dom';
import { Moon, Sun, Bell, HelpCircle } from 'lucide-react';
import { useApp } from '../App.jsx';

const PAGE_TITLES = {
  '/dashboard': { title: 'Dashboard', sub: 'Overview & analytics' },
  '/upload': { title: 'Upload Files', sub: 'Drag & drop to start' },
  '/generate': { title: 'AI Metadata Generator', sub: 'Generate marketplace-ready metadata' },
  '/metadata': { title: 'Metadata Table', sub: 'Edit & manage metadata' },
  '/export': { title: 'CSV Export Center', sub: 'Export for any platform' },
  '/validation': { title: 'Validation Report', sub: 'Quality check before export' },
  '/history': { title: 'History', sub: 'Previous batches & exports' },
  '/settings': { title: 'AI Settings', sub: 'Configure AI providers & API keys' },
};

export default function Topbar() {
  const { darkMode, setDarkMode, activeBatchId } = useApp();
  const location = useLocation();
  const page = PAGE_TITLES[location.pathname] || { title: 'GenMeta', sub: '' };

  return (
    <header
      className="shrink-0 flex items-center justify-between px-6 py-4 border-b"
      style={{
        background: 'rgba(8, 13, 26, 0.8)',
        borderColor: 'rgba(255,255,255,0.07)',
        backdropFilter: 'blur(12px)',
      }}
    >
      <div>
        <h1 className="text-lg font-display font-bold text-white">{page.title}</h1>
        <p className="text-xs text-slate-500 mt-0.5">{page.sub}</p>
      </div>

      <div className="flex items-center gap-2">
        {activeBatchId && (
          <div className="badge-info text-xs mr-2">
            <span className="w-1.5 h-1.5 rounded-full bg-brand-400 animate-pulse" />
            Batch active
          </div>
        )}

        <button
          onClick={() => setDarkMode(!darkMode)}
          className="btn-icon"
          title="Toggle theme"
        >
          {darkMode ? <Sun size={16} /> : <Moon size={16} />}
        </button>

        <Link to="/settings" className="btn-secondary text-xs py-1.5 px-3">
          Settings
        </Link>
      </div>
    </header>
  );
}
