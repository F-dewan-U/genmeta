// ─── Allowed File Types ───────────────────────────────────────────────
const ALLOWED_IMAGE_TYPES = {
  'image/jpeg': ['.jpg', '.jpeg'],
  'image/png': ['.png'],
  'image/webp': ['.webp'],
  'image/gif': ['.gif'],
};

const ALLOWED_VECTOR_TYPES = {
  'image/svg+xml': ['.svg'],
  'application/postscript': ['.eps', '.ai'],
  'application/illustrator': ['.ai'],
};

const ALLOWED_VIDEO_TYPES = {
  'video/mp4': ['.mp4'],
  'video/quicktime': ['.mov'],
  'video/x-m4v': ['.m4v'],
  'video/x-msvideo': ['.avi'],
  'video/x-matroska': ['.mkv'],
  'video/mpeg': ['.mpg', '.mpeg'],
};

const ALL_ALLOWED = {
  ...ALLOWED_IMAGE_TYPES,
  ...ALLOWED_VECTOR_TYPES,
  ...ALLOWED_VIDEO_TYPES,
};

const IMAGE_EXTENSIONS = Object.values(ALLOWED_IMAGE_TYPES).flat();
const VECTOR_EXTENSIONS = Object.values(ALLOWED_VECTOR_TYPES).flat();
const VIDEO_EXTENSIONS = Object.values(ALLOWED_VIDEO_TYPES).flat();
const ALL_EXTENSIONS = [...IMAGE_EXTENSIONS, ...VECTOR_EXTENSIONS, ...VIDEO_EXTENSIONS];

function getFileCategory(mimetype, filename) {
  const ext = filename.toLowerCase().match(/\.[^.]+$/)?.[0] || '';

  if (ALLOWED_VIDEO_TYPES[mimetype] || VIDEO_EXTENSIONS.includes(ext)) return 'video';
  if (ALLOWED_VECTOR_TYPES[mimetype] || VECTOR_EXTENSIONS.includes(ext)) return 'vector';
  if (ALLOWED_IMAGE_TYPES[mimetype] || IMAGE_EXTENSIONS.includes(ext)) return 'image';
  return 'unknown';
}

function isAllowed(mimetype, filename) {
  const ext = filename.toLowerCase().match(/\.[^.]+$/)?.[0] || '';
  return ALL_EXTENSIONS.includes(ext) || !!ALL_ALLOWED[mimetype];
}

function isVideo(mimetype, filename) {
  return getFileCategory(mimetype, filename) === 'video';
}

function isImage(mimetype, filename) {
  const cat = getFileCategory(mimetype, filename);
  return cat === 'image' || cat === 'vector';
}

// Multer file filter function
function multerFileFilter(req, file, cb) {
  if (isAllowed(file.mimetype, file.originalname)) {
    cb(null, true);
  } else {
    cb(new Error(`File type not allowed: ${file.originalname}`), false);
  }
}

module.exports = {
  isAllowed, isVideo, isImage, getFileCategory,
  multerFileFilter,
  IMAGE_EXTENSIONS, VIDEO_EXTENSIONS, VECTOR_EXTENSIONS, ALL_EXTENSIONS,
};
