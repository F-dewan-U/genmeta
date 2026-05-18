import React from 'react';
import { AlertTriangle, XCircle, CheckCircle, Info } from 'lucide-react';
import clsx from 'clsx';

const CONFIG = {
  error: { cls: 'badge-error', Icon: XCircle },
  warning: { cls: 'badge-warning', Icon: AlertTriangle },
  ready: { cls: 'badge-ready', Icon: CheckCircle },
  info: { cls: 'badge-info', Icon: Info },
  gray: { cls: 'badge-gray', Icon: Info },
};

export default function WarningBadge({ type = 'info', children, className }) {
  const { cls, Icon } = CONFIG[type] || CONFIG.info;
  return (
    <span className={clsx(cls, className)}>
      <Icon size={11} />
      {children}
    </span>
  );
}

export function ValidationSummary({ errors = [], warnings = [] }) {
  if (!errors.length && !warnings.length) return null;
  return (
    <div className="space-y-1">
      {errors.map((e, i) => (
        <WarningBadge key={i} type="error">{typeof e === 'string' ? e : e.message}</WarningBadge>
      ))}
      {warnings.map((w, i) => (
        <WarningBadge key={i} type="warning">{typeof w === 'string' ? w : w.message}</WarningBadge>
      ))}
    </div>
  );
}
