// ─── Keyword Processing Utilities ─────────────────────────────────────

const TRADEMARK_WORDS = [
  'photoshop', 'instagram', 'facebook', 'twitter', 'google', 'apple', 'microsoft',
  'amazon', 'netflix', 'youtube', 'tiktok', 'snapchat', 'linkedin', 'pinterest',
  'nike', 'adidas', 'puma', 'gucci', 'louis vuitton', 'chanel', 'rolex', 'coca-cola',
  'pepsi', 'mcdonalds', 'starbucks', 'disney', 'marvel', 'dc comics', 'lego',
];

const SPAM_WORDS = [
  'beautiful', 'amazing', 'stunning', 'gorgeous', 'breathtaking', 'perfect',
  'best', 'awesome', 'wonderful', 'incredible', 'fantastic', 'excellent',
  'isolated on white', 'isolated background',
];

function removeDuplicateKeywords(keywords) {
  if (!Array.isArray(keywords)) return [];
  const seen = new Set();
  return keywords.filter(kw => {
    const norm = kw.toLowerCase().trim();
    if (!norm || seen.has(norm)) return false;
    seen.add(norm);
    return true;
  });
}

function removeTrademarkKeywords(keywords) {
  return keywords.filter(kw => {
    const norm = kw.toLowerCase().trim();
    return !TRADEMARK_WORDS.some(tm => norm.includes(tm));
  });
}

function removeSpamKeywords(keywords) {
  return keywords.filter(kw => {
    const norm = kw.toLowerCase().trim();
    return !SPAM_WORDS.some(spam => norm === spam);
  });
}

function normalizeKeywords(keywords) {
  if (!Array.isArray(keywords)) {
    if (typeof keywords === 'string') {
      keywords = keywords.split(',').map(k => k.trim());
    } else {
      return [];
    }
  }
  return keywords
    .map(k => String(k).trim().toLowerCase())
    .filter(k => k.length >= 2 && k.length <= 50);
}

function prioritizeKeywords(keywords, maxCount = 49) {
  const cleaned = removeDuplicateKeywords(normalizeKeywords(keywords));
  return cleaned.slice(0, maxCount);
}

function countKeywords(keywords) {
  return Array.isArray(keywords) ? keywords.length : 0;
}

function detectTrademarks(keywords) {
  return keywords.filter(kw => {
    const norm = kw.toLowerCase();
    return TRADEMARK_WORDS.some(tm => norm.includes(tm));
  });
}

function applyUsUkSpelling(keywords, variant = 'us') {
  const spellingMap = {
    us: { colour: 'color', centre: 'center', grey: 'gray', favourite: 'favorite' },
    uk: { color: 'colour', center: 'centre', gray: 'grey', favorite: 'favourite' },
  };
  const map = spellingMap[variant] || {};
  return keywords.map(kw => map[kw.toLowerCase()] || kw);
}

module.exports = {
  removeDuplicateKeywords, removeTrademarkKeywords, removeSpamKeywords,
  normalizeKeywords, prioritizeKeywords, countKeywords,
  detectTrademarks, applyUsUkSpelling,
  TRADEMARK_WORDS, SPAM_WORDS,
};
