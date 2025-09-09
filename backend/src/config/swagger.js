const path = require('path');
const fs = require('fs').promises;

// Utility: Base URL from env
const BASE_URL = process.env.BASE_URL || `http://localhost:${process.env.PORT || 3001}`;

// Ensure upload directories exist at runtime
const ensureDirs = async () => {
  const dirs = ['uploads/images', 'uploads/documents', 'uploads/files'];
  for (const dir of dirs) {
    try {
      await fs.access(dir);
    } catch {
      await fs.mkdir(dir, { recursive: true });
    }
  }
};

// Call at startup
ensureDirs();

// @desc    Upload single file
// @route   POST /api/upload/single
// @access  Private (Admin only)
const uploadSingle = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: 'No file uploaded' });
    }

    const file = req.file;
    const relativePath = `/${file.path.replace(/\\/g, '/')}`;
    const fileUrl = `${BASE_URL}${relativePath}`;

    const response = {
      success: true,
      data: {
        filename: file.filename,
        originalName: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        url: fileUrl,
        path: file.path,
      },
    };

    if (req.processedImages) {
      response.data.processedImages = req.processedImages;
    }

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

// @desc    Upload multiple files
// @route   POST /api/upload/multiple
// @access  Private (Admin only)
const uploadMultiple = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, error: 'No files uploaded' });
    }

    const files = req.files.map(file => {
      const relativePath = `/${file.path.replace(/\\/g, '/')}`;
      return {
        filename: file.filename,
        originalName: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        url: `${BASE_URL}${relativePath}`,
        path: file.path,
      };
    });

    res.status(200).json({
      success: true,
      data: { files, count: files.length },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete uploaded file
// @route   DELETE /api/upload/:filename
// @access  Private (Admin only)
const deleteFile = async (req, res, next) => {
  try {
    const { filename } = req.params;

    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return res.status(400).json({ success: false, error: 'Invalid filename' });
    }

    const dirs = ['uploads/images', 'uploads/documents', 'uploads/files'];
    let fileFound = false;
    let filePath = '';

    for (const dir of dirs) {
      const potentialPath = path.join(dir, filename);
      try {
        await fs.access(potentialPath);
        filePath = potentialPath;
        fileFound = true;
        break;
      } catch {}
    }

    if (!fileFound) {
      return res.status(404).json({ success: false, error: 'File not found' });
    }

    await fs.unlink(filePath);

    // Delete processed images if exists
    if (filePath.includes('uploads/images')) {
      const nameWithoutExt = path.basename(filename, path.extname(filename));
      const processedSuffixes = ['-thumb', '-small', '-medium'];

      for (const suffix of processedSuffixes) {
        const processedPath = path.join('uploads/images', `${nameWithoutExt}${suffix}.webp`);
        try { await fs.unlink(processedPath); } catch {}
      }
    }

    res.status(200).json({ success: true, message: 'File deleted successfully' });
  } catch (error) {
    next(error);
  }
};

// @desc    Get file info
// @route   GET /api/upload/info/:filename
// @access  Private (Admin only)
const getFileInfo = async (req, res, next) => {
  try {
    const { filename } = req.params;

    if (filename.includes('..') || filename.includes('/') || filename.includes('\\')) {
      return res.status(400).json({ success: false, error: 'Invalid filename' });
    }

    const dirs = ['uploads/images', 'uploads/documents', 'uploads/files'];
    let fileFound = false;
    let filePath = '';
    let stats = null;

    for (const dir of dirs) {
      const potentialPath = path.join(dir, filename);
      try {
        stats = await fs.stat(potentialPath);
        filePath = potentialPath;
        fileFound = true;
        break;
      } catch {}
    }

    if (!fileFound) {
      return res.status(404).json({ success: false, error: 'File not found' });
    }

    res.status(200).json({
      success: true,
      data: {
        filename,
        path: filePath,
        url: `${BASE_URL}/${filePath.replace(/\\/g, '/')}`,
        size: stats.size,
        created: stats.birthtime,
        modified: stats.mtime,
        isDirectory: stats.isDirectory(),
        isFile: stats.isFile(),
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    List uploaded files
// @route   GET /api/upload/list
// @access  Private (Admin only)
const listFiles = async (req, res, next) => {
  try {
    const { type = 'all', page = 1, limit = 20 } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    let dirs = ['uploads/images', 'uploads/documents', 'uploads/files'];
    if (type === 'images') dirs = ['uploads/images'];
    if (type === 'documents') dirs = ['uploads/documents'];
    if (type === 'files') dirs = ['uploads/files'];

    const allFiles = [];

    for (const dir of dirs) {
      try {
        const files = await fs.readdir(dir);
        for (const file of files) {
          const filePath = path.join(dir, file);
          const stats = await fs.stat(filePath);
          if (stats.isFile()) {
            allFiles.push({
              filename: file,
              path: filePath,
              url: `${BASE_URL}/${filePath.replace(/\\/g, '/')}`,
              size: stats.size,
              created: stats.birthtime,
              modified: stats.mtime,
              type: dir.split('/')[1],
            });
          }
        }
      } catch {}
    }

    allFiles.sort((a, b) => new Date(b.created) - new Date(a.created));

    const paginated = allFiles.slice(skip, skip + parseInt(limit));
    const total = allFiles.length;

    res.status(200).json({
      success: true,
      data: {
        files: paginated,
        pagination: { page: parseInt(page), limit: parseInt(limit), total, pages: Math.ceil(total / parseInt(limit)) },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Upload stats
// @route   GET /api/upload/stats
// @access  Private (Admin only)
const getUploadStats = async (req, res, next) => {
  try {
    const dirs = ['uploads/images', 'uploads/documents', 'uploads/files'];
    const stats = {
      totalFiles: 0,
      totalSize: 0,
      byType: {
        images: { count: 0, size: 0 },
        documents: { count: 0, size: 0 },
        files: { count: 0, size: 0 },
      },
    };

    for (const dir of dirs) {
      const type = dir.split('/')[1];
      try {
        const files = await fs.readdir(dir);
        for (const file of files) {
          const fileStats = await fs.stat(path.join(dir, file));
          if (fileStats.isFile()) {
            stats.totalFiles++;
            stats.totalSize += fileStats.size;
            stats.byType[type].count++;
            stats.byType[type].size += fileStats.size;
          }
        }
      } catch {}
    }

    res.status(200).json({ success: true, data: stats });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  uploadSingle,
  uploadMultiple,
  deleteFile,
  getFileInfo,
  listFiles,
  getUploadStats,
};
