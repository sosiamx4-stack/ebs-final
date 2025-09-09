const { PrismaClient } = require("@prisma/client");
const { validationResult } = require("express-validator");

const prisma = new PrismaClient();

// @desc    Get all media content
// @route   GET /api/media
// @access  Public
const getMediaContent = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, type } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    let data = {};

    if (!type || type === "news") {
      // Get news articles
      const newsArticles = await prisma.newsArticle.findMany({
        where: { isPublished: true },
        include: {
          author: {
            select: { firstName: true, lastName: true },
          },
        },
        orderBy: { publishDate: "desc" },
        skip: type === "news" ? skip : 0,
        take: type === "news" ? parseInt(limit) : 5,
      });

      const newsCount = await prisma.newsArticle.count({
        where: { isPublished: true },
      });

      data.news = {
        articles: newsArticles,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: newsCount,
          pages: Math.ceil(newsCount / parseInt(limit)),
        },
      };
    }

    if (!type || type === "events") {
      // Get events
      const events = await prisma.event.findMany({
        include: {
          author: {
            select: { firstName: true, lastName: true },
          },
        },
        orderBy: { date: "desc" },
        skip: type === "events" ? skip : 0,
        take: type === "events" ? parseInt(limit) : 5,
      });

      const eventsCount = await prisma.event.count();

      data.events = {
        archives: events, // Keep the same property name for frontend compatibility
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: eventsCount,
          pages: Math.ceil(eventsCount / parseInt(limit)),
        },
      };
    }

    if (!type || type === "magazines") {
      // Get magazine issues
      const magazineIssues = await prisma.magazineIssue.findMany({
        include: {
          author: {
            select: { firstName: true, lastName: true },
          },
        },
        orderBy: { publishDate: "desc" },
        skip: type === "magazines" ? skip : 0,
        take: type === "magazines" ? parseInt(limit) : 5,
      });

      const magazinesCount = await prisma.magazineIssue.count();

      data.magazines = {
        issues: magazineIssues,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: magazinesCount,
          pages: Math.ceil(magazinesCount / parseInt(limit)),
        },
      };
    }

    if (!type || type === "research") {
      // Get research papers
      const researchPapers = await prisma.researchPaper.findMany({
        include: {
          author: {
            select: { firstName: true, lastName: true },
          },
        },
        orderBy: { publishDate: "desc" },
        skip: type === "research" ? skip : 0,
        take: type === "research" ? parseInt(limit) : 5,
      });

      const researchCount = await prisma.researchPaper.count();

      data.research = {
        papers: researchPapers,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: researchCount,
          pages: Math.ceil(researchCount / parseInt(limit)),
        },
      };
    }

    if (!type || type === "webinars") {
      // Get webinar records
      const webinarRecords = await prisma.webinarRecord.findMany({
        include: {
          author: {
            select: { firstName: true, lastName: true },
          },
        },
        orderBy: { date: "desc" },
        skip: type === "webinars" ? skip : 0,
        take: type === "webinars" ? parseInt(limit) : 5,
      });

      const webinarsCount = await prisma.webinarRecord.count();

      data.webinars = {
        records: webinarRecords,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total: webinarsCount,
          pages: Math.ceil(webinarsCount / parseInt(limit)),
        },
      };
    }

    res.status(200).json({
      success: true,
      data,
    });
  } catch (error) {
    next(error);
  }
};

// NEWS ARTICLES

// @desc    Get news articles
// @route   GET /api/media/news
// @access  Public
const getNewsArticles = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      isPublished: true,
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { excerpt: { contains: search, mode: "insensitive" } },
          { content: { contains: search, mode: "insensitive" } },
        ],
      }),
    };

    const articles = await prisma.newsArticle.findMany({
      where,
      include: {
        author: {
          select: { firstName: true, lastName: true },
        },
      },
      orderBy: { publishDate: "desc" },
      skip,
      take: parseInt(limit),
    });

    const total = await prisma.newsArticle.count({ where });

    res.status(200).json({
      success: true,
      data: {
        articles,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single news article
// @route   GET /api/media/news/:id
// @access  Public
const getNewsArticle = async (req, res, next) => {
  try {
    const { id } = req.params;

    const article = await prisma.newsArticle.findUnique({
      where: { id },
      include: {
        author: {
          select: { firstName: true, lastName: true },
        },
      },
    });

    if (!article) {
      return res.status(404).json({
        success: false,
        error: "News article not found",
      });
    }

    if (!article.isPublished) {
      return res.status(404).json({
        success: false,
        error: "News article not found",
      });
    }

    res.status(200).json({
      success: true,
      data: article,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create news article
// @route   POST /api/media/news
// @access  Private (Admin only)
const createNewsArticle = async (req, res, next) => {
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
      title,
      excerpt,
      content,
      imageUrl,
      source,
      author, // This is just for display, not stored separately
      citation,
      publishDate,
      isPublished = false,
    } = req.body;

    const article = await prisma.newsArticle.create({
      data: {
        title,
        excerpt,
        content,
        imageUrl,
        source,
        citation,
        publishDate: publishDate ? new Date(publishDate) : new Date(),
        isPublished,
        authorId: req.user.id,
      },
      include: {
        author: {
          select: { firstName: true, lastName: true },
        },
      },
    });

    res.status(201).json({
      success: true,
      data: article,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update news article
// @route   PUT /api/media/news/:id
// @access  Private (Admin only)
const updateNewsArticle = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      title,
      excerpt,
      content,
      imageUrl,
      source,
      citation,
      publishDate,
      isPublished,
    } = req.body;

    const article = await prisma.newsArticle.update({
      where: { id },
      data: {
        title,
        excerpt,
        content,
        imageUrl,
        source,
        citation,
        publishDate: publishDate ? new Date(publishDate) : undefined,
        isPublished,
      },
      include: {
        author: {
          select: { firstName: true, lastName: true },
        },
      },
    });

    res.status(200).json({
      success: true,
      data: article,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete news article
// @route   DELETE /api/media/news/:id
// @access  Private (Admin only)
const deleteNewsArticle = async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.newsArticle.delete({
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

// EVENT ARCHIVES

// @desc    Get event archives
// @route   GET /api/media/events
// @access  Public
const getEventArchives = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ],
      }),
    };

    const events = await prisma.event.findMany({
      where,
      include: {
        author: {
          select: { firstName: true, lastName: true },
        },
      },
      orderBy: { date: "desc" },
      skip,
      take: parseInt(limit),
    });

    const total = await prisma.event.count({ where });

    res.status(200).json({
      success: true,
      data: {
        events,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create event archive
// @route   POST /api/media/events
// @access  Private (Admin only)
const createEventArchive = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: errors.array(),
      });
    }

    const { title, description, date, imageUrl, location } = req.body;

    const event = await prisma.event.create({
      data: {
        title,
        description,
        date: new Date(date),
        imageUrl,
        isUpcoming: new Date(date) > new Date(), // Set based on date
        authorId: req.user.id,
      },
      include: {
        author: {
          select: { firstName: true, lastName: true },
        },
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

// @desc    Update event archive
// @route   PUT /api/media/events/:id
// @access  Private (Admin only)
const updateEventArchive = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, date, imageUrl } = req.body;

    const event = await prisma.event.update({
      where: { id },
      data: {
        title,
        description,
        date: date ? new Date(date) : undefined,
        imageUrl,
      },
      include: {
        author: {
          select: { firstName: true, lastName: true },
        },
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

// @desc    Delete event archive
// @route   DELETE /api/media/events/:id
// @access  Private (Admin only)
const deleteEventArchive = async (req, res, next) => {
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

// MAGAZINE ISSUES

// @desc    Get magazine issues
// @route   GET /api/media/magazines
// @access  Public
const getMagazineIssues = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      ...(search && {
        title: { contains: search, mode: "insensitive" },
      }),
    };

    const magazines = await prisma.magazineIssue.findMany({
      where,
      include: {
        author: {
          select: { firstName: true, lastName: true },
        },
      },
      orderBy: { publishDate: "desc" },
      skip,
      take: parseInt(limit),
    });

    const total = await prisma.magazineIssue.count({ where });

    res.status(200).json({
      success: true,
      data: {
        magazines,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create magazine issue
// @route   POST /api/media/magazines
// @access  Private (Admin only)
const createMagazineIssue = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: errors.array(),
      });
    }

    const { title, publishDate, pdfUrl, description } = req.body;

    const magazine = await prisma.magazineIssue.create({
      data: {
        title,
        publishDate: new Date(publishDate),
        pdfUrl,
        coverImageUrl: null, // Optional field, can be null
        authorId: req.user.id,
      },
      include: {
        author: {
          select: { firstName: true, lastName: true },
        },
      },
    });

    res.status(201).json({
      success: true,
      data: magazine,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update magazine issue
// @route   PUT /api/media/magazines/:id
// @access  Private (Admin only)
const updateMagazineIssue = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, publishDate, pdfUrl, coverImageUrl } = req.body;

    const magazine = await prisma.magazineIssue.update({
      where: { id },
      data: {
        title,
        publishDate: publishDate ? new Date(publishDate) : undefined,
        pdfUrl,
        coverImageUrl,
      },
      include: {
        author: {
          select: { firstName: true, lastName: true },
        },
      },
    });

    res.status(200).json({
      success: true,
      data: magazine,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete magazine issue
// @route   DELETE /api/media/magazines/:id
// @access  Private (Admin only)
const deleteMagazineIssue = async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.magazineIssue.delete({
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

// RESEARCH PAPERS

// @desc    Get research papers
// @route   GET /api/media/research
// @access  Public
const getResearchPapers = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { authors: { contains: search, mode: "insensitive" } },
        ],
      }),
    };

    const papers = await prisma.researchPaper.findMany({
      where,
      include: {
        author: {
          select: { firstName: true, lastName: true },
        },
      },
      orderBy: { publishDate: "desc" },
      skip,
      take: parseInt(limit),
    });

    const total = await prisma.researchPaper.count({ where });

    res.status(200).json({
      success: true,
      data: {
        papers,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create research paper
// @route   POST /api/media/research
// @access  Private (Admin only)
const createResearchPaper = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: errors.array(),
      });
    }

    const {
      title,
      authors,
      publishDate,
      pdfUrl,
      externalUrl,
      source,
      citation,
    } = req.body;

    const paper = await prisma.researchPaper.create({
      data: {
        title,
        authors,
        publishDate: new Date(publishDate),
        pdfUrl,
        externalUrl,
        source,
        citation,
        authorId: req.user.id,
      },
      include: {
        author: {
          select: { firstName: true, lastName: true },
        },
      },
    });

    res.status(201).json({
      success: true,
      data: paper,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update research paper
// @route   PUT /api/media/research/:id
// @access  Private (Admin only)
const updateResearchPaper = async (req, res, next) => {
  try {
    const { id } = req.params;
    const {
      title,
      authors,
      publishDate,
      pdfUrl,
      externalUrl,
      source,
      citation,
    } = req.body;

    const paper = await prisma.researchPaper.update({
      where: { id },
      data: {
        title,
        authors,
        publishDate: publishDate ? new Date(publishDate) : undefined,
        pdfUrl,
        externalUrl,
        source,
        citation,
      },
      include: {
        author: {
          select: { firstName: true, lastName: true },
        },
      },
    });

    res.status(200).json({
      success: true,
      data: paper,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete research paper
// @route   DELETE /api/media/research/:id
// @access  Private (Admin only)
const deleteResearchPaper = async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.researchPaper.delete({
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

// WEBINAR RECORDS

// @desc    Get webinar records
// @route   GET /api/media/webinars
// @access  Public
const getWebinarRecords = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, search } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = {
      ...(search && {
        OR: [
          { title: { contains: search, mode: "insensitive" } },
          { description: { contains: search, mode: "insensitive" } },
        ],
      }),
    };

    const webinars = await prisma.webinarRecord.findMany({
      where,
      include: {
        author: {
          select: { firstName: true, lastName: true },
        },
      },
      orderBy: { date: "desc" },
      skip,
      take: parseInt(limit),
    });

    const total = await prisma.webinarRecord.count({ where });

    res.status(200).json({
      success: true,
      data: {
        webinars,
        pagination: {
          page: parseInt(page),
          limit: parseInt(limit),
          total,
          pages: Math.ceil(total / parseInt(limit)),
        },
      },
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Create webinar record
// @route   POST /api/media/webinars
// @access  Private (Admin only)
const createWebinarRecord = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: errors.array(),
      });
    }

    const { title, description, linkUrl, date } = req.body;

    const webinar = await prisma.webinarRecord.create({
      data: {
        title,
        description,
        webinarUrl: linkUrl, // Map linkUrl to webinarUrl for the database
        date: new Date(date),
        authorId: req.user.id,
      },
      include: {
        author: {
          select: { firstName: true, lastName: true },
        },
      },
    });

    res.status(201).json({
      success: true,
      data: webinar,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update webinar record
// @route   PUT /api/media/webinars/:id
// @access  Private (Admin only)
const updateWebinarRecord = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { title, description, linkUrl, date } = req.body;

    const webinar = await prisma.webinarRecord.update({
      where: { id },
      data: {
        title,
        description,
        webinarUrl,
        date: date ? new Date(date) : undefined,
      },
      include: {
        author: {
          select: { firstName: true, lastName: true },
        },
      },
    });

    res.status(200).json({
      success: true,
      data: webinar,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete webinar record
// @route   DELETE /api/media/webinars/:id
// @access  Private (Admin only)
const deleteWebinarRecord = async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.webinarRecord.delete({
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
};
