import React from 'react';
import clsx from 'clsx';

export default function ProgressBar({ value = 0, max = 100, label, size = 'md', color = 'brand', className }) {
  const pct = Math.min(100, Math.max(0, (value / max) * 100));

  const heights = { xs: 'h-1', sm: 'h-1.5', md: 'h-2', lg: 'h-3' };
  const gradients = {
    brand: 'linear-gradient(90deg, #0ea5e9, #8b5cf6)',
    emerald: 'linear-gradient(90deg, #10b981, #34d399)',
    amber: 'linear-gradient(90deg, #f59e0b, #fbbf24)',
    red: 'linear-gradient(90deg, #ef4444, #f87171)',
  };

  return (
    <div className={className}>
      {label && (
        <div className="flex justify-between items-center mb-1.5">
          <span className="text-xs text-slate-400">{label}</span>
          <span className="text-xs font-mono text-slate-300">{Math.round(pct)}%</span>
        </div>
      )}
      <div className={clsx('w-full rounded-full overflow-hidden', heights[size] || heights.md)} style={{ background: 'rgba(255,255,255,0.08)' }}>
        <div
          className="h-full rounded-full transition-all duration-500"
          style={{ width: `${pct}%`, background: gradients[color] || gradients.brand }}
        />
      </div>
    </div>
  );
}
