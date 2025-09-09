const express = require("express");
const { body } = require("express-validator");
const rateLimit = require("express-rate-limit");
const {
  getContactInfo,
  updateContactInfo,
  submitContactForm,
  getContactMessages,
  getContactMessage,
  markMessageAsRead,
  deleteContactMessage,
  getContactStats,
} = require("../controllers/contactController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// Rate limiting for contact form submissions
const contactFormLimit = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 5 requests per windowMs
  message: {
    success: false,
    error:
      "Too many contact form submissions from this IP. Please try again in 15 minutes.",
  },
  standardHeaders: true, // Return rate limit info in the `RateLimit-*` headers
  legacyHeaders: false, // Disable the `X-RateLimit-*` headers
});

// Enhanced honeypot validation middleware
const validateHoneypot = (req, res, next) => {
  // Check for common honeypot field names
  const honeypotFields = [
    "honeypot",
    "website",
    "url",
    "homepage",
    "bot_field",
    "spam_check",
  ];

  for (const field of honeypotFields) {
    if (req.body[field] && req.body[field].trim() !== "") {
      return res.status(400).json({
        success: false,
        error: "Invalid form submission detected.",
      });
    }
  }
  next();
};

// Time-based validation (prevent too-fast submissions)
const validateSubmissionTime = (req, res, next) => {
  const submissionTime = req.body.submissionTime;
  if (submissionTime) {
    const timeDiff = Date.now() - parseInt(submissionTime);
    // Reject if form was submitted in less than 3 seconds (likely bot)
    if (timeDiff < 3000) {
      return res.status(400).json({
        success: false,
        error: "Form submitted too quickly. Please try again.",
      });
    }
  }
  next();
};

// Validation rules
const contactInfoValidation = [
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Valid email is required"),
  body("phone").optional().trim(),
  body("address").optional().trim(),
  body("mapEmbedCode").optional().trim(),
  body("socialLinks")
    .optional()
    .isString()
    .withMessage("Social links must be a JSON string"),
];

const contactFormValidation = [
  body("name").notEmpty().trim().withMessage("Name is required"),
  body("email")
    .isEmail()
    .normalizeEmail()
    .withMessage("Valid email is required"),
  body("organization").optional().trim(),
  body("message").notEmpty().trim().withMessage("Message is required"),
  // Enhanced honeypot validation
  body("honeypot").optional().isEmpty().withMessage("Spam detected"),
  body("website").optional().isEmpty().withMessage("Invalid form submission"),
  body("url").optional().isEmpty().withMessage("Invalid form submission"),
  body("homepage").optional().isEmpty().withMessage("Invalid form submission"),
  body("bot_field").optional().isEmpty().withMessage("Invalid form submission"),
  body("spam_check")
    .optional()
    .isEmpty()
    .withMessage("Invalid form submission"),
  // Time validation
  body("submissionTime")
    .optional()
    .isNumeric()
    .withMessage("Invalid submission time"),
];

// Public routes
router.get("/", getContactInfo);
router.post(
  "/submit",
  contactFormLimit, // Rate limiting
  validateHoneypot, // Honeypot validation
  validateSubmissionTime, // Time-based validation
  contactFormValidation, // Field validation
  submitContactForm
);

// Protected routes (Admin only)
router.put(
  "/info",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  contactInfoValidation,
  updateContactInfo
);
router.get(
  "/messages",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  getContactMessages
);
router.get(
  "/messages/:id",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  getContactMessage
);
router.put(
  "/messages/:id/read",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  markMessageAsRead
);
router.delete(
  "/messages/:id",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  deleteContactMessage
);
router.get(
  "/stats",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  getContactStats
);

module.exports = router;
