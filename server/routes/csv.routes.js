const express = require('express');
const router = express.Router();
const path = require('path');
const { v4: uuidv4 } = require('uuid');

const { generateCsv, saveCsvFile, previewCsvHeaders } = require('../services/csv.service');
const { createZipFromBuffers } = require('../services/zip.service');
const { getFilesWithMetadata } = require('../db/database');
const { getAllTemplates } = require('../config/csvTemplates');

// ─── GET /api/csv/platforms ───────────────────────────────────────────
router.get('/platforms', (req, res) => {
  const templates = getAllTemplates().map(t => ({
    id: t.id,
    name: t.name,
    label: t.label,
    icon: t.icon,
    headers: t.headers,
    requiredFields: t.requiredFields,
    maxKeywords: t.maxKeywords,
    maxTitleLength: t.maxTitleLength,
  }));
  res.json({ platforms: templates });
});

// ─── GET /api/csv/preview/:platform ──────────────────────────────────
router.get('/preview/:platform', (req, res) => {
  const info = previewCsvHeaders(req.params.platform);
  if (!info) return res.status(404).json({ error: 'Platform not found' });
  res.json(info);
});

// ─── POST /api/csv/export ─────────────────────────────────────────────
router.post('/export', (req, res) => {
  try {
    const { batchId, platform, fileIds } = req.body;
    if (!batchId || !platform) return res.status(400).json({ error: 'batchId and platform required' });

    let files = getFilesWithMetadata(batchId);

    // Filter to specific files if requested
    if (fileIds && Array.isArray(fileIds) && fileIds.length > 0) {
      files = files.filter(f => fileIds.includes(f.id));
    }

    // Only export files with metadata
    files = files.filter(f => f.title);

    if (files.length === 0) {
      return res.status(400).json({ error: 'No files with metadata found' });
    }

    const csvContent = generateCsv(files, platform);
    const timestamp = Date.now();
    const filename = `${platform}_${timestamp}.csv`;
    const filePath = saveCsvFile(csvContent, filename);

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    res.send(csvContent);
  } catch (err) {
    console.error('[CSV Export]', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/csv/export-zip ─────────────────────────────────────────
// Export CSV for ALL platforms as a ZIP
router.post('/export-zip', async (req, res) => {
  try {
    const { batchId, platforms, fileIds } = req.body;
    if (!batchId) return res.status(400).json({ error: 'batchId required' });

    let files = getFilesWithMetadata(batchId);
    if (fileIds?.length > 0) files = files.filter(f => fileIds.includes(f.id));
    files = files.filter(f => f.title);

    if (files.length === 0) {
      return res.status(400).json({ error: 'No files with metadata' });
    }

    const templates = getAllTemplates();
    const targetPlatforms = platforms?.length > 0
      ? templates.filter(t => platforms.includes(t.id))
      : templates;

    const csvBuffers = [];
    for (const template of targetPlatforms) {
      try {
        const csvContent = generateCsv(files, template.id);
        csvBuffers.push({
          content: csvContent,
          filename: `${template.id}_metadata.csv`,
        });
      } catch (e) {
        console.warn(`[ZIP] Skipping platform ${template.id}:`, e.message);
      }
    }

    const zipFilename = `genmeta_export_${Date.now()}.zip`;
    const zipPath = await createZipFromBuffers(csvBuffers, zipFilename);

    res.setHeader('Content-Type', 'application/zip');
    res.setHeader('Content-Disposition', `attachment; filename="${zipFilename}"`);
    res.sendFile(zipPath);
  } catch (err) {
    console.error('[ZIP Export]', err);
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
