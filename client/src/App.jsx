import React, { useState, createContext, useContext } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Sidebar from './components/Sidebar.jsx';
import Topbar from './components/Topbar.jsx';
import Dashboard from './pages/Dashboard.jsx';
import Upload from './pages/Upload.jsx';
import MetadataGenerator from './pages/MetadataGenerator.jsx';
import MetadataTable from './pages/MetadataTable.jsx';
import ExportCenter from './pages/ExportCenter.jsx';
import AISettings from './pages/AISettings.jsx';
import ValidationReport from './pages/ValidationReport.jsx';
import History from './pages/History.jsx';

// ─── Global App Context ───────────────────────────────────────────────
export const AppContext = createContext(null);

export function useApp() {
  return useContext(AppContext);
}

export default function App() {
  const [activeBatchId, setActiveBatchId] = useState(null);
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [darkMode, setDarkMode] = useState(true);

  const ctx = {
    activeBatchId,
    setActiveBatchId,
    sidebarOpen,
    setSidebarOpen,
    darkMode,
    setDarkMode,
  };

  return (
    <AppContext.Provider value={ctx}>
      <BrowserRouter>
        <div className={`flex h-screen overflow-hidden bg-surface-950 bg-mesh ${darkMode ? 'dark' : ''}`}>
          <Sidebar />
          <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
            <Topbar />
            <main className="flex-1 overflow-y-auto p-6">
              <Routes>
                <Route path="/" element={<Navigate to="/dashboard" replace />} />
                <Route path="/dashboard" element={<Dashboard />} />
                <Route path="/upload" element={<Upload />} />
                <Route path="/generate" element={<MetadataGenerator />} />
                <Route path="/metadata" element={<MetadataTable />} />
                <Route path="/export" element={<ExportCenter />} />
                <Route path="/settings" element={<AISettings />} />
                <Route path="/validation" element={<ValidationReport />} />
                <Route path="/history" element={<History />} />
              </Routes>
            </main>
          </div>
        </div>
      </BrowserRouter>
    </AppContext.Provider>
  );
}
