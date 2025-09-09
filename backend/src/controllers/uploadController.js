// /src/controllers/uploadControllers.js
const { PutObjectCommand, DeleteObjectCommand, HeadObjectCommand, ListObjectsV2Command } = require("@aws-sdk/client-s3");
const s3 = require("../config/s3");
const path = require("path");

// Helper: get S3 file URL
const getFileUrl = (key) => {
  return `https://${process.env.AWS_BUCKET_NAME}.s3.${process.env.AWS_REGION}.amazonaws.com/${key}`;
};

// @desc    Upload single file to S3
// @route   POST /api/upload/single
// @access  Private (Admin only)
const uploadSingle = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ success: false, error: "No file uploaded" });
    }

    const file = req.file;
    const key = `uploads/${Date.now()}-${file.originalname}`;

    await s3.send(
      new PutObjectCommand({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: key,
        Body: file.buffer,
        ContentType: file.mimetype,
      })
    );

    const fileUrl = getFileUrl(key);

    const response = {
      success: true,
      data: {
        filename: path.basename(key),
        originalName: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        url: fileUrl,
        key,
      },
    };

    res.status(200).json(response);
  } catch (error) {
    next(error);
  }
};

// @desc    Upload multiple files to S3
// @route   POST /api/upload/multiple
// @access  Private (Admin only)
const uploadMultiple = async (req, res, next) => {
  try {
    if (!req.files || req.files.length === 0) {
      return res.status(400).json({ success: false, error: "No files uploaded" });
    }

    const uploadedFiles = [];

    for (const file of req.files) {
      const key = `uploads/${Date.now()}-${file.originalname}`;

      await s3.send(
        new PutObjectCommand({
          Bucket: process.env.AWS_BUCKET_NAME,
          Key: key,
          Body: file.buffer,
          ContentType: file.mimetype,
        })
      );

      uploadedFiles.push({
        filename: path.basename(key),
        originalName: file.originalname,
        mimetype: file.mimetype,
        size: file.size,
        url: getFileUrl(key),
        key,
      });
    }

    res.status(200).json({
      success: true,
      data: {
        files: uploadedFiles,
        count: uploadedFiles.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete file from S3
// @route   DELETE /api/upload/:key
// @access  Private (Admin only)
const deleteFile = async (req, res, next) => {
  try {
    const { key } = req.params;

    await s3.send(
      new DeleteObjectCommand({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: key,
      })
    );

    res.status(200).json({
      success: true,
      message: "File deleted successfully",
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get file info from S3
// @route   GET /api/upload/info/:key
// @access  Private (Admin only)
const getFileInfo = async (req, res, next) => {
  try {
    const { key } = req.params;

    const head = await s3.send(
      new HeadObjectCommand({
        Bucket: process.env.AWS_BUCKET_NAME,
        Key: key,
      })
    );

    res.status(200).json({
      success: true,
      data: {
        key,
        url: getFileUrl(key),
        size: head.ContentLength,
        contentType: head.ContentType,
        lastModified: head.LastModified,
      },
    });
  } catch (error) {
    if (error.name === "NotFound") {
      return res.status(404).json({ success: false, error: "File not found" });
    }
    next(error);
  }
};

// @desc    List uploaded files from S3
// @route   GET /api/upload/list
// @access  Private (Admin only)
const listFiles = async (req, res, next) => {
  try {
    const { page = 1, limit = 20 } = req.query;
    const maxKeys = parseInt(limit);

    const list = await s3.send(
      new ListObjectsV2Command({
        Bucket: process.env.AWS_BUCKET_NAME,
        Prefix: "uploads/",
        MaxKeys: maxKeys,
      })
    );

    const files = (list.Contents || []).map((obj) => ({
      key: obj.Key,
      url: getFileUrl(obj.Key),
      size: obj.Size,
      lastModified: obj.LastModified,
    }));

    res.status(200).json({
      success: true,
      data: {
        files,
        count: files.length,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get upload statistics (basic)
// @route   GET /api/upload/stats
// @access  Private (Admin only)
const getUploadStats = async (req, res, next) => {
  try {
    const list = await s3.send(
      new ListObjectsV2Command({
        Bucket: process.env.AWS_BUCKET_NAME,
        Prefix: "uploads/",
      })
    );

    const stats = {
      totalFiles: list.KeyCount,
      totalSize: (list.Contents || []).reduce((sum, file) => sum + file.Size, 0),
    };

    res.status(200).json({
      success: true,
      data: stats,
    });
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
