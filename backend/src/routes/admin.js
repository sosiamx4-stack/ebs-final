const express = require('express');
const { body, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Validation middleware
const createUserValidation = [
  body('email')
    .isEmail()
    .normalizeEmail()
    .withMessage('Please provide a valid email'),
  body('password')
    .isLength({ min: 6 })
    .withMessage('Password must be at least 6 characters long'),
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required'),
  body('role')
    .equals('ADMIN')
    .withMessage('Only ADMIN role is allowed for new users'),
];

const updateUserValidation = [
  body('firstName')
    .trim()
    .notEmpty()
    .withMessage('First name is required'),
  body('lastName')
    .trim()
    .notEmpty()
    .withMessage('Last name is required'),
  body('role')
    .isIn(['USER', 'ADMIN'])
    .withMessage('Role must be either USER or ADMIN'),
  body('isActive')
    .isBoolean()
    .withMessage('isActive must be a boolean'),
];

const changeUserPasswordValidation = [
  body('newPassword')
    .isLength({ min: 6 })
    .withMessage('New password must be at least 6 characters long'),
];

// Test route to verify admin routes are working
router.get('/test', (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Admin routes are working',
    timestamp: new Date().toISOString(),
  });
});

// Routes accessible by both ADMIN and SUPER_ADMIN
router.use(protect);

// @desc    Get admin dashboard stats
// @route   GET /api/admin/dashboard
// @access  Private (Admin and Super Admin)
router.get('/dashboard', authorize('ADMIN', 'SUPER_ADMIN'), async (req, res, next) => {
  try {
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();

    // Get various statistics
    const stats = {
      users: await prisma.user.count(),
      activeUsers: await prisma.user.count({ where: { isActive: true } }),
      newsArticles: await prisma.newsArticle.count(),
      publishedArticles: await prisma.newsArticle.count({ where: { isPublished: true } }),
      events: await prisma.event.count(),
      upcomingEvents: await prisma.event.count({ where: { isUpcoming: true } }),
      partners: await prisma.partner.count({ where: { isActive: true } }),
      contactMessages: await prisma.contactMessage.count(),
      unreadMessages: await prisma.contactMessage.count({ where: { isRead: false } }),
    };

    res.status(200).json({
      success: true,
      data: stats,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get all users
// @route   GET /api/admin/users
// @access  Private (Super Admin only)
router.get('/users', authorize('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();

    const users = await prisma.user.findMany({
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });

    res.status(200).json({
      success: true,
      data: users,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Create new user
// @route   POST /api/admin/users
// @access  Private (Super Admin only)
router.post('/users', authorize('SUPER_ADMIN'), createUserValidation, async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
      });
    }

    const { PrismaClient } = require('@prisma/client');
    const bcrypt = require('bcryptjs');
    const prisma = new PrismaClient();

    const { email, password, firstName, lastName, role } = req.body;

    // Check if user already exists
    const existingUser = await prisma.user.findUnique({
      where: { email },
    });

    if (existingUser) {
      return res.status(400).json({
        success: false,
        error: 'User already exists with this email',
      });
    }

    // Hash password
    const hashedPassword = await bcrypt.hash(password, 10);

    // Create user
    const user = await prisma.user.create({
      data: {
        email,
        password: hashedPassword,
        firstName,
        lastName,
        role,
        isActive: true,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    res.status(201).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Update user
// @route   PUT /api/admin/users/:id
// @access  Private (Super Admin only)
router.put('/users/:id', authorize('SUPER_ADMIN'), updateUserValidation, async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
      });
    }

    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();

    const { id } = req.params;
    const { firstName, lastName, role, isActive } = req.body;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    // Prevent super admin from being modified by other super admins
    if (existingUser.role === 'SUPER_ADMIN' && existingUser.id !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Cannot modify other super admin accounts',
      });
    }

    // Update user
    const user = await prisma.user.update({
      where: { id },
      data: {
        firstName,
        lastName,
        role,
        isActive,
      },
      select: {
        id: true,
        email: true,
        firstName: true,
        lastName: true,
        role: true,
        isActive: true,
        createdAt: true,
        updatedAt: true,
      },
    });

    res.status(200).json({
      success: true,
      data: user,
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Delete user
// @route   DELETE /api/admin/users/:id
// @access  Private (Super Admin only)
router.delete('/users/:id', authorize('SUPER_ADMIN'), async (req, res, next) => {
  try {
    const { PrismaClient } = require('@prisma/client');
    const prisma = new PrismaClient();

    const { id } = req.params;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    // Prevent deletion of super admin accounts
    if (existingUser.role === 'SUPER_ADMIN') {
      return res.status(403).json({
        success: false,
        error: 'Cannot delete super admin accounts',
      });
    }

    // Prevent self-deletion
    if (existingUser.id === req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Cannot delete your own account',
      });
    }

    // Delete user
    await prisma.user.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      message: 'User deleted successfully',
    });
  } catch (error) {
    next(error);
  }
});

// @desc    Get system health
// @route   GET /api/admin/health
// @access  Private (Admin and Super Admin)
router.get('/health', authorize('ADMIN', 'SUPER_ADMIN'), (req, res) => {
  res.status(200).json({
    success: true,
    data: {
      status: 'OK',
      timestamp: new Date().toISOString(),
      uptime: process.uptime(),
      memory: process.memoryUsage(),
      version: process.version,
      environment: process.env.NODE_ENV,
    },
  });
});

// @desc    Change user password (Super Admin only)
// @route   PUT /api/admin/users/:id/password
// @access  Private (Super Admin only)
router.put('/users/:id/password', authorize('SUPER_ADMIN'), changeUserPasswordValidation, async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
      });
    }

    const { PrismaClient } = require('@prisma/client');
    const bcrypt = require('bcryptjs');
    const prisma = new PrismaClient();

    const { id } = req.params;
    const { newPassword } = req.body;

    // Check if user exists
    const existingUser = await prisma.user.findUnique({
      where: { id },
    });

    if (!existingUser) {
      return res.status(404).json({
        success: false,
        error: 'User not found',
      });
    }

    // Prevent super admin from changing other super admin passwords
    if (existingUser.role === 'SUPER_ADMIN' && existingUser.id !== req.user.id) {
      return res.status(403).json({
        success: false,
        error: 'Cannot change other super admin passwords',
      });
    }

    // Hash new password
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    // Update password
    await prisma.user.update({
      where: { id },
      data: { password: hashedPassword },
    });

    res.status(200).json({
      success: true,
      message: 'Password updated successfully',
    });
  } catch (error) {
    next(error);
  }
});

module.exports = router;
