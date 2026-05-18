const fs = require('fs');
const path = require('path');
const { getTemplate } = require('../config/csvTemplates');
const { buildCsvString, sanitizeCsvValue } = require('../utils/csvEscape');

const EXPORTS_DIR = path.join(__dirname, '../../uploads/exports');

// ─── Generate CSV for a Platform ──────────────────────────────────────
function generateCsv(filesWithMeta, platformId) {
  const template = getTemplate(platformId);
  if (!template) throw new Error(`Unknown platform: ${platformId}`);

  const rows = filesWithMeta.map(file => {
    const meta = buildMetaObject(file);
    const mapped = template.mapFields(meta);

    // Sanitize each cell
    const sanitized = {};
    for (const [k, v] of Object.entries(mapped)) {
      sanitized[k] = sanitizeCsvValue(String(v !== undefined && v !== null ? v : ''));
    }
    return sanitized;
  });

  return buildCsvString(template.headers, rows);
}

// ─── Build unified meta object from DB row ────────────────────────────
function buildMetaObject(file) {
  const keywords = Array.isArray(file.keywords)
    ? file.keywords
    : (typeof file.keywords === 'string' ? JSON.parse(file.keywords || '[]') : []);

  return {
    filename: file.clean_filename || file.cleanFilename || file.original_name,
    originalFilename: file.original_name || file.originalName,
    title: file.title || '',
    description: file.description || '',
    keywords,
    category: file.category || '',
    editorial: !!file.editorial,
    commercial: file.commercial !== false,
    releases: file.releases || '',
    country: file.country || '',
  };
}

// ─── Save CSV to Disk ─────────────────────────────────────────────────
function saveCsvFile(csvContent, filename) {
  if (!fs.existsSync(EXPORTS_DIR)) {
    fs.mkdirSync(EXPORTS_DIR, { recursive: true });
  }
  const filePath = path.join(EXPORTS_DIR, filename);
  fs.writeFileSync(filePath, '\uFEFF' + csvContent, 'utf8'); // BOM for Excel UTF-8
  return filePath;
}

// ─── Preview CSV Header ───────────────────────────────────────────────
function previewCsvHeaders(platformId) {
  const template = getTemplate(platformId);
  if (!template) return null;
  return {
    headers: template.headers,
    required: template.requiredFields,
    name: template.name,
    maxKeywords: template.maxKeywords,
    maxTitleLength: template.maxTitleLength,
  };
}

module.exports = { generateCsv, buildMetaObject, saveCsvFile, previewCsvHeaders };
