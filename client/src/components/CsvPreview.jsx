import React from 'react';
import { Table } from 'lucide-react';

export default function CsvPreview({ headers = [], requiredFields = [], name, maxKeywords, maxTitleLength }) {
  if (!headers.length) return null;
  return (
    <div className="glass-card p-4 space-y-3">
      <div className="flex items-center gap-2">
        <Table size={14} className="text-brand-400" />
        <span className="text-sm font-display font-semibold text-white">{name} — CSV Format</span>
      </div>
      <div className="overflow-x-auto">
        <table className="text-xs font-mono">
          <thead>
            <tr>
              {headers.map(h => (
                <th
                  key={h}
                  className={`px-3 py-2 text-left border-b border-white/8 whitespace-nowrap ${requiredFields.includes(h) ? 'text-brand-400' : 'text-slate-400'}`}
                >
                  {h}
                  {requiredFields.includes(h) && <span className="ml-1 text-red-400">*</span>}
                </th>
              ))}
            </tr>
          </thead>
          <tbody>
            <tr>
              {headers.map(h => (
                <td key={h} className="px-3 py-1.5 text-slate-600 italic whitespace-nowrap border-b border-white/4">
                  {getPlaceholder(h)}
                </td>
              ))}
            </tr>
          </tbody>
        </table>
      </div>
      <div className="flex flex-wrap gap-3 text-[11px] text-slate-500">
        {maxKeywords && <span>Max keywords: <span className="text-slate-300">{maxKeywords}</span></span>}
        {maxTitleLength && <span>Max title: <span className="text-slate-300">{maxTitleLength} chars</span></span>}
        <span className="text-red-400">* Required fields</span>
      </div>
    </div>
  );
}

function getPlaceholder(header) {
  const map = {
    Filename: 'photo_001.jpg',
    'Video Name': 'video_001.mp4',
    Title: 'Natural descriptive title here',
    Description: 'Natural paragraph description...',
    Keywords: 'keyword1, keyword2, keyword3',
    keywords: 'keyword1, keyword2, keyword3',
    Category: 'Nature',
    Categories: 'Nature',
    Editorial: 'no',
    Releases: '',
    country: '',
    oldfilename: 'original.jpg',
    '123rf_filename': 'clean_name.jpg',
    'Category 1': 'Nature',
    'Category 2': '',
    'Category 3': '',
    'W-EL': '',
    'SR-EL': '',
    'SR-Price': '',
    'MR doc Ids': '',
    'Pr Docs': '',
  };
  return map[header] || '—';
}
