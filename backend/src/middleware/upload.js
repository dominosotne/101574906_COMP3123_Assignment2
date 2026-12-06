const crypto = require('node:crypto');
const fs = require('node:fs');
const path = require('node:path');
const multer = require('multer');
const {ApiError} = require('./index');

const UPLOAD_DIR = path.resolve(__dirname, '../../uploads');
const MAX_BYTES = Number(process.env.UPLOAD_MAX_BYTES || 2 * 1024 * 1024);
// Extension is derived from the validated MIME type, never from the client file name.
const TYPES = {'image/jpeg': '.jpg', 'image/png': '.png', 'image/webp': '.webp'};
fs.mkdirSync(UPLOAD_DIR, {recursive: true});

const storage = multer.diskStorage({
  destination: (_req, _file, cb) => cb(null, UPLOAD_DIR),
  filename: (_req, file, cb) => cb(null, `${crypto.randomUUID()}${TYPES[file.mimetype]}`)
});
const parser = multer({
  storage,
  limits: {fileSize: MAX_BYTES, files: 1, fields: 20},
  fileFilter: (_req, file, cb) => TYPES[file.mimetype]
    ? cb(null, true)
    : cb(new ApiError(400, 'INVALID_FILE_TYPE', 'Profile picture must be a JPEG, PNG or WebP image'))
}).single('profile_picture');

// Confirm the bytes on disk really are an image of the declared type (blocks renamed executables).
function signatureMatches(file) {
  const buf = Buffer.alloc(12);
  const fd = fs.openSync(file.path, 'r');
  try { fs.readSync(fd, buf, 0, 12, 0); } finally { fs.closeSync(fd); }
  if (file.mimetype === 'image/jpeg') return buf[0] === 0xff && buf[1] === 0xd8 && buf[2] === 0xff;
  if (file.mimetype === 'image/png') return buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]));
  if (file.mimetype === 'image/webp') return buf.toString('ascii', 0, 4) === 'RIFF' && buf.toString('ascii', 8, 12) === 'WEBP';
  return false;
}

function removeUpload(publicPath) {
  if (!publicPath || !publicPath.startsWith('/uploads/')) return;
  const target = path.resolve(UPLOAD_DIR, path.basename(publicPath));
  if (!target.startsWith(UPLOAD_DIR + path.sep)) return; // path traversal guard
  fs.unlink(target, () => {});
}

function upload(req, res, next) {
  parser(req, res, error => {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') return next(new ApiError(400, 'FILE_TOO_LARGE', `Profile picture must be ${Math.round(MAX_BYTES / 1024 / 1024)} MB or smaller`));
      return next(new ApiError(400, 'UPLOAD_ERROR', 'Invalid file upload'));
    }
    if (error) return next(error);
    if (req.file && !signatureMatches(req.file)) {
      fs.unlink(req.file.path, () => {});
      return next(new ApiError(400, 'INVALID_FILE_TYPE', 'Uploaded file is not a valid JPEG, PNG or WebP image'));
    }
    next();
  });
}

module.exports = {upload, removeUpload, UPLOAD_DIR};
