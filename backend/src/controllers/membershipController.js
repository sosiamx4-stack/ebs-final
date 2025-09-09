const { PrismaClient } = require('@prisma/client');
const { validationResult } = require('express-validator');

const prisma = new PrismaClient();

// @desc    Get all membership types
// @route   GET /api/membership
// @access  Public
const getMembershipTypes = async (req, res, next) => {
  try {
    const membershipTypes = await prisma.membershipType.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
    });

    // Parse benefits JSON string to array and include additional fields
    const parsedMembershipTypes = membershipTypes.map(type => ({
      ...type,
      title: type.name, // Map name to title for frontend compatibility
      benefits: type.benefits ? JSON.parse(type.benefits) : [],
      steps: type.instructions ? type.instructions.split('\n').filter(step => step.trim()) : [],
      // Use stored price or default to empty string
      price: type.price || '',
      // Add default values for additional fields that aren't stored in DB
      color: 'blue',
      note: '',
      featured: false,
    }));

    res.status(200).json({
      success: true,
      data: parsedMembershipTypes,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single membership type
// @route   GET /api/membership/:id
// @access  Public
const getMembershipType = async (req, res, next) => {
  try {
    const { id } = req.params;

    const membershipType = await prisma.membershipType.findUnique({
      where: { id },
    });

    if (!membershipType) {
      return res.status(404).json({
        success: false,
        error: 'Membership type not found',
      });
    }

    if (!membershipType.isActive) {
      return res.status(404).json({
        success: false,
        error: 'Membership type not found',
      });
    }

    // Parse benefits JSON string to array and include additional fields
    const parsedMembershipType = {
      ...membershipType,
      title: membershipType.name, // Map name to title for frontend compatibility
      benefits: membershipType.benefits ? JSON.parse(membershipType.benefits) : [],
      steps: membershipType.instructions ? membershipType.instructions.split('\n').filter(step => step.trim()) : [],
      // Add default values for additional fields that aren't stored in DB
      price: '',
      color: 'blue',
      note: '',
      featured: false,
    };

    res.status(200).json({
      success: true,
      data: parsedMembershipType,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create membership type
// @route   POST /api/membership
// @access  Private (Admin only)
const createMembershipType = async (req, res, next) => {
  try {
    console.log('POST /api/membership - Request body:', JSON.stringify(req.body, null, 2));

    // Check for validation errors
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      console.log('Validation errors:', errors.array());
      return res.status(400).json({
        success: false,
        error: 'Validation failed',
        details: errors.array(),
      });
    }

    const {
      title,
      description,
      price,
      color,
      benefits,
      steps,
      formUrl,
      note,
      featured = false,
      displayOrder = 0,
      isActive = true,
    } = req.body;

    console.log('Extracted fields:', { title, description, price, color, benefits, steps, formUrl, note, featured, displayOrder, isActive });

    // Filter out empty strings from arrays
    const filteredBenefits = benefits ? benefits.filter(b => b && b.trim()) : [];
    const filteredSteps = steps ? steps.filter(s => s && s.trim()) : [];

    console.log('Filtered arrays:', { filteredBenefits, filteredSteps });

    // Validate that we have at least one benefit and step after filtering
    if (filteredBenefits.length === 0) {
      console.log('Error: No benefits after filtering');
      return res.status(400).json({
        success: false,
        error: 'At least one benefit is required',
      });
    }

    if (filteredSteps.length === 0) {
      console.log('Error: No steps after filtering');
      return res.status(400).json({
        success: false,
        error: 'At least one step is required',
      });
    }

    const membershipType = await prisma.membershipType.create({
      data: {
        name: title, // Map title to name for database
        description,
        price,
        benefits: JSON.stringify(filteredBenefits), // Convert filtered array to JSON string
        instructions: filteredSteps.join('\n'), // Convert filtered steps array to instructions string
        formUrl,
        displayOrder,
        isActive,
      },
    });

    // Parse benefits back to array for response and include additional fields
    const parsedMembershipType = {
      ...membershipType,
      title: membershipType.name, // Map name back to title for frontend
      benefits: JSON.parse(membershipType.benefits),
      steps: membershipType.instructions ? membershipType.instructions.split('\n').filter(step => step.trim()) : [],
      // Include additional fields in response even if not stored in DB
      price: price || '',
      color: color || 'blue',
      note: note || '',
      featured: featured,
    };

    res.status(201).json({
      success: true,
      data: parsedMembershipType,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update membership type
// @route   PUT /api/membership/:id
// @access  Private (Admin only)
const updateMembershipType = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      title,
      description,
      price,
      color,
      benefits,
      steps,
      formUrl,
      note,
      featured,
      displayOrder,
      isActive,
    } = req.body;

    // Filter out empty strings from arrays if provided
    const filteredBenefits = benefits ? benefits.filter(b => b && b.trim()) : undefined;
    const filteredSteps = steps ? steps.filter(s => s && s.trim()) : undefined;

    const membershipType = await prisma.membershipType.update({
      where: { id },
      data: {
        name: title || undefined, // Map title to name for database
        description,
        price,
        benefits: filteredBenefits ? JSON.stringify(filteredBenefits) : undefined, // Convert filtered array to JSON string
        instructions: filteredSteps ? filteredSteps.join('\n') : undefined, // Convert filtered steps array to instructions string
        formUrl,
        displayOrder,
        isActive,
      },
    });

    // Parse benefits back to array for response and include additional fields
    const parsedMembershipType = {
      ...membershipType,
      title: membershipType.name, // Map name back to title for frontend
      benefits: membershipType.benefits ? JSON.parse(membershipType.benefits) : [],
      steps: membershipType.instructions ? membershipType.instructions.split('\n').filter(step => step.trim()) : [],
      // Include additional fields in response
      price: price || '',
      color: color || 'blue',
      note: note || '',
      featured: featured !== undefined ? featured : false,
    };

    res.status(200).json({
      success: true,
      data: parsedMembershipType,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete membership type
// @route   DELETE /api/membership/:id
// @access  Private (Admin only)
const deleteMembershipType = async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.membershipType.delete({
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

// @desc    Reorder membership types
// @route   PUT /api/membership/reorder
// @access  Private (Admin only)
const reorderMembershipTypes = async (req, res, next) => {
  try {
    const { membershipTypeIds } = req.body; // Array of membership type IDs in new order

    if (!Array.isArray(membershipTypeIds)) {
      return res.status(400).json({
        success: false,
        error: 'membershipTypeIds must be an array',
      });
    }

    // Update display order for each membership type
    const updatePromises = membershipTypeIds.map((typeId, index) =>
      prisma.membershipType.update({
        where: { id: typeId },
        data: { displayOrder: index },
      })
    );

    await Promise.all(updatePromises);

    // Get updated membership types
    const membershipTypes = await prisma.membershipType.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: 'asc' },
    });

    res.status(200).json({
      success: true,
      data: membershipTypes,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get membership type by name (for specific types like Regular, Student)
// @route   GET /api/membership/type/:name
// @access  Public
const getMembershipTypeByName = async (req, res, next) => {
  try {
    const { name } = req.params;

    const membershipType = await prisma.membershipType.findFirst({
      where: {
        name: {
          equals: name,
          mode: 'insensitive',
        },
        isActive: true,
      },
    });

    if (!membershipType) {
      return res.status(404).json({
        success: false,
        error: 'Membership type not found',
      });
    }

    res.status(200).json({
      success: true,
      data: membershipType,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get all membership types for admin (including inactive)
// @route   GET /api/membership/admin/all
// @access  Private (Admin only)
const getAllMembershipTypesAdmin = async (req, res, next) => {
  try {
    const membershipTypes = await prisma.membershipType.findMany({
      orderBy: { displayOrder: 'asc' },
    });

    // Parse benefits JSON string to array and include additional fields
    const parsedMembershipTypes = membershipTypes.map(type => ({
      ...type,
      title: type.name, // Map name to title for frontend compatibility
      benefits: type.benefits ? JSON.parse(type.benefits) : [],
      steps: type.instructions ? type.instructions.split('\n').filter(step => step.trim()) : [],
      // Add default values for additional fields that aren't stored in DB
      price: '',
      color: 'blue',
      note: '',
      featured: false,
    }));

    res.status(200).json({
      success: true,
      data: parsedMembershipTypes,
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getMembershipTypes,
  getMembershipType,
  createMembershipType,
  updateMembershipType,
  deleteMembershipType,
  reorderMembershipTypes,
  getMembershipTypeByName,
  getAllMembershipTypesAdmin,
};
