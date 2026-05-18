// ─── Platform-Specific CSV Templates ──────────────────────────────────
// Each template defines exact headers and field mappings.
// NEVER modify official platform headers.

const CSV_TEMPLATES = {
  adobe_stock: {
    id: 'adobe_stock',
    name: 'Adobe Stock',
    label: 'Adobe Stock',
    icon: '🅰️',
    headers: ['Filename', 'Title', 'Keywords', 'Category', 'Releases'],
    requiredFields: ['Filename', 'Title', 'Keywords'],
    keywordSeparator: ', ',
    maxKeywords: 49,
    maxTitleLength: 200,
    categoryList: [
      'Animals', 'Buildings and Architecture', 'Business', 'Drinks',
      'Environment', 'States of Mind', 'Food', 'Graphic Resources',
      'Hobbies and Leisure', 'Industry', 'Landscape', 'Lifestyle',
      'Nature', 'Objects', 'People', 'Plants and Flowers',
      'Religion', 'Science', 'Social Issues', 'Sports',
      'Technology', 'Transport', 'Travel', 'Vintage',
    ],
    mapFields: (meta) => ({
      Filename: meta.filename,
      Title: meta.title,
      Keywords: Array.isArray(meta.keywords) ? meta.keywords.join(', ') : meta.keywords,
      Category: meta.category || '',
      Releases: meta.releases || '',
    }),
  },

  shutterstock_photo: {
    id: 'shutterstock_photo',
    name: 'Shutterstock Photo',
    label: 'Shutterstock Photo',
    icon: '📷',
    headers: ['Filename', 'Description', 'Keywords', 'Categories', 'Editorial'],
    requiredFields: ['Filename', 'Description', 'Keywords'],
    keywordSeparator: ',',
    maxKeywords: 50,
    maxTitleLength: 200,
    categoryList: [
      'Abstract', 'Animals/Wildlife', 'Arts', 'Backgrounds/Textures',
      'Beauty/Fashion', 'Buildings/Landmarks', 'Business/Finance',
      'Celebrities', 'Education', 'Food and Drink', 'Healthcare/Medical',
      'Holidays', 'Industrial', 'Interiors', 'Miscellaneous',
      'Nature', 'Objects', 'Parks/Outdoor', 'People', 'Religion',
      'Science', 'Signs/Symbols', 'Sports/Recreation', 'Technology',
      'Transportation', 'Vintage',
    ],
    mapFields: (meta) => ({
      Filename: meta.filename,
      Description: meta.description,
      Keywords: Array.isArray(meta.keywords) ? meta.keywords.join(',') : meta.keywords,
      Categories: meta.category || '',
      Editorial: meta.editorial ? 'yes' : 'no',
    }),
  },

  shutterstock_video: {
    id: 'shutterstock_video',
    name: 'Shutterstock Video',
    label: 'Shutterstock Video',
    icon: '🎬',
    headers: ['Filename', 'Description', 'Keywords', 'Categories', 'Editorial'],
    requiredFields: ['Filename', 'Description', 'Keywords'],
    keywordSeparator: ',',
    maxKeywords: 50,
    maxTitleLength: 200,
    mapFields: (meta) => ({
      Filename: meta.filename,
      Description: meta.description,
      Keywords: Array.isArray(meta.keywords) ? meta.keywords.join(',') : meta.keywords,
      Categories: meta.category || '',
      Editorial: meta.editorial ? 'yes' : 'no',
    }),
  },

  dreamstime_photo: {
    id: 'dreamstime_photo',
    name: 'Dreamstime Photo',
    label: 'Dreamstime Photo',
    icon: '🌙',
    headers: ['Filename', 'Title', 'Description', 'Keywords', 'Category', 'Editorial'],
    requiredFields: ['Filename', 'Title', 'Keywords'],
    keywordSeparator: ',',
    maxKeywords: 50,
    maxTitleLength: 80,
    categoryList: [
      'Abstract', 'Animals', 'Architecture and Buildings', 'Arts',
      'Business and Finance', 'Celebrations', 'Communications', 'Education',
      'Entertainment', 'Environment', 'Fashion', 'Food and Drink',
      'Health and Medical', 'Hobbies and Leisure', 'Holidays', 'Industrial',
      'Isolated Objects', 'Lifestyle', 'Nature', 'People', 'Religion',
      'Science and Research', 'Sports and Recreation', 'Technology',
      'Transportation', 'Travel',
    ],
    mapFields: (meta) => ({
      Filename: meta.filename,
      Title: meta.title.substring(0, 80),
      Description: meta.description,
      Keywords: Array.isArray(meta.keywords) ? meta.keywords.join(',') : meta.keywords,
      Category: meta.category || '',
      Editorial: meta.editorial ? '1' : '0',
    }),
  },

  dreamstime_video: {
    id: 'dreamstime_video',
    name: 'Dreamstime Video',
    label: 'Dreamstime Video Spreadsheet',
    icon: '🎥',
    headers: [
      'Video Name', 'Description', 'Category 1', 'Category 2', 'Category 3',
      'keywords', 'W-EL', 'SR-EL', 'SR-Price', 'Editorial', 'MR doc Ids', 'Pr Docs',
    ],
    requiredFields: ['Video Name', 'Description', 'keywords'],
    keywordSeparator: ',',
    maxKeywords: 50,
    maxTitleLength: 80,
    mapFields: (meta) => ({
      'Video Name': meta.filename,
      Description: meta.description,
      'Category 1': meta.category || '',
      'Category 2': meta.category2 || '',
      'Category 3': meta.category3 || '',
      keywords: Array.isArray(meta.keywords) ? meta.keywords.join(',') : meta.keywords,
      'W-EL': meta.welFlag || '',
      'SR-EL': meta.srelFlag || '',
      'SR-Price': meta.srPrice || '',
      Editorial: meta.editorial ? '1' : '0',
      'MR doc Ids': meta.mrDocIds || '',
      'Pr Docs': meta.prDocs || '',
    }),
  },

  '123rf': {
    id: '123rf',
    name: '123RF',
    label: '123RF',
    icon: '1️⃣',
    headers: ['oldfilename', '123rf_filename', 'description', 'keywords', 'country'],
    requiredFields: ['oldfilename', 'description', 'keywords'],
    keywordSeparator: ',',
    maxKeywords: 50,
    mapFields: (meta) => ({
      oldfilename: meta.originalFilename || meta.filename,
      '123rf_filename': meta.filename,
      description: meta.description,
      keywords: Array.isArray(meta.keywords) ? meta.keywords.join(',') : meta.keywords,
      country: meta.country || '',
    }),
  },

  vecteezy: {
    id: 'vecteezy',
    name: 'Vecteezy',
    label: 'Vecteezy',
    icon: '✏️',
    headers: ['Filename', 'Title', 'Description', 'Keywords'],
    requiredFields: ['Filename', 'Title', 'Keywords'],
    keywordSeparator: ',',
    maxKeywords: 50,
    mapFields: (meta) => ({
      Filename: meta.filename,
      Title: meta.title,
      Description: meta.description,
      Keywords: Array.isArray(meta.keywords) ? meta.keywords.join(',') : meta.keywords,
    }),
  },

  pond5: {
    id: 'pond5',
    name: 'Pond5 / General',
    label: 'Pond5 / General Stock',
    icon: '🎵',
    headers: ['Filename', 'Title', 'Description', 'Keywords', 'Category', 'Editorial'],
    requiredFields: ['Filename', 'Title', 'Keywords'],
    keywordSeparator: ',',
    maxKeywords: 50,
    mapFields: (meta) => ({
      Filename: meta.filename,
      Title: meta.title,
      Description: meta.description,
      Keywords: Array.isArray(meta.keywords) ? meta.keywords.join(',') : meta.keywords,
      Category: meta.category || '',
      Editorial: meta.editorial ? 'yes' : 'no',
    }),
  },
};

function getTemplate(platformId) {
  return CSV_TEMPLATES[platformId] || null;
}

function getAllTemplates() {
  return Object.values(CSV_TEMPLATES);
}

module.exports = { CSV_TEMPLATES, getTemplate, getAllTemplates };
