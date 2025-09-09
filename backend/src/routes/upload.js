const express = require('express');
const {
  uploadSingle,
  uploadMultiple,
  deleteFile,
  getFileInfo,
  listFiles,
  getUploadStats,
} = require('../controllers/uploadController');
const { protect, authorize } = require('../middleware/auth');
const { uploadConfigs, processImage, handleUploadError } = require('../middleware/upload');

const router = express.Router();

// Admin authentication for all routes
router.use(protect);
router.use(authorize('ADMIN', 'SUPER_ADMIN'));

// Upload routes
router.post('/single', uploadConfigs.single('file'), processImage, uploadSingle);
router.post('/multiple', uploadConfigs.multiple('files', 5), uploadMultiple);

// File management routes (use :key for S3)
router.get('/list', listFiles);
router.get('/stats', getUploadStats);
router.get('/info/:key', getFileInfo);
router.delete('/:key', deleteFile);

// Error handling for multer
router.use(handleUploadError);

module.exports = router;
