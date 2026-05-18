import axios from 'axios';

const api = axios.create({
  baseURL: '/api',
  timeout: 120000,
});

// ─── Upload ───────────────────────────────────────────────────────────
export const uploadFiles = (files, onProgress) => {
  const formData = new FormData();
  files.forEach(f => formData.append('files', f));
  return api.post('/upload', formData, {
    headers: { 'Content-Type': 'multipart/form-data' },
    onUploadProgress: onProgress,
  });
};

export const getBatches = () => api.get('/upload/batches');
export const getBatch = (batchId) => api.get(`/upload/batches/${batchId}`);

// ─── Metadata ─────────────────────────────────────────────────────────
export const generateBatchMetadata = (batchId) => api.post(`/metadata/generate/${batchId}`);
export const generateSingleMetadata = (fileId) => api.post(`/metadata/generate-single/${fileId}`);
export const getMetadata = (batchId) => api.get(`/metadata/${batchId}`);
export const updateMetadata = (fileId, data) => api.put(`/metadata/file/${fileId}`, data);
export const validateMetadata = (batchId, platform) => api.post('/metadata/validate', { batchId, platform });

// ─── CSV ──────────────────────────────────────────────────────────────
export const getPlatforms = () => api.get('/csv/platforms');
export const getCsvPreview = (platform) => api.get(`/csv/preview/${platform}`);

export const exportCsv = async (batchId, platform, fileIds) => {
  const response = await api.post('/csv/export', { batchId, platform, fileIds }, {
    responseType: 'blob',
  });
  downloadBlob(response.data, `${platform}_metadata.csv`, 'text/csv');
};

export const exportZip = async (batchId, platforms, fileIds) => {
  const response = await api.post('/csv/export-zip', { batchId, platforms, fileIds }, {
    responseType: 'blob',
  });
  downloadBlob(response.data, 'genmeta_export.zip', 'application/zip');
};

// ─── Settings ─────────────────────────────────────────────────────────
export const getProviders = () => api.get('/settings/providers');
export const testApiKey = (provider, apiKey) => api.post('/settings/test', { provider, apiKey });
export const getSettings = () => api.get('/settings');
export const saveSettings = (settings) => api.post('/settings', { settings });

// ─── Helpers ──────────────────────────────────────────────────────────
function downloadBlob(blob, filename, type) {
  const url = URL.createObjectURL(new Blob([blob], { type }));
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}

export default api;
