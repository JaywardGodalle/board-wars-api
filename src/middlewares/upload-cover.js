const multer = require('multer');
const { problem } = require('../errors/app-error');

const pngSignature = Buffer.from('89504e470d0a1a0a', 'hex');
const jpegSignature = Buffer.from('ffd8ff', 'hex');
const signatures = {
  'image/png': { bytes: pngSignature, extension: '.png' },
  'image/jpeg': { bytes: jpegSignature, extension: '.jpg' },
};

const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: 1024 * 1024, files: 1, fields: 0, parts: 2 },
  fileFilter(_req, file, callback) {
    if (Object.hasOwn(signatures, file.mimetype)) return callback(null, true);
    return callback(problem(400, 'INVALID_FILE_TYPE', 'The cover must be a PNG or JPEG.'));
  },
}).single('cover');

module.exports = function uploadCover(req, res, next) {
  upload(req, res, (error) => {
    if (error instanceof multer.MulterError) {
      if (error.code === 'LIMIT_FILE_SIZE') return next(problem(413, 'FILE_TOO_LARGE', 'The cover may be at most 1 MB.'));
      return next(problem(400, 'INVALID_UPLOAD', 'Send one file using the cover field.'));
    }
    if (error) return next(error);
    if (!req.file) return next(problem(400, 'COVER_REQUIRED', 'Send one file using the cover field.'));
    const { bytes, extension } = signatures[req.file.mimetype];
    if (!req.file.buffer.subarray(0, bytes.length).equals(bytes)) {
      return next(problem(400, 'INVALID_FILE_TYPE', 'The file does not match its declared image type.'));
    }
    req.file.extension = extension;
    return next();
  });
};
