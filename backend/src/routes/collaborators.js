const express = require('express');
const { body } = require('express-validator');
const {
  getCollaborators,
  // Partnership tiers
  getPartnershipTiers,
  createPartnershipTier,
  updatePartnershipTier,
  deletePartnershipTier,
  // Partners
  getPartners,
  createPartner,
  updatePartner,
  deletePartner,
  // Affiliating tiers
  getAffiliatingTiers,
  createAffiliatingTier,
  updateAffiliatingTier,
  deleteAffiliatingTier,
  // Affiliating organizations
  getAffiliatingOrganizations,
  createAffiliatingOrganization,
  updateAffiliatingOrganization,
  deleteAffiliatingOrganization,
} = require('../controllers/collaboratorsController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const tierValidation = [
  body('name').notEmpty().trim().withMessage('Name is required'),
  body('description').optional().trim(),
  body('displayStyle').notEmpty().trim().withMessage('Display style is required'),
  body('displayOrder').optional().isInt({ min: 0 }).withMessage('Display order must be a positive integer'),
];

const partnerValidation = [
  body('name').notEmpty().withMessage('Name is required').trim(),
  body('description').optional().trim(),
  body('logoUrl').optional().trim(), // Accept file upload paths
  body('websiteUrl').optional().trim(),
  body('tier').optional().trim(), // Accept tier name from frontend
  body('tierId').optional().trim(), // Accept tier ID if provided
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
];

const organizationValidation = [
  body('name').notEmpty().trim().withMessage('Name is required'),
  body('description').optional().trim(),
  body('logoUrl').optional().trim(), // Accept file upload paths
  body('websiteUrl').optional().trim(),
  body('tier').optional().trim(), // Accept tier name from frontend
  body('tierId').optional().trim(), // Accept tier ID if provided
  body('isActive').optional().isBoolean().withMessage('isActive must be a boolean'),
];

// Public routes
router.get('/', getCollaborators);

// Partnership tiers routes
router.get('/partnership-tiers', getPartnershipTiers);
router.post('/partnership-tiers', protect, authorize('ADMIN', 'SUPER_ADMIN'), tierValidation, createPartnershipTier);
router.put('/partnership-tiers/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), updatePartnershipTier);
router.delete('/partnership-tiers/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), deletePartnershipTier);

// Partners routes
router.get('/partners', getPartners);
router.post('/partners', protect, authorize('ADMIN', 'SUPER_ADMIN'), partnerValidation, createPartner);
router.put('/partners/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), updatePartner);
router.delete('/partners/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), deletePartner);

// Affiliating tiers routes
router.get('/affiliating-tiers', getAffiliatingTiers);
router.post('/affiliating-tiers', protect, authorize('ADMIN', 'SUPER_ADMIN'), tierValidation, createAffiliatingTier);
router.put('/affiliating-tiers/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), updateAffiliatingTier);
router.delete('/affiliating-tiers/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), deleteAffiliatingTier);

// Affiliating organizations routes
router.get('/affiliating-organizations', getAffiliatingOrganizations);
router.post('/affiliating-organizations', protect, authorize('ADMIN', 'SUPER_ADMIN'), organizationValidation, createAffiliatingOrganization);
router.put('/affiliating-organizations/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), updateAffiliatingOrganization);
router.delete('/affiliating-organizations/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), deleteAffiliatingOrganization);

module.exports = router;
