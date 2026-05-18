const Database = require('better-sqlite3');
const path = require('path');
const fs = require('fs');

const DB_PATH = process.env.DB_PATH || path.join(__dirname, 'genmeta.sqlite');

let db;

function getDb() {
  if (!db) {
    db = new Database(DB_PATH);
    db.pragma('journal_mode = WAL');
    db.pragma('foreign_keys = ON');
  }
  return db;
}

async function initDatabase() {
  const database = getDb();

  database.exec(`
    CREATE TABLE IF NOT EXISTS batches (
      id TEXT PRIMARY KEY,
      name TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      file_count INTEGER DEFAULT 0,
      status TEXT DEFAULT 'processing'
    );

    CREATE TABLE IF NOT EXISTS files (
      id TEXT PRIMARY KEY,
      batch_id TEXT REFERENCES batches(id) ON DELETE CASCADE,
      original_name TEXT NOT NULL,
      clean_filename TEXT,
      file_path TEXT,
      file_type TEXT,
      file_size INTEGER,
      mime_type TEXT,
      status TEXT DEFAULT 'pending',
      error_message TEXT,
      created_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS metadata (
      id TEXT PRIMARY KEY,
      file_id TEXT UNIQUE REFERENCES files(id) ON DELETE CASCADE,
      title TEXT,
      description TEXT,
      keywords TEXT,
      category TEXT,
      editorial INTEGER DEFAULT 0,
      commercial INTEGER DEFAULT 1,
      warnings TEXT,
      platform_notes TEXT,
      ai_provider TEXT,
      generated_at TEXT DEFAULT (datetime('now')),
      updated_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS exports (
      id TEXT PRIMARY KEY,
      batch_id TEXT REFERENCES batches(id),
      platform TEXT,
      file_path TEXT,
      file_count INTEGER,
      created_at TEXT DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS ai_settings (
      key TEXT PRIMARY KEY,
      value TEXT,
      updated_at TEXT DEFAULT (datetime('now'))
    );
  `);

  console.log('✅ Database initialized');
  return database;
}

// ─── File Operations ──────────────────────────────────────────────────
function insertBatch(batch) {
  const db = getDb();
  db.prepare(`
    INSERT INTO batches (id, name, file_count, status)
    VALUES (?, ?, ?, ?)
  `).run(batch.id, batch.name, batch.fileCount, batch.status || 'processing');
}

function insertFile(file) {
  const db = getDb();
  db.prepare(`
    INSERT INTO files (id, batch_id, original_name, clean_filename, file_path, file_type, file_size, mime_type, status)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?)
  `).run(
    file.id, file.batchId, file.originalName, file.cleanFilename,
    file.filePath, file.fileType, file.fileSize, file.mimeType, file.status || 'pending'
  );
}

function updateFileStatus(fileId, status, errorMessage = null) {
  const db = getDb();
  db.prepare(`
    UPDATE files SET status = ?, error_message = ?, updated_at = datetime('now') WHERE id = ?
  `).run(status, errorMessage, fileId);
}

function upsertMetadata(meta) {
  const db = getDb();
  db.prepare(`
    INSERT INTO metadata (id, file_id, title, description, keywords, category, editorial, commercial, warnings, platform_notes, ai_provider)
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(file_id) DO UPDATE SET
      title = excluded.title,
      description = excluded.description,
      keywords = excluded.keywords,
      category = excluded.category,
      editorial = excluded.editorial,
      commercial = excluded.commercial,
      warnings = excluded.warnings,
      platform_notes = excluded.platform_notes,
      ai_provider = excluded.ai_provider,
      updated_at = datetime('now')
  `).run(
    meta.id, meta.fileId, meta.title, meta.description,
    JSON.stringify(meta.keywords), meta.category,
    meta.editorial ? 1 : 0, meta.commercial ? 1 : 0,
    JSON.stringify(meta.warnings), JSON.stringify(meta.platformNotes),
    meta.aiProvider
  );
}

function getFilesWithMetadata(batchId) {
  const db = getDb();
  const rows = db.prepare(`
    SELECT f.*, m.title, m.description, m.keywords, m.category,
           m.editorial, m.commercial, m.warnings, m.platform_notes, m.ai_provider
    FROM files f
    LEFT JOIN metadata m ON f.id = m.file_id
    WHERE f.batch_id = ?
    ORDER BY f.created_at ASC
  `).all(batchId);

  return rows.map(row => ({
    ...row,
    keywords: row.keywords ? JSON.parse(row.keywords) : [],
    warnings: row.warnings ? JSON.parse(row.warnings) : [],
    platformNotes: row.platform_notes ? JSON.parse(row.platform_notes) : {},
  }));
}

function getAllBatches() {
  const db = getDb();
  return db.prepare(`
    SELECT b.*, COUNT(f.id) as total_files,
           SUM(CASE WHEN f.status = 'done' THEN 1 ELSE 0 END) as done_files
    FROM batches b
    LEFT JOIN files f ON b.id = f.batch_id
    GROUP BY b.id
    ORDER BY b.created_at DESC
    LIMIT 50
  `).all();
}

function getBatchById(batchId) {
  const db = getDb();
  return db.prepare('SELECT * FROM batches WHERE id = ?').get(batchId);
}

function getFileById(fileId) {
  const db = getDb();
  return db.prepare('SELECT * FROM files WHERE id = ?').get(fileId);
}

function insertExport(exp) {
  const db = getDb();
  db.prepare(`
    INSERT INTO exports (id, batch_id, platform, file_path, file_count)
    VALUES (?, ?, ?, ?, ?)
  `).run(exp.id, exp.batchId, exp.platform, exp.filePath, exp.fileCount);
}

function getAiSetting(key) {
  const db = getDb();
  const row = db.prepare('SELECT value FROM ai_settings WHERE key = ?').get(key);
  return row ? JSON.parse(row.value) : null;
}

function setAiSetting(key, value) {
  const db = getDb();
  db.prepare(`
    INSERT INTO ai_settings (key, value, updated_at)
    VALUES (?, ?, datetime('now'))
    ON CONFLICT(key) DO UPDATE SET value = excluded.value, updated_at = datetime('now')
  `).run(key, JSON.stringify(value));
}

module.exports = {
  getDb, initDatabase,
  insertBatch, insertFile, updateFileStatus, upsertMetadata,
  getFilesWithMetadata, getAllBatches, getBatchById, getFileById,
  insertExport, getAiSetting, setAiSetting,
};
