const express = require('express');
const router = express.Router();

const { generateMetadata, processBatch } = require('../services/metadata.service');
const { getFilesWithMetadata, getFileById, upsertMetadata, updateFileStatus } = require('../db/database');
const { validateBatch } = require('../services/validator.service');
const { v4: uuidv4 } = require('uuid');

// ─── POST /api/metadata/generate/:batchId ────────────────────────────
// Generate metadata for all files in a batch
router.post('/generate/:batchId', async (req, res) => {
  try {
    const files = getFilesWithMetadata(req.params.batchId);
    const pending = files.filter(f => f.status === 'pending' || f.status === 'error');

    if (pending.length === 0) {
      return res.json({ message: 'No pending files', results: [] });
    }

    // Stream-friendly: process and respond
    const results = [];
    for (const file of pending) {
      try {
        await generateMetadata(file);
        results.push({ fileId: file.id, success: true });
      } catch (err) {
        results.push({ fileId: file.id, success: false, error: err.message });
      }
    }

    const updatedFiles = getFilesWithMetadata(req.params.batchId);
    res.json({ results, files: updatedFiles });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/metadata/generate-single/:fileId ───────────────────────
router.post('/generate-single/:fileId', async (req, res) => {
  try {
    const file = getFileById(req.params.fileId);
    if (!file) return res.status(404).json({ error: 'File not found' });

    const result = await generateMetadata(file);
    res.json({ success: true, ...result });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/metadata/:batchId ───────────────────────────────────────
router.get('/:batchId', (req, res) => {
  try {
    const files = getFilesWithMetadata(req.params.batchId);
    res.json({ files });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── PUT /api/metadata/file/:fileId ──────────────────────────────────
// Manual edit of metadata
router.put('/file/:fileId', (req, res) => {
  try {
    const { title, description, keywords, category, editorial, commercial, warnings } = req.body;

    upsertMetadata({
      id: uuidv4(),
      fileId: req.params.fileId,
      title: title || '',
      description: description || '',
      keywords: Array.isArray(keywords) ? keywords : (keywords || '').split(',').map(k => k.trim()),
      category: category || '',
      editorial: !!editorial,
      commercial: commercial !== false,
      warnings: warnings || [],
      platformNotes: {},
      aiProvider: 'manual',
    });

    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── POST /api/metadata/validate ─────────────────────────────────────
router.post('/validate', (req, res) => {
  try {
    const { batchId, platform } = req.body;
    const files = getFilesWithMetadata(batchId);
    const report = validateBatch(files, platform || 'adobe_stock');
    res.json(report);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
