const multer = require('multer');
const sharp = require('sharp');

// Use memory storage for direct S3 upload
const storage = multer.memoryStorage();

// File filter
const fileFilter = (req, file, cb) => {
  const allowedTypes = [
    'image/jpeg',
    'image/jpg',
    'image/png',
    'image/gif',
    'image/webp',
    'image/svg+xml',
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
  ];

  if (allowedTypes.includes(file.mimetype)) {
    cb(null, true);
  } else {
    cb(new Error('Invalid file type. Only images, PDFs, and documents are allowed.'), false);
  }
};

// Configure multer
const upload = multer({
  storage,
  fileFilter,
  limits: {
    fileSize: parseInt(process.env.MAX_FILE_SIZE) || 10 * 1024 * 1024, // 10MB default
  },
});

// Image processing middleware (for S3)
const processImage = async (req, res, next) => {
  if (!req.file || !req.file.mimetype.startsWith('image/')) {
    return next();
  }

  try {
    const file = req.file;
    const ext = '.webp';
    const nameWithoutExt = file.originalname.replace(/\.[^/.]+$/, "");

    const sizes = [
      { suffix: '-thumb', width: 150, height: 150 },
      { suffix: '-small', width: 300, height: 300 },
      { suffix: '-medium', width: 600, height: 600 },
    ];

    req.processedImages = [];

    for (const size of sizes) {
      const buffer = await sharp(file.buffer)
        .resize(size.width, size.height, {
          fit: 'inside',
          withoutEnlargement: true,
        })
        .webp({ quality: 80 })
        .toBuffer();

      req.processedImages.push({
        size: size.suffix.replace('-', ''),
        buffer,
        filename: `${nameWithoutExt}${size.suffix}${ext}`,
      });
    }

    next();
  } catch (error) {
    console.error('Error processing image:', error);
    next(error);
  }
};

// Upload configurations for different use cases
const uploadConfigs = {
  single: (fieldName) => upload.single(fieldName),
  multiple: (fieldName, maxCount = 5) => upload.array(fieldName, maxCount),
  fields: (fields) => upload.fields(fields),
};

// Error handling middleware for multer
const handleUploadError = (error, req, res, next) => {
  if (error instanceof multer.MulterError) {
    if (error.code === 'LIMIT_FILE_SIZE') {
      return res.status(400).json({
        success: false,
        error: 'File too large. Maximum size is 10MB.',
      });
    }
    if (error.code === 'LIMIT_FILE_COUNT') {
      return res.status(400).json({
        success: false,
        error: 'Too many files uploaded.',
      });
    }
    if (error.code === 'LIMIT_UNEXPECTED_FILE') {
      return res.status(400).json({
        success: false,
        error: 'Unexpected file field.',
      });
    }
  }

  if (error.message.includes('Invalid file type')) {
    return res.status(400).json({
      success: false,
      error: error.message,
    });
  }

  next(error);
};

module.exports = {
  upload,
  uploadConfigs,
  processImage,
  handleUploadError,
};
