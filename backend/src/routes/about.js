const express = require("express");
const { body } = require("express-validator");
const {
  getAboutContent,
  updateAboutContent,
  getGoverningBody,
  createGoverningBodyMember,
  updateGoverningBodyMember,
  deleteGoverningBodyMember,
  reorderGoverningBodyMembers,
} = require("../controllers/aboutController");
const { protect, authorize } = require("../middleware/auth");

const router = express.Router();

// Validation rules
const aboutContentValidation = [
  body("storyHeadline")
    .notEmpty()
    .trim()
    .withMessage("Story headline is required"),
  body("storyContent")
    .notEmpty()
    .trim()
    .withMessage("Story content is required"),
  body("visionContent")
    .notEmpty()
    .trim()
    .withMessage("Vision content is required"),
  body("missionContent")
    .notEmpty()
    .trim()
    .withMessage("Mission content is required"),
  body("EBIMSDescription")
    .notEmpty()
    .trim()
    .withMessage("EBIMS description is required"),
  body("EBIMSLearnMoreUrl")
    .optional()
    .isURL()
    .withMessage("Invalid EBIMS learn more URL"),
];

const governingBodyValidation = [
  body("name").notEmpty().trim().withMessage("Name is required"),
  body("role").notEmpty().trim().withMessage("Role is required"),
  body("bio").notEmpty().trim().withMessage("Bio is required"),
  body("photoUrl").optional({ nullable: true, checkFalsy: true }),
  body("displayOrder")
    .optional()
    .isInt({ min: 0 })
    .withMessage("Display order must be a positive integer"),
];

// Public routes
router.get("/", getAboutContent);
router.get("/governing-body", getGoverningBody);

// Protected routes (Admin only)
router.put(
  "/content",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  aboutContentValidation,
  updateAboutContent
);

// Governing body management
router.post(
  "/governing-body",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  governingBodyValidation,
  createGoverningBodyMember
);
router.put(
  "/governing-body/:id",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  updateGoverningBodyMember
);
router.delete(
  "/governing-body/:id",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  deleteGoverningBodyMember
);
router.put(
  "/governing-body/reorder",
  protect,
  authorize("ADMIN", "SUPER_ADMIN"),
  reorderGoverningBodyMembers
);

module.exports = router;
