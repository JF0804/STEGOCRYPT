// ─────────────────────────────────────────────────────────────────────────────
// STEGOCRYPT — Multer Upload Middleware
// ─────────────────────────────────────────────────────────────────────────────

const multer = require('multer');
const path   = require('path');
const fs     = require('fs');

// Ensure upload directory exists
const UPLOAD_DIR = path.join(__dirname, '../../uploads');
if (!fs.existsSync(UPLOAD_DIR)) fs.mkdirSync(UPLOAD_DIR, { recursive: true });

// Allowed MIME types per field name
const ALLOWED_COVER = ['image/png', 'image/jpeg', 'image/jpg', 'image/webp'];
const ALLOWED_PAYLOAD = [
  'image/png', 'image/jpeg', 'image/jpg', 'image/gif', 'image/webp',
  'video/mp4', 'video/webm', 'video/quicktime',
];

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename:    (_req, file, cb) => {
    const uniqueSuffix = `${Date.now()}-${Math.round(Math.random() * 1e9)}`;
    const ext = path.extname(file.originalname).toLowerCase();
    cb(null, `${file.fieldname}-${uniqueSuffix}${ext}`);
  },
});

function fileFilter(req, file, cb) {
  if (file.fieldname === 'coverImage') {
    if (ALLOWED_COVER.includes(file.mimetype)) return cb(null, true);
    return cb(new Error('Cover image must be PNG, JPEG, or WebP.'));
  }
  if (file.fieldname === 'payloadFile') {
    if (ALLOWED_PAYLOAD.includes(file.mimetype)) return cb(null, true);
    return cb(new Error('Payload must be an image (PNG/JPEG/GIF/WebP) or video (MP4/WebM).'));
  }
  if (file.fieldname === 'stegoImage') {
    if (ALLOWED_COVER.includes(file.mimetype)) return cb(null, true);
    return cb(new Error('Stego image must be PNG, JPEG, or WebP.'));
  }
  cb(null, true);
}

// Encode upload: cover image + optional payload file
const encodeUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 100 * 1024 * 1024 }, // 100 MB max per file
}).fields([
  { name: 'coverImage',  maxCount: 1 },
  { name: 'payloadFile', maxCount: 1 },
]);

// Decode upload: only the stego image
const decodeUpload = multer({
  storage,
  fileFilter,
  limits: { fileSize: 100 * 1024 * 1024 },
}).single('stegoImage');

module.exports = { encodeUpload, decodeUpload, UPLOAD_DIR };
