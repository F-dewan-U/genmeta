const archiver = require('archiver');
const fs = require('fs');
const path = require('path');

const EXPORTS_DIR = path.join(__dirname, '../../uploads/exports');

// ─── Create ZIP with Multiple CSVs ────────────────────────────────────
function createZipFromFiles(csvFiles, zipFilename) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(EXPORTS_DIR)) {
      fs.mkdirSync(EXPORTS_DIR, { recursive: true });
    }

    const zipPath = path.join(EXPORTS_DIR, zipFilename);
    const output = fs.createWriteStream(zipPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => resolve(zipPath));
    archive.on('error', reject);
    archive.pipe(output);

    for (const { filePath, nameInZip } of csvFiles) {
      if (fs.existsSync(filePath)) {
        archive.file(filePath, { name: nameInZip });
      }
    }

    archive.finalize();
  });
}

// ─── Create ZIP from Buffer Content ──────────────────────────────────
function createZipFromBuffers(csvBuffers, zipFilename) {
  return new Promise((resolve, reject) => {
    if (!fs.existsSync(EXPORTS_DIR)) {
      fs.mkdirSync(EXPORTS_DIR, { recursive: true });
    }

    const zipPath = path.join(EXPORTS_DIR, zipFilename);
    const output = fs.createWriteStream(zipPath);
    const archive = archiver('zip', { zlib: { level: 9 } });

    output.on('close', () => resolve(zipPath));
    archive.on('error', reject);
    archive.pipe(output);

    for (const { content, filename } of csvBuffers) {
      archive.append(Buffer.from('\uFEFF' + content, 'utf8'), { name: filename });
    }

    archive.finalize();
  });
}

module.exports = { createZipFromFiles, createZipFromBuffers };
