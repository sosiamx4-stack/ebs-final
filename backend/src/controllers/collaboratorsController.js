const { PrismaClient } = require('@prisma/client');
const { validationResult } = require('express-validator');

const prisma = new PrismaClient();

// @desc    Get all collaborators (partners and affiliating organizations)
// @route   GET /api/collaborators
// @access  Public
const getCollaborators = async (req, res, next) => {
  try {
    // Get partners with their tiers
    const partners = await prisma.partner.findMany({
      where: { isActive: true },
      include: {
        tier: true,
      },
      orderBy: [
        { tier: { displayOrder: 'asc' } },
        { name: 'asc' },
      ],
    });

    // Get affiliating organizations with their tiers
    const affiliatingOrganizations = await prisma.affiliatingOrganization.findMany({
      where: { isActive: true },
      include: {
        tier: true,
      },
      orderBy: [
        { tier: { displayOrder: 'asc' } },
        { name: 'asc' },
      ],
    });

    // Get partnership tiers
    const partnershipTiers = await prisma.partnershipTier.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
    });

    // Get affiliating tiers
    const affiliatingTiers = await prisma.affiliatingTier.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
    });

    res.status(200).json({
      success: true,
      data: {
        partners,
        affiliatingOrganizations,
        partnershipTiers,
        affiliatingTiers,
      },
    });
  } catch (error) {
    next(error);
  }
};

// PARTNERSHIP TIERS

// @desc    Get partnership tiers
// @route   GET /api/collaborators/partnership-tiers
// @access  Public
const getPartnershipTiers = async (req, res, next) => {
  try {
    const tiers = await prisma.partnershipTier.findMany({
      where: { isActive: true },
      include: {
        partners: {
          where: { isActive: true },
          orderBy: { name: 'asc' },
        },
      },
      orderBy: { displayOrder: 'asc' },
    });

    res.status(200).json({
      success: true,
      data: tiers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create partnership tier
// @route   POST /api/collaborators/partnership-tiers
// @access  Private (Admin only)
const createPartnershipTier = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
      });
    }

    const { name, description, displayStyle, displayOrder = 0 } = req.body;

    const tier = await prisma.partnershipTier.create({
      data: {
        name,
        description,
        displayStyle,
        displayOrder,
      },
    });

    res.status(201).json({
      success: true,
      data: tier,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update partnership tier
// @route   PUT /api/collaborators/partnership-tiers/:id
// @access  Private (Admin only)
const updatePartnershipTier = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, displayStyle, displayOrder, isActive } = req.body;

    const tier = await prisma.partnershipTier.update({
      where: { id },
      data: {
        name,
        description,
        displayStyle,
        displayOrder,
        isActive,
      },
    });

    res.status(200).json({
      success: true,
      data: tier,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete partnership tier
// @route   DELETE /api/collaborators/partnership-tiers/:id
// @access  Private (Admin only)
const deletePartnershipTier = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if tier has partners
    const partnersCount = await prisma.partner.count({
      where: { tierId: id },
    });

    if (partnersCount > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete tier with existing partners. Please reassign or remove partners first.',
      });
    }

    await prisma.partnershipTier.delete({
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

// PARTNERS

// @desc    Get partners
// @route   GET /api/collaborators/partners
// @access  Public
const getPartners = async (req, res, next) => {
  try {
    const { tierId } = req.query;

    const where = {
      isActive: true,
      ...(tierId && { tierId }),
    };

    const partners = await prisma.partner.findMany({
      where,
      include: {
        tier: true,
      },
      orderBy: [
        { tier: { displayOrder: 'asc' } },
        { name: 'asc' },
      ],
    });

    res.status(200).json({
      success: true,
      data: partners,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create partner
// @route   POST /api/collaborators/partners
// @access  Private (Admin only)
const createPartner = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
      });
    }

    const { name, description, logoUrl, websiteUrl, tier, tierId, isActive = true } = req.body;

    // Handle tier mapping - if tier name is provided, find the corresponding tier ID
    let finalTierId = tierId;
    if (tier && !tierId) {
      const tierRecord = await prisma.partnershipTier.findFirst({
        where: { name: tier }
      });
      finalTierId = tierRecord?.id;
    }

    // If no tier is specified, get the default tier (Silver)
    if (!finalTierId) {
      const defaultTier = await prisma.partnershipTier.findFirst({
        where: { name: "Silver" }
      });
      finalTierId = defaultTier?.id;
    }

    // If still no tier found, throw an error
    if (!finalTierId) {
      return res.status(400).json({
        success: false,
        error: "No valid partnership tier found. Please specify a valid tier."
      });
    }

    const partner = await prisma.partner.create({
      data: {
        name,
        description,
        logoUrl,
        websiteUrl,
        tierId: finalTierId,
        isActive,
      },
      include: {
        tier: true,
      },
    });

    res.status(201).json({
      success: true,
      data: partner,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update partner
// @route   PUT /api/collaborators/partners/:id
// @access  Private (Admin only)
const updatePartner = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, logoUrl, websiteUrl, tier, tierId, isActive } = req.body;

    // Handle tier mapping - if tier name is provided, find the corresponding tier ID
    let finalTierId = tierId;
    if (tier && !tierId) {
      const tierRecord = await prisma.partnershipTier.findFirst({
        where: { name: tier }
      });
      finalTierId = tierRecord?.id;
    }

    const partner = await prisma.partner.update({
      where: { id },
      data: {
        name,
        description,
        logoUrl,
        websiteUrl,
        tierId: finalTierId || undefined,
        isActive,
      },
      include: {
        tier: true,
      },
    });

    res.status(200).json({
      success: true,
      data: partner,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete partner
// @route   DELETE /api/collaborators/partners/:id
// @access  Private (Admin only)
const deletePartner = async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.partner.delete({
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

// AFFILIATING TIERS

// @desc    Get affiliating tiers
// @route   GET /api/collaborators/affiliating-tiers
// @access  Public
const getAffiliatingTiers = async (req, res, next) => {
  try {
    const tiers = await prisma.affiliatingTier.findMany({
      where: { isActive: true },
      include: {
        organizations: {
          where: { isActive: true },
          orderBy: { name: 'asc' },
        },
      },
      orderBy: { displayOrder: 'asc' },
    });

    res.status(200).json({
      success: true,
      data: tiers,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create affiliating tier
// @route   POST /api/collaborators/affiliating-tiers
// @access  Private (Admin only)
const createAffiliatingTier = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
      });
    }

    const { name, description, displayStyle, displayOrder = 0 } = req.body;

    const tier = await prisma.affiliatingTier.create({
      data: {
        name,
        description,
        displayStyle,
        displayOrder,
      },
    });

    res.status(201).json({
      success: true,
      data: tier,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update affiliating tier
// @route   PUT /api/collaborators/affiliating-tiers/:id
// @access  Private (Admin only)
const updateAffiliatingTier = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, displayStyle, displayOrder, isActive } = req.body;

    const tier = await prisma.affiliatingTier.update({
      where: { id },
      data: {
        name,
        description,
        displayStyle,
        displayOrder,
        isActive,
      },
    });

    res.status(200).json({
      success: true,
      data: tier,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete affiliating tier
// @route   DELETE /api/collaborators/affiliating-tiers/:id
// @access  Private (Admin only)
const deleteAffiliatingTier = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Check if tier has organizations
    const organizationsCount = await prisma.affiliatingOrganization.count({
      where: { tierId: id },
    });

    if (organizationsCount > 0) {
      return res.status(400).json({
        success: false,
        error: 'Cannot delete tier with existing organizations. Please reassign or remove organizations first.',
      });
    }

    await prisma.affiliatingTier.delete({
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

// AFFILIATING ORGANIZATIONS

// @desc    Get affiliating organizations
// @route   GET /api/collaborators/affiliating-organizations
// @access  Public
const getAffiliatingOrganizations = async (req, res, next) => {
  try {
    const { tierId } = req.query;

    const where = {
      isActive: true,
      ...(tierId && { tierId }),
    };

    const organizations = await prisma.affiliatingOrganization.findMany({
      where,
      include: {
        tier: true,
      },
      orderBy: [
        { tier: { displayOrder: 'asc' } },
        { name: 'asc' },
      ],
    });

    res.status(200).json({
      success: true,
      data: organizations,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create affiliating organization
// @route   POST /api/collaborators/affiliating-organizations
// @access  Private (Admin only)
const createAffiliatingOrganization = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
      });
    }

    const { name, description, logoUrl, websiteUrl, tier, tierId } = req.body;

    // Handle tier mapping - if tier name is provided, find the corresponding tier ID
    let finalTierId = tierId;
    if (tier && !tierId) {
      const tierRecord = await prisma.affiliatingTier.findFirst({
        where: { name: tier }
      });
      finalTierId = tierRecord?.id;
    }

    // If no tier is specified, get the default tier (Industry Associate)
    if (!finalTierId) {
      const defaultTier = await prisma.affiliatingTier.findFirst({
        where: { name: "Industry Associate" }
      });
      finalTierId = defaultTier?.id;
    }

    // If still no tier found, throw an error
    if (!finalTierId) {
      return res.status(400).json({
        success: false,
        error: "No valid affiliating tier found. Please specify a valid tier."
      });
    }

    const organization = await prisma.affiliatingOrganization.create({
      data: {
        name,
        description,
        logoUrl,
        websiteUrl,
        tierId: finalTierId,
      },
      include: {
        tier: true,
      },
    });

    res.status(201).json({
      success: true,
      data: organization,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update affiliating organization
// @route   PUT /api/collaborators/affiliating-organizations/:id
// @access  Private (Admin only)
const updateAffiliatingOrganization = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { name, description, logoUrl, websiteUrl, tier, tierId, isActive } = req.body;

    // Handle tier mapping - if tier name is provided, find the corresponding tier ID
    let finalTierId = tierId;
    if (tier && !tierId) {
      const tierRecord = await prisma.affiliatingTier.findFirst({
        where: { name: tier }
      });
      finalTierId = tierRecord?.id;
    }

    const organization = await prisma.affiliatingOrganization.update({
      where: { id },
      data: {
        name,
        description,
        logoUrl,
        websiteUrl,
        tierId: finalTierId || undefined,
        isActive,
      },
      include: {
        tier: true,
      },
    });

    res.status(200).json({
      success: true,
      data: organization,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete affiliating organization
// @route   DELETE /api/collaborators/affiliating-organizations/:id
// @access  Private (Admin only)
const deleteAffiliatingOrganization = async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.affiliatingOrganization.delete({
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

module.exports = {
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
};
