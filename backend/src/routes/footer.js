const express = require('express');
const { body, validationResult } = require('express-validator');
const { protect, authorize } = require('../middleware/auth');
const { getFooterContent, updateFooterContent } = require('../controllers/footerController');

const router = express.Router();

// Validation middleware for footer update
const updateFooterValidation = [
  body('companyName')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Company name must be between 1 and 200 characters'),
  body('companyDescription')
    .optional()
    .trim()
    .isLength({ min: 1, max: 1000 })
    .withMessage('Company description must be between 1 and 1000 characters'),
  body('copyrightText')
    .optional()
    .trim()
    .isLength({ min: 1, max: 200 })
    .withMessage('Copyright text must be between 1 and 200 characters'),
  body('privacyPolicyUrl')
    .optional()
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Privacy policy URL must be between 1 and 500 characters'),
  body('termsOfServiceUrl')
    .optional()
    .trim()
    .isLength({ min: 1, max: 500 })
    .withMessage('Terms of service URL must be between 1 and 500 characters'),
];

// @desc    Get footer content
// @route   GET /api/footer
// @access  Public
router.get('/', getFooterContent);

// @desc    Update footer content
// @route   PUT /api/footer
// @access  Private (Admin and Super Admin)
router.put('/', protect, authorize('ADMIN', 'SUPER_ADMIN'), updateFooterValidation, async (req, res, next) => {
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

    // Call the controller function
    await updateFooterContent(req, res, next);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
