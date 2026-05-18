const { detectTrademarks } = require('../utils/keyword');

// ─── Validation Rules ──────────────────────────────────────────────────

function validateMetadataRow(meta, platform) {
  const errors = [];    // red - must fix
  const warnings = [];  // yellow - recommended
  const info = [];      // green info

  const title = meta.title || '';
  const description = meta.description || '';
  const keywords = Array.isArray(meta.keywords) ? meta.keywords : [];
  const filename = meta.filename || meta.clean_filename || '';
  const category = meta.category || '';

  // ── Filename ──────────────────────────────────────────
  if (!filename) errors.push({ code: 'MISSING_FILENAME', message: 'Filename is required', field: 'filename' });
  if (/[<>:"/\\|?*\x00-\x1F]/.test(filename)) {
    errors.push({ code: 'INVALID_FILENAME', message: 'Filename contains invalid characters', field: 'filename' });
  }

  // ── Title ─────────────────────────────────────────────
  if (!title) {
    errors.push({ code: 'MISSING_TITLE', message: 'Title is required', field: 'title' });
  } else {
    if (title.length > 200) errors.push({ code: 'TITLE_TOO_LONG', message: `Title exceeds 200 characters (${title.length})`, field: 'title' });
    if (platform === 'dreamstime_photo' || platform === 'dreamstime_video') {
      if (title.length > 80) errors.push({ code: 'DREAMSTIME_TITLE_LONG', message: `Dreamstime title must be under 80 chars (${title.length})`, field: 'title' });
    }
    if (/^[,\s]+$/.test(title)) errors.push({ code: 'TITLE_LOOKS_LIKE_KEYWORDS', message: 'Title looks like a keyword list, not a natural sentence', field: 'title' });
    if (title.length < 10) warnings.push({ code: 'TITLE_SHORT', message: 'Title is very short. Consider a more descriptive title.', field: 'title' });
  }

  // ── Description ───────────────────────────────────────
  if (!description) {
    if (['shutterstock_photo', 'shutterstock_video', '123rf', 'dreamstime_photo'].includes(platform)) {
      errors.push({ code: 'MISSING_DESCRIPTION', message: 'Description is required for this platform', field: 'description' });
    } else {
      warnings.push({ code: 'MISSING_DESCRIPTION', message: 'Description is recommended', field: 'description' });
    }
  } else {
    if (description.length < 20) warnings.push({ code: 'DESCRIPTION_SHORT', message: 'Description is very short', field: 'description' });
    if (description.length > 2000) warnings.push({ code: 'DESCRIPTION_LONG', message: 'Description is very long, consider trimming', field: 'description' });
  }

  // ── Keywords ──────────────────────────────────────────
  if (!keywords.length) {
    errors.push({ code: 'MISSING_KEYWORDS', message: 'Keywords are required', field: 'keywords' });
  } else {
    if (keywords.length < 10) warnings.push({ code: 'FEW_KEYWORDS', message: `Only ${keywords.length} keywords. 20+ recommended.`, field: 'keywords' });
    if (keywords.length > 49) warnings.push({ code: 'TOO_MANY_KEYWORDS', message: `${keywords.length} keywords exceeds typical limit of 49`, field: 'keywords' });

    // Duplicate check
    const unique = new Set(keywords.map(k => k.toLowerCase().trim()));
    if (unique.size < keywords.length) {
      warnings.push({ code: 'DUPLICATE_KEYWORDS', message: `${keywords.length - unique.size} duplicate keyword(s) detected`, field: 'keywords' });
    }

    // Trademark check
    const trademarks = detectTrademarks(keywords);
    if (trademarks.length > 0) {
      warnings.push({ code: 'TRADEMARK_KEYWORDS', message: `Possible trademark keywords: ${trademarks.join(', ')}`, field: 'keywords' });
    }

    // Keyword stuffing check
    const avgLen = keywords.join('').length / keywords.length;
    if (avgLen < 3) warnings.push({ code: 'KEYWORD_STUFFING', message: 'Keywords appear too short — possible keyword stuffing', field: 'keywords' });
  }

  // ── Category ──────────────────────────────────────────
  if (!category) {
    warnings.push({ code: 'MISSING_CATEGORY', message: 'Category is recommended for better discoverability', field: 'category' });
  }

  // ── Editorial / Commercial ────────────────────────────
  if (meta.editorial && meta.commercial) {
    warnings.push({ code: 'EDITORIAL_COMMERCIAL_CONFLICT', message: 'Both editorial and commercial flagged — verify intent', field: 'editorial' });
  }

  // ── Releases ──────────────────────────────────────────
  if (meta.detectedElements?.hasPeople && !meta.editorial && !meta.releases) {
    warnings.push({ code: 'PEOPLE_NO_RELEASE', message: 'People detected — model release recommended for commercial use', field: 'releases' });
  }

  // ── CSV Characters ────────────────────────────────────
  const csvDangerPattern = /[=+\-@\t\r]/;
  if (csvDangerPattern.test(title.charAt(0))) {
    warnings.push({ code: 'CSV_INJECTION_RISK', message: 'Title starts with a character that could cause CSV issues', field: 'title' });
  }

  // ── Overall Status ────────────────────────────────────
  const status = errors.length > 0 ? 'error' : warnings.length > 0 ? 'warning' : 'ready';

  return { status, errors, warnings, info };
}

function validateBatch(filesWithMeta, platform) {
  const results = filesWithMeta.map(file => ({
    fileId: file.id,
    filename: file.clean_filename || file.original_name,
    ...validateMetadataRow({ ...file, filename: file.clean_filename || file.original_name }, platform),
  }));

  const summary = {
    total: results.length,
    ready: results.filter(r => r.status === 'ready').length,
    warnings: results.filter(r => r.status === 'warning').length,
    errors: results.filter(r => r.status === 'error').length,
  };

  return { results, summary };
}

module.exports = { validateMetadataRow, validateBatch };
