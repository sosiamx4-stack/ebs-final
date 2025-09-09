const { PrismaClient } = require("@prisma/client");
const { validationResult } = require("express-validator");

const prisma = new PrismaClient();

// @desc    Get about us content
// @route   GET /api/about
// @access  Public
const getAboutContent = async (req, res, next) => {
  try {
    // Get about us content
    const aboutContent = await prisma.aboutUsContent.findFirst({
      orderBy: { updatedAt: "desc" },
    });

    // Get governing body members
    const governingBody = await prisma.governingBodyMember.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    });

    res.status(200).json({
      success: true,
      data: {
        content: aboutContent,
        governingBody,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update about us content
// @route   PUT /api/about/content
// @access  Private (Admin only)
const updateAboutContent = async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: errors.array(),
      });
    }

    const {
      storyHeadline,
      storyContent,
      visionContent,
      missionContent,
      EBIMSDescription,
      EBIMSLearnMoreUrl,
    } = req.body;

    // Check if content exists
    let aboutContent = await prisma.aboutUsContent.findFirst();

    if (aboutContent) {
      // Update existing content
      aboutContent = await prisma.aboutUsContent.update({
        where: { id: aboutContent.id },
        data: {
          storyHeadline,
          storyContent,
          visionContent,
          missionContent,
          EBIMSDescription,
          EBIMSLearnMoreUrl,
        },
      });
    } else {
      // Create new content
      aboutContent = await prisma.aboutUsContent.create({
        data: {
          storyHeadline,
          storyContent,
          visionContent,
          missionContent,
          EBIMSDescription,
          EBIMSLearnMoreUrl,
        },
      });
    }

    res.status(200).json({
      success: true,
      data: aboutContent,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get governing body members
// @route   GET /api/about/governing-body
// @access  Public
const getGoverningBody = async (req, res, next) => {
  try {
    const members = await prisma.governingBodyMember.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    });

    res.status(200).json({
      success: true,
      data: members,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create governing body member
// @route   POST /api/about/governing-body
// @access  Private (Admin only)
const createGoverningBodyMember = async (req, res, next) => {
  try {
    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: errors.array(),
      });
    }

    const { name, role, bio, photoUrl, displayOrder = 0 } = req.body;

    console.log("Creating governing body member:", {
      name,
      role,
      bio,
      photoUrl,
      displayOrder,
    });

    const member = await prisma.governingBodyMember.create({
      data: {
        name,
        role,
        bio,
        photoUrl: photoUrl || null, // Handle empty string as null
        displayOrder,
      },
    });

    console.log("Created member with photoUrl:", member.photoUrl);

    res.status(201).json({
      success: true,
      data: member,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update governing body member
// @route   PUT /api/about/governing-body/:id
// @access  Private (Admin only)
const updateGoverningBodyMember = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, role, bio, photoUrl, displayOrder, isActive } = req.body;

    const member = await prisma.governingBodyMember.update({
      where: { id },
      data: {
        name,
        role,
        bio,
        photoUrl: photoUrl || null, // Handle empty string as null
        displayOrder,
        isActive,
      },
    });

    res.status(200).json({
      success: true,
      data: member,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete governing body member
// @route   DELETE /api/about/governing-body/:id
// @access  Private (Admin only)
const deleteGoverningBodyMember = async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.governingBodyMember.delete({
      where: { id },
    });

    res.status(200).json({
      success: true,
      data: {},
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Reorder governing body members
// @route   PUT /api/about/governing-body/reorder
// @access  Private (Admin only)
const reorderGoverningBodyMembers = async (req, res, next) => {
  try {
    const { memberIds } = req.body; // Array of member IDs in new order

    if (!Array.isArray(memberIds)) {
      return res.status(400).json({
        success: false,
        error: "memberIds must be an array",
      });
    }

    // Update display order for each member
    const updatePromises = memberIds.map((memberId, index) =>
      prisma.governingBodyMember.update({
        where: { id: memberId },
        data: { displayOrder: index },
      })
    );

    await Promise.all(updatePromises);

    // Get updated members
    const members = await prisma.governingBodyMember.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    });

    res.status(200).json({
      success: true,
      data: members,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getAboutContent,
  updateAboutContent,
  getGoverningBody,
  createGoverningBodyMember,
  updateGoverningBodyMember,
  deleteGoverningBodyMember,
  reorderGoverningBodyMembers,
};
