const sanitize = require('sanitize-filename');
const path = require('path');

// ─── Clean and Normalize Filenames ────────────────────────────────────

function cleanFilename(filename, options = {}) {
  const {
    removeExtension = false,
    useUnderscore = true,
    maxLength = 100,
    lowercase = false,
  } = options;

  let name = filename;
  const ext = path.extname(name);
  const base = path.basename(name, ext);

  let clean = base
    .replace(/[^\w\s\-\.]/g, '')       // remove special chars
    .replace(/\s+/g, useUnderscore ? '_' : ' ')
    .replace(/_+/g, '_')
    .replace(/^[_\-]+|[_\-]+$/g, '')   // trim edges
    .trim();

  if (lowercase) clean = clean.toLowerCase();
  if (clean.length > maxLength) clean = clean.substring(0, maxLength);

  clean = sanitize(clean) || 'file';

  return removeExtension ? clean : `${clean}${ext}`;
}

function serialRename(files, prefix = 'stock', startIndex = 1) {
  return files.map((file, i) => {
    const ext = path.extname(file.originalName || file);
    const index = String(startIndex + i).padStart(3, '0');
    return `${prefix}_${index}${ext}`;
  });
}

function suggestSeoFilename(title, ext = '', index = null) {
  if (!title) return null;
  let name = title
    .toLowerCase()
    .replace(/[^\w\s]/g, '')
    .replace(/\s+/g, '_')
    .replace(/_+/g, '_')
    .substring(0, 80)
    .replace(/^_|_$/g, '');

  if (index !== null) name += `_${String(index).padStart(3, '0')}`;
  return ext ? `${name}${ext}` : name;
}

function removeDuplicateFilenames(files) {
  const seen = new Set();
  const duplicates = [];
  return files.map(file => {
    const key = (file.cleanFilename || file.originalName || '').toLowerCase();
    if (seen.has(key)) {
      duplicates.push(key);
      return { ...file, isDuplicate: true };
    }
    seen.add(key);
    return { ...file, isDuplicate: false };
  });
}

module.exports = { cleanFilename, serialRename, suggestSeoFilename, removeDuplicateFilenames };
