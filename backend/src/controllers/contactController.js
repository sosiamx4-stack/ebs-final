const { PrismaClient } = require("@prisma/client");
const { validationResult } = require("express-validator");
const {
  sendContactFormEmail,
  sendAutoReplyEmail,
} = require("../services/emailService");

const prisma = new PrismaClient();

// ================================
// GET /api/contact - Get contact info
// ================================
const getContactInfo = async (req, res, next) => {
  try {
    const contactInfo = await prisma.contactInfo.findFirst({
      orderBy: { updatedAt: "desc" },
    });

    res.status(200).json({ success: true, data: contactInfo });
  } catch (error) {
    next(error);
  }
};

// ================================
// PUT /api/contact/info - Update contact info (Admin)
// ================================
const updateContactInfo = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: errors.array(),
      });
    }

    const { email, phone, address, mapEmbedCode, socialLinks } = req.body;
    const socialLinksString =
      typeof socialLinks === "object" && socialLinks !== null
        ? JSON.stringify(socialLinks)
        : socialLinks;

    let contactInfo = await prisma.contactInfo.findFirst();

    if (contactInfo) {
      contactInfo = await prisma.contactInfo.update({
        where: { id: contactInfo.id },
        data: { email, phone, address, mapEmbedCode, socialLinks: socialLinksString },
      });
    } else {
      contactInfo = await prisma.contactInfo.create({
        data: { email, phone, address, mapEmbedCode, socialLinks: socialLinksString },
      });
    }

    res.status(200).json({ success: true, data: contactInfo });
  } catch (error) {
    next(error);
  }
};

// ================================
// POST /api/contact/submit - Submit contact form
// ================================
const submitContactForm = async (req, res, next) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({
        success: false,
        error: "Validation failed",
        details: errors.array(),
      });
    }

    const { name, email, organization, message, honeypot } = req.body;

    if (honeypot) {
      return res.status(400).json({ success: false, error: "Spam detected" });
    }

    const spamKeywords = [
      "porn","sex","xxx","nude","erotic","adult","fetish","masturbate",
      "cum","anal","boobs","dick","pussy","fuck","shit","bitch","asshole",
      "damn","cunt","nigger","fag","slut","whore","viagra","cialis",
      "i will kill you","die","murder","stab","shoot","hurt you","assassinate",
      "bomb","attack","rape","terrorist","kill"
    ];

    const messageText = `${name} ${email} ${organization || ""} ${message}`.toLowerCase();
    if (spamKeywords.some((kw) => messageText.includes(kw))) {
      return res.status(400).json({
        success: false,
        error: "Message contains inappropriate content.",
      });
    }

    const links = (message.match(/https?:\/\/[^\s]+/gi) || []);
    if (links.length > 3) {
      return res.status(400).json({ success: false, error: "Message contains too many links." });
    }

    if (/(.)\1{4,}/g.test(message)) {
      return res.status(400).json({ success: false, error: "Message contains invalid formatting." });
    }

    if (message.length < 10 || message.length > 2000) {
      return res.status(400).json({
        success: false,
        error: "Message length must be between 10 and 2000 characters.",
      });
    }

    // Save message to DB
    const contactMessage = await prisma.contactMessage.create({
      data: { name, email, organization, message },
    });

    // Respond immediately to client
    res.status(201).json({
      success: true,
      message: "Your message has been sent successfully. We will get back to you soon.",
      data: { id: contactMessage.id, submittedAt: contactMessage.createdAt },
    });

    // Fire-and-forget emails
    sendContactFormEmail({ name, email, organization, message }).catch((err) =>
      console.error("Failed to send contact form email:", err)
    );

    sendAutoReplyEmail({ name, email }).catch((err) =>
      console.error("Failed to send auto-reply email:", err)
    );
  } catch (error) {
    next(error);
  }
};

// ================================
// GET /api/contact/messages - Get messages (Admin)
// ================================
const getContactMessages = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, isRead } = req.query;
    const skip = (parseInt(page) - 1) * parseInt(limit);

    const where = { ...(isRead !== undefined && { isRead: isRead === "true" }) };

    const messages = await prisma.contactMessage.findMany({
      where,
      orderBy: { createdAt: "desc" },
      skip,
      take: parseInt(limit),
    });

    const total = await prisma.contactMessage.count({ where });

    res.status(200).json({
      success: true,
      data: {
        messages,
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

// ================================
// GET /api/contact/messages/:id - Get single message
// ================================
const getContactMessage = async (req, res, next) => {
  try {
    const { id } = req.params;

    const message = await prisma.contactMessage.findUnique({ where: { id } });
    if (!message) {
      return res.status(404).json({ success: false, error: "Contact message not found" });
    }

    res.status(200).json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
};

// ================================
// PUT /api/contact/messages/:id/read - Mark as read/unread
// ================================
const markMessageAsRead = async (req, res, next) => {
  try {
    const { id } = req.params;
    const { isRead = true } = req.body;

    const message = await prisma.contactMessage.update({
      where: { id },
      data: { isRead },
    });

    res.status(200).json({ success: true, data: message });
  } catch (error) {
    next(error);
  }
};

// ================================
// DELETE /api/contact/messages/:id - Delete message
// ================================
const deleteContactMessage = async (req, res, next) => {
  try {
    const { id } = req.params;

    await prisma.contactMessage.delete({ where: { id } });

    res.status(200).json({ success: true, data: {} });
  } catch (error) {
    next(error);
  }
};

// ================================
// GET /api/contact/stats - Contact stats (Admin)
// ================================
const getContactStats = async (req, res, next) => {
  try {
    const totalMessages = await prisma.contactMessage.count();
    const unreadMessages = await prisma.contactMessage.count({ where: { isRead: false } });
    const readMessages = await prisma.contactMessage.count({ where: { isRead: true } });

    const thirtyDaysAgo = new Date();
    thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30);

    const recentMessages = await prisma.contactMessage.count({
      where: { createdAt: { gte: thirtyDaysAgo } },
    });

    res.status(200).json({
      success: true,
      data: { totalMessages, unreadMessages, readMessages, recentMessages },
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getContactInfo,
  updateContactInfo,
  submitContactForm,
  getContactMessages,
  getContactMessage,
  markMessageAsRead,
  deleteContactMessage,
  getContactStats,
};
