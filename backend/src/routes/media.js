const express = require('express');
const { body } = require('express-validator');
const {
  getMediaContent,
  // News
  getNewsArticles,
  getNewsArticle,
  createNewsArticle,
  updateNewsArticle,
  deleteNewsArticle,
  // Events
  getEventArchives,
  createEventArchive,
  updateEventArchive,
  deleteEventArchive,
  // Magazines
  getMagazineIssues,
  createMagazineIssue,
  updateMagazineIssue,
  deleteMagazineIssue,
  // Research
  getResearchPapers,
  createResearchPaper,
  updateResearchPaper,
  deleteResearchPaper,
  // Webinars
  getWebinarRecords,
  createWebinarRecord,
  updateWebinarRecord,
  deleteWebinarRecord,
} = require('../controllers/mediaController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

// Validation rules
const newsValidation = [
  body('title').notEmpty().withMessage('Title is required').trim(),
  body('excerpt').notEmpty().withMessage('Excerpt is required').trim(),
  body('content').notEmpty().withMessage('Content is required').trim(),
  body('imageUrl').optional().trim(),
  body('source').optional().trim(),
  body('author').optional().trim(),
  body('citation').optional().trim(),
  body('publishDate').optional().isISO8601().withMessage('Invalid publish date'),
  body('isPublished').optional().isBoolean().withMessage('isPublished must be a boolean'),
];

const eventArchiveValidation = [
  body('title').notEmpty().withMessage('Title is required').trim(),
  body('description').notEmpty().withMessage('Description is required').trim(),
  body('date').isISO8601().withMessage('Valid date is required'),
  body('imageUrl').optional().trim(),
  body('location').optional().trim(),
];

const magazineValidation = [
  body('title').notEmpty().withMessage('Title is required').trim(),
  body('publishDate').isISO8601().withMessage('Valid publish date is required'),
  body('pdfUrl').notEmpty().withMessage('PDF file is required').trim(),
  body('description').optional().trim(),
];

const researchValidation = [
  body('title').notEmpty().withMessage('Title is required').trim(),
  body('authors').notEmpty().withMessage('Authors are required').trim(),
  body('publishDate').isISO8601().withMessage('Valid publish date is required'),
  body('pdfUrl').optional().trim(),
  body('linkUrl').optional().trim(),
  body('source').optional().trim(),
  body('citation').optional().trim(),
  body('abstract').optional().trim(),
  body('keywords').optional().trim(),
  body('doi').optional().trim(),
];

const webinarValidation = [
  body('title').notEmpty().withMessage('Title is required').trim(),
  body('description').optional().trim(),
  body('linkUrl').isURL({ protocols: ['http', 'https'], require_protocol: true }).withMessage('Valid webinar URL is required (must include http:// or https://)'),
  body('date').isISO8601().withMessage('Valid date is required'),
];

// Public routes
router.get('/', getMediaContent);

// News routes
router.get('/news', getNewsArticles);
router.get('/news/:id', getNewsArticle);
router.post('/news', protect, authorize('ADMIN', 'SUPER_ADMIN'), newsValidation, createNewsArticle);
router.put('/news/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), updateNewsArticle);
router.delete('/news/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), deleteNewsArticle);

// Event archives routes
router.get('/events', getEventArchives);
router.post('/events', protect, authorize('ADMIN', 'SUPER_ADMIN'), eventArchiveValidation, createEventArchive);
router.put('/events/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), updateEventArchive);
router.delete('/events/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), deleteEventArchive);

// Magazine routes
router.get('/magazines', getMagazineIssues);
router.post('/magazines', protect, authorize('ADMIN', 'SUPER_ADMIN'), magazineValidation, createMagazineIssue);
router.put('/magazines/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), updateMagazineIssue);
router.delete('/magazines/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), deleteMagazineIssue);

// Research routes
router.get('/research', getResearchPapers);
router.post('/research', protect, authorize('ADMIN', 'SUPER_ADMIN'), researchValidation, createResearchPaper);
router.put('/research/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), updateResearchPaper);
router.delete('/research/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), deleteResearchPaper);

// Webinar routes
router.get('/webinars', getWebinarRecords);
router.post('/webinars', protect, authorize('ADMIN', 'SUPER_ADMIN'), webinarValidation, createWebinarRecord);
router.put('/webinars/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), updateWebinarRecord);
router.delete('/webinars/:id', protect, authorize('ADMIN', 'SUPER_ADMIN'), deleteWebinarRecord);

module.exports = router;
