import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { Download, Package, FileText, Check, Upload, ChevronRight } from 'lucide-react';
import { getPlatforms, exportCsv, exportZip, getBatch } from '../lib/api.js';
import { useApp } from '../App.jsx';
import CsvPreview from '../components/CsvPreview.jsx';

export default function ExportCenter() {
  const { activeBatchId } = useApp();
  const [platforms, setPlatforms] = useState([]);
  const [selectedPlatform, setSelectedPlatform] = useState('adobe_stock');
  const [files, setFiles] = useState([]);
  const [selectedFiles, setSelectedFiles] = useState(new Set());
  const [exporting, setExporting] = useState(false);
  const [exportingZip, setExportingZip] = useState(false);
  const [selectedZipPlatforms, setSelectedZipPlatforms] = useState(new Set());

  useEffect(() => {
    getPlatforms().then(r => {
      const pl = r.data.platforms || [];
      setPlatforms(pl);
      setSelectedZipPlatforms(new Set(pl.map(p => p.id)));
    });
    if (activeBatchId) {
      getBatch(activeBatchId).then(r => {
        const f = (r.data.files || []).filter(f => f.title);
        setFiles(f);
        setSelectedFiles(new Set(f.map(f => f.id)));
      });
    }
  }, [activeBatchId]);

  const currentPlatform = platforms.find(p => p.id === selectedPlatform);
  const readyFiles = files.filter(f => f.title);
  const exportFileIds = selectedFiles.size > 0 ? [...selectedFiles] : undefined;

  const handleExportCsv = async () => {
    if (!activeBatchId) return;
    setExporting(true);
    try {
      await exportCsv(activeBatchId, selectedPlatform, exportFileIds);
    } catch (e) {
      alert('Export failed: ' + (e.response?.data?.error || e.message));
    } finally {
      setExporting(false);
    }
  };

  const handleExportZip = async () => {
    if (!activeBatchId) return;
    setExportingZip(true);
    try {
      await exportZip(activeBatchId, [...selectedZipPlatforms], exportFileIds);
    } catch (e) {
      alert('ZIP export failed: ' + (e.response?.data?.error || e.message));
    } finally {
      setExportingZip(false);
    }
  };

  const toggleZipPlatform = (id) => {
    setSelectedZipPlatforms(prev => {
      const s = new Set(prev);
      s.has(id) ? s.delete(id) : s.add(id);
      return s;
    });
  };

  if (!activeBatchId) return (
    <div className="max-w-lg mx-auto mt-20 text-center space-y-4">
      <Upload size={32} className="text-slate-600 mx-auto" />
      <p className="text-slate-400">Upload and generate metadata first.</p>
      <Link to="/upload" className="btn-primary inline-flex">Upload Files</Link>
    </div>
  );

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

        {/* Left: Platform Selector */}
        <div className="space-y-4">
          <div className="section-label">Select Platform</div>
          <div className="space-y-2">
            {platforms.map(p => (
              <button
                key={p.id}
                onClick={() => setSelectedPlatform(p.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-xl border text-left transition-all duration-200 ${
                  selectedPlatform === p.id
                    ? 'border-brand-500/50 bg-brand-500/10 text-white'
                    : 'border-white/8 bg-white/3 text-slate-400 hover:text-white hover:bg-white/6'
                }`}
              >
                <span className="text-xl">{p.icon}</span>
                <div className="flex-1 min-w-0">
                  <div className="text-sm font-display font-medium">{p.name}</div>
                </div>
                {selectedPlatform === p.id && <ChevronRight size={14} className="text-brand-400 shrink-0" />}
              </button>
            ))}
          </div>
        </div>

        {/* Right: Export Panel */}
        <div className="lg:col-span-2 space-y-5">
          {/* File scope */}
          <div className="glass-card p-4">
            <div className="section-label mb-3">Export Scope</div>
            <div className="flex gap-2">
              <button
                onClick={() => setSelectedFiles(new Set(readyFiles.map(f => f.id)))}
                className={`flex-1 py-2.5 rounded-xl text-sm font-display font-medium border transition-all ${selectedFiles.size === readyFiles.length ? 'bg-brand-500/20 border-brand-500/40 text-brand-300' : 'border-white/10 text-slate-400 hover:text-white'}`}
              >
                All Files ({readyFiles.length})
              </button>
              <button
                onClick={() => setSelectedFiles(new Set())}
                className={`flex-1 py-2.5 rounded-xl text-sm font-display font-medium border transition-all ${selectedFiles.size === 0 ? 'bg-brand-500/20 border-brand-500/40 text-brand-300' : 'border-white/10 text-slate-400 hover:text-white'}`}
              >
                None (select in table)
              </button>
            </div>
            <p className="text-xs text-slate-500 mt-2">
              {selectedFiles.size > 0 ? `${selectedFiles.size} files selected for export` : 'Go to Metadata Table to select specific files'}
            </p>
          </div>

          {/* CSV Format Preview */}
          {currentPlatform && (
            <CsvPreview
              headers={currentPlatform.headers}
              requiredFields={currentPlatform.requiredFields}
              name={currentPlatform.name}
              maxKeywords={currentPlatform.maxKeywords}
              maxTitleLength={currentPlatform.maxTitleLength}
            />
          )}

          {/* Export Actions */}
          <div className="glass-card p-5 space-y-4">
            <div className="section-label">Export Actions</div>

            {/* Single platform export */}
            <div className="flex items-center justify-between p-4 rounded-xl bg-brand-500/8 border border-brand-500/20">
              <div>
                <div className="font-display font-semibold text-white text-sm">
                  {currentPlatform?.icon} {currentPlatform?.name} CSV
                </div>
                <div className="text-xs text-slate-400 mt-0.5">
                  {readyFiles.length} files ready
                </div>
              </div>
              <button
                onClick={handleExportCsv}
                disabled={exporting || readyFiles.length === 0}
                className="btn-primary"
              >
                {exporting ? (
                  <><span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />Exporting…</>
                ) : (
                  <><Download size={14} />Download CSV</>
                )}
              </button>
            </div>

            {/* ZIP export */}
            <div className="p-4 rounded-xl border border-white/8 space-y-3">
              <div className="flex items-center justify-between">
                <div>
                  <div className="font-display font-semibold text-white text-sm">
                    <Package size={14} className="inline mr-1.5 text-accent-400" />
                    All Platforms ZIP
                  </div>
                  <div className="text-xs text-slate-400 mt-0.5">Download CSVs for multiple platforms in one ZIP</div>
                </div>
                <button
                  onClick={handleExportZip}
                  disabled={exportingZip || readyFiles.length === 0 || selectedZipPlatforms.size === 0}
                  className="btn-secondary"
                >
                  {exportingZip ? (
                    <><span className="w-3 h-3 border-2 border-white/30 border-t-white rounded-full animate-spin" />Zipping…</>
                  ) : (
                    <><Package size={14} />Download ZIP</>
                  )}
                </button>
              </div>

              {/* Platform checkboxes */}
              <div className="flex flex-wrap gap-2">
                {platforms.map(p => (
                  <button
                    key={p.id}
                    onClick={() => toggleZipPlatform(p.id)}
                    className={`flex items-center gap-1.5 px-2.5 py-1 rounded-lg text-xs border transition-all ${
                      selectedZipPlatforms.has(p.id)
                        ? 'bg-accent-500/15 border-accent-500/30 text-accent-300'
                        : 'border-white/8 text-slate-500 hover:text-slate-300'
                    }`}
                  >
                    {selectedZipPlatforms.has(p.id) && <Check size={10} />}
                    {p.icon} {p.name}
                  </button>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
