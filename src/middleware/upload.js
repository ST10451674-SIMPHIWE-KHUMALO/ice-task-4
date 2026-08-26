const multer = require('multer');

const maxMb = Number(process.env.MAX_IMAGE_SIZE_MB || 5);
const upload = multer({
  storage: multer.memoryStorage(),
  limits: { fileSize: maxMb * 1024 * 1024, files: 1 },
  fileFilter(_req, file, callback) {
    if (!file.mimetype.startsWith('image/')) {
      const error = new Error('Only image files are allowed');
      error.status = 400;
      return callback(error);
    }
    callback(null, true);
  },
});

module.exports = upload;
