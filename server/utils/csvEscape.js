// ─── CSV Escaping and Injection Prevention ─────────────────────────────

// Characters that trigger CSV injection
const INJECTION_PREFIXES = ['=', '+', '-', '@', '\t', '\r'];

function escapeCell(value) {
  if (value === null || value === undefined) return '';
  let str = String(value);

  // Prevent CSV injection
  if (INJECTION_PREFIXES.some(p => str.startsWith(p))) {
    str = `'${str}`;
  }

  // Escape double quotes
  str = str.replace(/"/g, '""');

  // Wrap in quotes if contains comma, newline, or quote
  if (str.includes(',') || str.includes('\n') || str.includes('\r') || str.includes('"')) {
    str = `"${str}"`;
  }

  return str;
}

function rowToCsv(values) {
  return values.map(escapeCell).join(',');
}

function buildCsvString(headers, rows) {
  const lines = [rowToCsv(headers)];
  for (const row of rows) {
    const cells = headers.map(h => row[h] !== undefined ? row[h] : '');
    lines.push(rowToCsv(cells));
  }
  return lines.join('\n');
}

function sanitizeCsvValue(value) {
  if (!value) return '';
  return String(value)
    .replace(/[\x00-\x08\x0B\x0C\x0E-\x1F\x7F]/g, '') // control chars
    .trim();
}

module.exports = { escapeCell, rowToCsv, buildCsvString, sanitizeCsvValue };
