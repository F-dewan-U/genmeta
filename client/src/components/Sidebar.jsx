import React from 'react';
import { NavLink } from 'react-router-dom';
import {
  LayoutDashboard, Upload, Sparkles, Table2, Download,
  Settings, ShieldCheck, History, ChevronLeft, Zap
} from 'lucide-react';
import { useApp } from '../App.jsx';
import clsx from 'clsx';

const NAV_ITEMS = [
  { path: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
  { path: '/upload', label: 'Upload Files', icon: Upload },
  { path: '/generate', label: 'AI Generator', icon: Sparkles },
  { path: '/metadata', label: 'Metadata Table', icon: Table2 },
  { path: '/export', label: 'CSV Export', icon: Download },
  { path: '/validation', label: 'Validation', icon: ShieldCheck },
  { path: '/history', label: 'History', icon: History },
  { path: '/settings', label: 'AI Settings', icon: Settings },
];

export default function Sidebar() {
  const { sidebarOpen, setSidebarOpen } = useApp();

  return (
    <aside
      className={clsx(
        'flex flex-col h-full transition-all duration-300 shrink-0 z-20',
        'border-r',
        sidebarOpen ? 'w-60' : 'w-16',
      )}
      style={{
        background: 'rgba(8, 13, 26, 0.95)',
        borderColor: 'rgba(255,255,255,0.07)',
      }}
    >
      {/* ── Logo ──────────────────────────────────────── */}
      <div className="flex items-center gap-3 px-4 py-5 border-b" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
        <div className="w-8 h-8 rounded-lg bg-gradient-to-br from-brand-500 to-accent-500 flex items-center justify-center shrink-0 shadow-lg">
          <Zap size={16} className="text-white" />
        </div>
        {sidebarOpen && (
          <div className="min-w-0">
            <div className="font-display font-bold text-sm text-white tracking-tight">GenMeta</div>
            <div className="text-[10px] font-mono text-slate-500 tracking-widest uppercase">CSV Pro</div>
          </div>
        )}
        <button
          onClick={() => setSidebarOpen(!sidebarOpen)}
          className="ml-auto p-1 rounded-lg text-slate-500 hover:text-white hover:bg-white/8 transition-all"
        >
          <ChevronLeft size={14} className={clsx('transition-transform', !sidebarOpen && 'rotate-180')} />
        </button>
      </div>

      {/* ── Navigation ────────────────────────────────── */}
      <nav className="flex-1 px-2 py-4 space-y-1 overflow-y-auto">
        {!sidebarOpen && <div className="section-label text-center text-[8px] mb-3">MENU</div>}
        {sidebarOpen && <div className="section-label px-2 mb-3">Navigation</div>}

        {NAV_ITEMS.map(({ path, label, icon: Icon }) => (
          <NavLink
            key={path}
            to={path}
            className={({ isActive }) =>
              clsx(
                'flex items-center gap-3 rounded-xl transition-all duration-200 cursor-pointer',
                sidebarOpen ? 'px-3 py-2.5' : 'px-2 py-2.5 justify-center',
                isActive
                  ? 'text-white bg-brand-500/12 border-l-2 border-brand-500'
                  : 'text-slate-400 hover:text-white hover:bg-white/5',
              )
            }
            title={!sidebarOpen ? label : undefined}
          >
            {({ isActive }) => (
              <>
                <Icon size={16} className={isActive ? 'text-brand-400' : ''} />
                {sidebarOpen && (
                  <span className="text-sm font-display font-medium">{label}</span>
                )}
              </>
            )}
          </NavLink>
        ))}
      </nav>

      {/* ── Footer ────────────────────────────────────── */}
      {sidebarOpen && (
        <div className="p-4 border-t" style={{ borderColor: 'rgba(255,255,255,0.07)' }}>
          <div className="glass-card p-3">
            <div className="text-xs font-display font-semibold text-brand-400 mb-1">GenMeta CSV Pro</div>
            <div className="text-[11px] text-slate-500">v1.0.0 — AI Stock Metadata Generator</div>
          </div>
        </div>
      )}
    </aside>
  );
}
