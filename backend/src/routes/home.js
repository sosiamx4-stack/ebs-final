const express = require("express");
const { body } = require("express-validator");
const {
  getHomeContent,
  updateHomeContent,
  getUpcomingEvents,
  createEvent,
  updateEvent,
  deleteEvent,
  getQuickLinks,
  createQuickLink,
  updateQuickLink,
  deleteQuickLink,
} = require("../controllers/homeController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// Validation rules
const homeContentValidation = [
  body("bannerHeadline")
    .notEmpty()
    .trim()
    .withMessage("Banner headline is required"),
  body("bannerIntro").notEmpty().trim().withMessage("Banner intro is required"),
  body("introVideoUrl")
    .optional()
    .isURL()
    .withMessage("Invalid intro video URL"),
  body("introVideoCaption").optional().trim(),
  body("EBIMSVideoUrl")
    .optional()
    .isURL()
    .withMessage("Invalid EBIMS video URL"),
  body("EBIMSVideoCaption").optional().trim(),
];

const eventValidation = [
  body("title").notEmpty().withMessage("Event title is required").trim(),
  body("description")
    .notEmpty()
    .withMessage("Event description is required")
    .trim(),
  body("date").isISO8601().withMessage("Valid date is required"),
  body("imageUrl")
    .optional()
    .isString()
    .withMessage("Image URL must be a string"),
  body("isUpcoming")
    .optional()
    .isBoolean()
    .withMessage("isUpcoming must be a boolean"),
];

const quickLinkValidation = [
  body("title").notEmpty().trim().withMessage("Quick link title is required"),
  body("url").notEmpty().trim().withMessage("Quick link URL is required"),
  body("displayOrder")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Display order must be a positive integer"),
];

// Public routes
router.get("/", getHomeContent);
router.get("/events", getUpcomingEvents);
router.get("/quick-links", getQuickLinks);

// Protected routes (Admin only)
router.put(
  "/content",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  homeContentValidation,
  updateHomeContent
);

// Event management
router.post(
  "/events",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  eventValidation,
  createEvent
);
router.put(
  "/events/:id",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  updateEvent
);
router.delete(
  "/events/:id",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  deleteEvent
);

// Quick link management
router.post(
  "/quick-links",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  quickLinkValidation,
  createQuickLink
);
router.put(
  "/quick-links/:id",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  updateQuickLink
);
router.delete(
  "/quick-links/:id",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  deleteQuickLink
);

module.exports = router;
