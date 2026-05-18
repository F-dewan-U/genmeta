// ─── Platform Definitions ─────────────────────────────────────────────
export const PLATFORMS = [
  { id: 'adobe_stock', name: 'Adobe Stock', icon: '🅰️', color: 'red' },
  { id: 'shutterstock_photo', name: 'Shutterstock Photo', icon: '📷', color: 'orange' },
  { id: 'shutterstock_video', name: 'Shutterstock Video', icon: '🎬', color: 'orange' },
  { id: 'dreamstime_photo', name: 'Dreamstime Photo', icon: '🌙', color: 'blue' },
  { id: 'dreamstime_video', name: 'Dreamstime Video', icon: '🎥', color: 'blue' },
  { id: '123rf', name: '123RF', icon: '1️⃣', color: 'green' },
  { id: 'vecteezy', name: 'Vecteezy', icon: '✏️', color: 'teal' },
  { id: 'pond5', name: 'Pond5 / General', icon: '🎵', color: 'purple' },
];

export const STATUS_COLORS = {
  ready: 'emerald',
  warning: 'amber',
  error: 'red',
  pending: 'slate',
  processing: 'brand',
  done: 'emerald',
};

export const FILE_TYPES = {
  image: { label: 'Image', icon: '🖼️', color: 'blue' },
  video: { label: 'Video', icon: '🎬', color: 'purple' },
  vector: { label: 'Vector', icon: '✏️', color: 'teal' },
};

// ─── Helpers ──────────────────────────────────────────────────────────
export function formatBytes(bytes) {
  if (!bytes) return '0 B';
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(1024));
  return `${(bytes / Math.pow(1024, i)).toFixed(1)} ${sizes[i]}`;
}

export function formatDate(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleDateString(undefined, {
    month: 'short', day: 'numeric', year: 'numeric',
    hour: '2-digit', minute: '2-digit',
  });
}

export function truncate(str, max = 60) {
  if (!str) return '';
  return str.length > max ? str.substring(0, max) + '…' : str;
}

export function getStatusBadgeClass(status) {
  switch (status) {
    case 'ready': case 'done': return 'badge-ready';
    case 'warning': return 'badge-warning';
    case 'error': return 'badge-error';
    case 'processing': return 'badge-info';
    default: return 'badge-gray';
  }
}

export function copyToClipboard(text) {
  return navigator.clipboard.writeText(text);
}

export const CATEGORIES = [
  'Animals', 'Architecture', 'Business', 'Nature', 'People',
  'Technology', 'Travel', 'Food', 'Sports', 'Abstract',
  'Fashion', 'Industry', 'Science', 'Transport', 'Lifestyle',
  'Art', 'Education', 'Health', 'Environment', 'Objects',
];
