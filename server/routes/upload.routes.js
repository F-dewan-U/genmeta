const express = require('express');
const multer = require('multer');
const path = require('path');
const { v4: uuidv4 } = require('uuid');
const router = express.Router();

const { multerFileFilter } = require('../utils/fileType');
const { cleanFilename } = require('../utils/filename');
const { insertBatch, insertFile, getAllBatches, getBatchById, getFilesWithMetadata } = require('../db/database');

const MAX_FILE_SIZE = parseInt(process.env.MAX_FILE_SIZE_MB || 400) * 1024 * 1024;
const MAX_FILES = parseInt(process.env.MAX_BATCH_FILES || 50);
const UPLOAD_DIR = path.join(__dirname, '../uploads/original');

// ─── Multer Setup ─────────────────────────────────────────────────────
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, UPLOAD_DIR),
  filename: (req, file, cb) => {
    const id = uuidv4();
    const ext = path.extname(file.originalname);
    cb(null, `${id}${ext}`);
  },
});

const upload = multer({
  storage,
  limits: { fileSize: MAX_FILE_SIZE, files: MAX_FILES },
  fileFilter: multerFileFilter,
});

// ─── POST /api/upload ─────────────────────────────────────────────────
router.post('/', upload.array('files', MAX_FILES), async (req, res) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ error: 'No files uploaded' });
    }

    const batchId = uuidv4();
    const batchName = `Batch ${new Date().toLocaleString()}`;

    insertBatch({ id: batchId, name: batchName, fileCount: req.files.length });

    const fileRecords = req.files.map(file => {
      const fileId = uuidv4();
      const ext = path.extname(file.originalname);
      const clean = cleanFilename(file.originalname);
      const mimeType = file.mimetype;
      const fileType = getFileCategory(mimeType, file.originalname);

      const record = {
        id: fileId,
        batchId,
        originalName: file.originalname,
        cleanFilename: clean,
        filePath: file.path,
        fileType,
        fileSize: file.size,
        mimeType,
        status: 'pending',
      };

      insertFile(record);
      return record;
    });

    res.json({
      success: true,
      batchId,
      batchName,
      fileCount: fileRecords.length,
      files: fileRecords.map(f => ({
        id: f.id,
        originalName: f.originalName,
        cleanFilename: f.cleanFilename,
        fileType: f.fileType,
        fileSize: f.fileSize,
        status: f.status,
      })),
    });
  } catch (err) {
    console.error('[Upload Error]', err);
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/upload/batches ──────────────────────────────────────────
router.get('/batches', (req, res) => {
  try {
    const batches = getAllBatches();
    res.json({ batches });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// ─── GET /api/upload/batches/:batchId ────────────────────────────────
router.get('/batches/:batchId', (req, res) => {
  try {
    const batch = getBatchById(req.params.batchId);
    if (!batch) return res.status(404).json({ error: 'Batch not found' });

    const files = getFilesWithMetadata(req.params.batchId);
    res.json({ batch, files });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

function getFileCategory(mime, filename) {
  const ext = path.extname(filename).toLowerCase();
  const videoExts = ['.mp4', '.mov', '.m4v', '.avi', '.mkv', '.mpeg', '.mpg'];
  const vectorExts = ['.eps', '.svg', '.ai'];
  if (videoExts.includes(ext)) return 'video';
  if (vectorExts.includes(ext)) return 'vector';
  return 'image';
}

module.exports = router;
