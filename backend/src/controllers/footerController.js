const { PrismaClient } = require("@prisma/client");
const prisma = new PrismaClient();

// @desc    Get footer content
// @route   GET /api/footer
// @access  Public
const getFooterContent = async (req, res, next) => {
  try {
    let footerContent = await prisma.footerContent.findFirst({
      where: { isActive: true },
      orderBy: { updatedAt: "desc" },
    });

    // If no footer content exists, create default
    if (!footerContent) {
      const defaultQuickLinks = [
        { name: "About Us", href: "/about" },
        { name: "Media", href: "/media" },
        { name: "Membership", href: "/membership" },
        { name: "Collaborators", href: "/collaborators" },
        { name: "Contact", href: "/contact" },
      ];

      const defaultSocialLinks = [
        { platform: "Facebook", url: "#" },
        { platform: "Twitter", url: "#" },
        { platform: "X", url: "#" },
        { platform: "LinkedIn", url: "#" },
        { platform: "Instagram", url: "#" },
        { platform: "Telegram", url: "#" },
      ];

      footerContent = await prisma.footerContent.create({
        data: {
          companyName: "Ethiopian EBIMS Society",
          companyDescription:
            "Advancing the Ethiopian construction industry through Building Information Modeling. We bring innovation, collaboration, and excellence to every project.",
          quickLinks: JSON.stringify(defaultQuickLinks),
          socialLinks: JSON.stringify(defaultSocialLinks),
          copyrightText: "© 2024 Ethiopian EBIMS Society. All rights reserved.",
          privacyPolicyUrl: "/privacy",
          termsOfServiceUrl: "/terms",
          isActive: true,
        },
      });
    }

    // Parse JSON fields for frontend
    const parsedContent = {
      ...footerContent,
      quickLinks: JSON.parse(footerContent.quickLinks),
      socialLinks: JSON.parse(footerContent.socialLinks),
    };

    res.status(200).json({
      success: true,
      data: parsedContent,
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update footer content
// @route   PUT /api/footer
// @access  Private (Admin)
const updateFooterContent = async (req, res, next) => {
  try {
    const {
      companyName,
      companyDescription,
      quickLinks,
      socialLinks,
      copyrightText,
      privacyPolicyUrl,
      termsOfServiceUrl,
    } = req.body;

    // Validate and stringify JSON fields
    let quickLinksString = "[]";
    let socialLinksString = "[]";

    if (quickLinks) {
      if (Array.isArray(quickLinks)) {
        quickLinksString = JSON.stringify(quickLinks);
      } else if (typeof quickLinks === "string") {
        // Validate it's valid JSON
        JSON.parse(quickLinks);
        quickLinksString = quickLinks;
      }
    }

    if (socialLinks) {
      if (Array.isArray(socialLinks)) {
        socialLinksString = JSON.stringify(socialLinks);
      } else if (typeof socialLinks === "string") {
        // Validate it's valid JSON
        JSON.parse(socialLinks);
        socialLinksString = socialLinks;
      } else if (typeof socialLinks === "object" && socialLinks !== null) {
        // Convert object format to array format for backward compatibility
        const socialLinksArray = Object.entries(socialLinks).map(
          ([platform, url]) => ({
            platform: platform.charAt(0).toUpperCase() + platform.slice(1),
            url,
          })
        );
        socialLinksString = JSON.stringify(socialLinksArray);
      }
    }

    // Get current footer content or create new one
    let footerContent = await prisma.footerContent.findFirst({
      where: { isActive: true },
    });

    if (footerContent) {
      // Update existing
      footerContent = await prisma.footerContent.update({
        where: { id: footerContent.id },
        data: {
          companyName: companyName || footerContent.companyName,
          companyDescription:
            companyDescription || footerContent.companyDescription,
          quickLinks: quickLinksString,
          socialLinks: socialLinksString,
          copyrightText: copyrightText || footerContent.copyrightText,
          privacyPolicyUrl: privacyPolicyUrl || footerContent.privacyPolicyUrl,
          termsOfServiceUrl:
            termsOfServiceUrl || footerContent.termsOfServiceUrl,
          updatedAt: new Date(),
        },
      });
    } else {
      // Create new
      footerContent = await prisma.footerContent.create({
        data: {
          companyName: companyName || "Ethiopian EBIMS Society",
          companyDescription:
            companyDescription ||
            "Advancing the Ethiopian construction industry through Building Information Modeling.",
          quickLinks: quickLinksString,
          socialLinks: socialLinksString,
          copyrightText:
            copyrightText ||
            "© 2024 Ethiopian EBIMS Society. All rights reserved.",
          privacyPolicyUrl: privacyPolicyUrl || "/privacy",
          termsOfServiceUrl: termsOfServiceUrl || "/terms",
          isActive: true,
        },
      });
    }

    // Parse JSON fields for response
    const parsedContent = {
      ...footerContent,
      quickLinks: JSON.parse(footerContent.quickLinks),
      socialLinks: JSON.parse(footerContent.socialLinks),
    };

    res.status(200).json({
      success: true,
      data: parsedContent,
      message: "Footer content updated successfully",
    });
  } catch (error) {
    if (error instanceof SyntaxError) {
      return res.status(400).json({
        success: false,
        error: "Invalid JSON format in quickLinks or socialLinks",
      });
    }
    next(error);
  }
};

module.exports = {
  getFooterContent,
  updateFooterContent,
};
