const { PrismaClient } = require("@prisma/client");
const { validationResult } = require("express-validator");

const prisma = new PrismaClient();

// @desc    Get home page content
// @route   GET /api/home
// @access  Public
const getHomeContent = async (req, res, next) => {
  try {
    // Get home page content
    const homeContent = await prisma.homePageContent.findFirst({
      orderBy: { updatedAt: "desc" },
    });

    // Get upcoming events (next 3)
    const upcomingEvents = await prisma.event.findMany({
      where: {
        isUpcoming: true,
        date: {
          gte: new Date(),
        },
      },
      orderBy: { date: "asc" },
      take: 3,
    });

    // Get quick links
    const quickLinks = await prisma.quickLink.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    });

    // Get contact info for footer
    const contactInfo = await prisma.contactInfo.findFirst({
      orderBy: { updatedAt: "desc" },
    });

    res.status(200).json({
      success: true,
      data: {
        content: homeContent,
        upcomingEvents,
        quickLinks,
        contactInfo,
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update home page content
// @route   PUT /api/home/content
// @access  Private (Admin only)
const updateHomeContent = async (req, res, next) => {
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
      bannerHeadline,
      bannerIntro,
      introVideoUrl,
      introVideoCaption,
      EBIMSVideoUrl,
      EBIMSVideoCaption,
    } = req.body;

    // Check if content exists
    let homeContent = await prisma.homePageContent.findFirst();

    if (homeContent) {
      // Update existing content
      homeContent = await prisma.homePageContent.update({
        where: { id: homeContent.id },
        data: {
          bannerHeadline,
          bannerIntro,
          introVideoUrl,
          introVideoCaption,
          EBIMSVideoUrl,
          EBIMSVideoCaption,
        },
      });
    } else {
      // Create new content
      homeContent = await prisma.homePageContent.create({
        data: {
          bannerHeadline,
          bannerIntro,
          introVideoUrl,
          introVideoCaption,
          EBIMSVideoUrl,
          EBIMSVideoCaption,
        },
      });
    }

    res.status(200).json({
      success: true,
      data: homeContent,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get upcoming events
// @route   GET /api/home/events
// @access  Public
const getUpcomingEvents = async (req, res, next) => {
  try {
    const { limit = 3 } = req.query;

    const events = await prisma.event.findMany({
      where: {
        isUpcoming: true,
        date: {
          gte: new Date(),
        },
      },
      orderBy: { date: "asc" },
      take: parseInt(limit),
    });

    res.status(200).json({
      success: true,
      data: events,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create new event
// @route   POST /api/home/events
// @access  Private (Admin only)
const createEvent = async (req, res, next) => {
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

    const { title, description, date, imageUrl, isUpcoming = true } = req.body;

    const event = await prisma.event.create({
      data: {
        title,
        description,
        date: new Date(date),
        imageUrl,
        isUpcoming,
        authorId: req.user.id, // Add the authenticated user as the author
      },
    });

    res.status(201).json({
      success: true,
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update event
// @route   PUT /api/home/events/:id
// @access  Private (Admin only)
const updateEvent = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, date, imageUrl, isUpcoming } = req.body;

    const event = await prisma.event.update({
      where: { id },
      data: {
        title,
        description,
        date: date ? new Date(date) : undefined,
        imageUrl,
        isUpcoming,
      },
    });

    res.status(200).json({
      success: true,
      data: event,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete event
// @route   DELETE /api/home/events/:id
// @access  Private (Admin only)
const deleteEvent = async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.event.delete({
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

// @desc    Get quick links
// @route   GET /api/home/quick-links
// @access  Public
const getQuickLinks = async (req, res, next) => {
  try {
    const quickLinks = await prisma.quickLink.findMany({
      where: { isActive: true },
      orderBy: { displayOrder: "asc" },
    });

    res.status(200).json({
      success: true,
      data: quickLinks,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create quick link
// @route   POST /api/home/quick-links
// @access  Private (Admin only)
const createQuickLink = async (req, res, next) => {
  try {
    const { title, url, displayOrder = 0 } = req.body;

    const quickLink = await prisma.quickLink.create({
      data: {
        title,
        url,
        displayOrder,
      },
    });

    res.status(201).json({
      success: true,
      data: quickLink,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update quick link
// @route   PUT /api/home/quick-links/:id
// @access  Private (Admin only)
const updateQuickLink = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, url, displayOrder, isActive } = req.body;

    const quickLink = await prisma.quickLink.update({
      where: { id },
      data: {
        title,
        url,
        displayOrder,
        isActive,
      },
    });

    res.status(200).json({
      success: true,
      data: quickLink,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete quick link
// @route   DELETE /api/home/quick-links/:id
// @access  Private (Admin only)
const deleteQuickLink = async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.quickLink.delete({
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
};
