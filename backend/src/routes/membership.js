const express = require('express');
const { body } = require('express-validator');
const {
  getMembershipTypes,
  getMembershipType,
  createMembershipType,
  updateMembershipType,
  deleteMembershipType,
  reorderMembershipTypes,
  getMembershipTypeByName,
  getAllMembershipTypesAdmin,
} = require('../controllers/membershipController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const membershipTypeValidation = [
  body('title').notEmpty().withMessage('Title is required').trim(),
  body('description').optional().trim(),
  body('price').optional().trim(),
  body('color').optional().trim(),
  body('benefits').isArray().withMessage('Benefits must be an array'),
  body('benefits.*').optional().trim(), // Allow empty strings, will filter in controller
  body('steps').isArray().withMessage('Steps must be an array'),
  body('steps.*').optional().trim(), // Allow empty strings, will filter in controller
  body('formUrl').isURL().withMessage('Valid form URL is required'),
  body('note').optional().trim(),
  body('featured').optional().isBoolean().withMessage('Featured must be a boolean'),
  body('displayOrder').optional().isInt({ min: 0 }).withMessage('Display order must be a positive integer'),
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
];

// Public routes
router.get('/', getMembershipTypes);
router.get('/type/:name', getMembershipTypeByName);
router.get('/:id', getMembershipType);

// Protected routes (Admin only)
router.get('/admin/all', protect, authorize('ADMIN', 'SUPER_ADMIN'), getAllMembershipTypesAdmin);
router.post('/', protect, authorize('ADMIN', 'SUPER_ADMIN'), membershipTypeValidation, createMembershipType);
router.put('/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), updateMembershipType);
router.delete('/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), deleteMembershipType);
router.put('/reorder', protect, authorize('ADMIN', 'SUPER_ADMIN'), reorderMembershipTypes);

module.exports = router;
