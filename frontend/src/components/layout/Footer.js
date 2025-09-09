"use client";

import { motion } from "framer-motion";
import Link from "next/link";
import { useQuery } from "@tanstack/react-query";
import { contactAPI, footerAPI } from "@/lib/api";
import {
  Mail,
  Phone,
  MapPin,
  Facebook,
  Twitter,
  Linkedin,
  Instagram,
  Send,
  X,
} from "lucide-react";
import Image from "next/image";

const Footer = () => {
  // Fetch contact info for footer
  const { data: contactInfo } = useQuery({
    queryKey: ["contact-info"],
    queryFn: () => contactAPI.getInfo(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // Fetch footer content
  const { data: footerData } = useQuery({
    queryKey: ["footer-content"],
    queryFn: () => footerAPI.getContent(),
    staleTime: 10 * 60 * 1000, // 10 minutes
  });

  // Extract contact info from the new backend structure
  const backendData = contactInfo?.data?.data;
  const contactData = backendData?.contactInfo || backendData || {};

  // Extract footer content
  const footerContent = footerData?.data?.data || {};

  // Parse social links if they're in JSON string format
  let socialMedia = {};
  if (contactData.socialLinks) {
    try {
      socialMedia =
        typeof contactData.socialLinks === "string"
          ? JSON.parse(contactData.socialLinks)
          : contactData.socialLinks;
    } catch (e) {
      console.warn("Failed to parse social links:", e);
      socialMedia = {};
    }
  }

  // Use footer content social links if available, otherwise use contact social links
  const footerSocialLinks = footerContent.socialLinks || [];
  let finalSocialLinks = {};

  if (Array.isArray(footerSocialLinks) && footerSocialLinks.length > 0) {
    // Convert array format to object format for compatibility
    footerSocialLinks.forEach((link) => {
      if (link.platform && link.url) {
        finalSocialLinks[link.platform.toLowerCase()] = link.url;
      }
    });
  } else {
    // Use contact social links as fallback
    finalSocialLinks = socialMedia;
  }

  // Default contact info with fallback to fetched data
  const defaultContactInfo = {
    email: "info@ethiopianEBIMS.org",
    phone: "+251 11 123 4567",
    address: "Addis Ababa, Ethiopia",
    socialMedia: {
      facebook: "#",
      twitter: "#",
      x: "#",
      linkedin: "#",
      instagram: "#",
      telegram: "#",
    },
  };

  const info = {
    ...defaultContactInfo,
    ...contactData,
    socialMedia: { ...defaultContactInfo.socialMedia, ...finalSocialLinks },
  };

  // Create dynamic social links from footer content
  const createSocialLinks = () => {
    // Enhanced icon mapping with multiple variations for each platform
    const getIconForPlatform = (platformName) => {
      const platform = platformName.toLowerCase().trim();

      // Facebook variations
      if (platform.includes("facebook") || platform.includes("fb")) {
        return Facebook;
      }

      // Twitter variations
      if (platform.includes("twitter")) {
        return Twitter;
      }

      // X variations
      if (platform === "x" || platform.includes("x.com")) {
        return X;
      }

      // LinkedIn variations
      if (platform.includes("linkedin") || platform.includes("linked in")) {
        return Linkedin;
      }

      // Instagram variations
      if (platform.includes("instagram") || platform.includes("insta")) {
        return Instagram;
      }

      // Telegram variations
      if (platform.includes("telegram") || platform.includes("tg")) {
        return Send;
      }

      // YouTube variations
      if (platform.includes("youtube") || platform.includes("yt")) {
        return Mail; // Using Mail as fallback, could add YouTube icon if available
      }

      // TikTok variations
      if (platform.includes("tiktok") || platform.includes("tik tok")) {
        return Mail; // Using Mail as fallback
      }

      // WhatsApp variations
      if (platform.includes("whatsapp") || platform.includes("whats app")) {
        return Phone; // Using Phone icon for WhatsApp
      }

      // Default fallback
      return Mail;
    };

    const socialLinksArray = [];

    // Add links from footer content (managed through admin)
    if (Array.isArray(footerSocialLinks) && footerSocialLinks.length > 0) {
      footerSocialLinks.forEach((link) => {
        if (link.platform && link.url && link.url !== "#") {
          const icon = getIconForPlatform(link.platform);
          socialLinksArray.push({
            icon,
            href: link.url,
            label: link.platform,
          });
        }
      });
    } else {
      // Fallback to contact social links if no footer social links
      Object.entries(finalSocialLinks).forEach(([platform, url]) => {
        if (url && url !== "#") {
          const icon = getIconForPlatform(platform);
          socialLinksArray.push({
            icon,
            href: url,
            label: platform.charAt(0).toUpperCase() + platform.slice(1),
          });
        }
      });
    }

    return socialLinksArray;
  };

  const socialLinks = createSocialLinks();

  // Use managed quick links or fallback to default
  const defaultQuickLinks = [
    { name: "About Us", href: "/about" },
    { name: "Media", href: "/media" },
    { name: "Membership", href: "/membership" },
    { name: "Collaborators", href: "/collaborators" },
    { name: "Contact", href: "/contact" },
  ];

  const quickLinks =
    footerContent.quickLinks && footerContent.quickLinks.length > 0
      ? footerContent.quickLinks
      : defaultQuickLinks;

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.1,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 20 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <footer className="bg-gradient-to-br from-gray-900 via-blue-900 to-gray-900 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <motion.div
          variants={containerVariants}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true }}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8"
        >
          {/* Company Info */}
          <motion.div variants={itemVariants} className="lg:col-span-2">
            <div className="flex items-center space-x-3 mb-6">
              <div className="w-12 h-12 rounded-lg flex items-center justify-center">
                <Link href="/" className="flex items-center space-x-3">
                  <div className="w-10 h-10 bg-gradient-to-br rounded-lg flex items-center justify-center">
                    <Image src="/Logo.png" alt="LOGO" width={50} height={50} />
                  </div>
                </Link>
              </div>
              <h3 className="text-2xl font-bold">
                {footerContent.companyName || "Ethiopian EBIMS Society"}
              </h3>
            </div>
            <p className="text-gray-300 mb-6 max-w-md">
              {footerContent.companyDescription ||
                "Advancing the Ethiopian construction industry through Building Information Modeling. We bring innovation, collaboration, and excellence to every project."}
            </p>
            <div className="space-y-3">
              <div className="flex items-center space-x-3">
                <Mail className="h-5 w-5 text-blue-400" />
                <span className="text-gray-300">{info.email}</span>
              </div>
              <div className="flex items-center space-x-3">
                <Phone className="h-5 w-5 text-blue-400" />
                <span className="text-gray-300">{info.phone}</span>
              </div>
              <div className="flex items-center space-x-3">
                <MapPin className="h-5 w-5 text-blue-400" />
                <span className="text-gray-300">{info.address}</span>
              </div>
            </div>
          </motion.div>

          {/* Quick Links */}
          <motion.div variants={itemVariants}>
            <h4 className="text-lg font-semibold mb-6">Quick Links</h4>
            <ul className="space-y-3">
              {quickLinks.map((link) => (
                <li key={link.name}>
                  <Link
                    href={link.href}
                    className="text-gray-300 hover:text-blue-400 transition-colors"
                  >
                    {link.name}
                  </Link>
                </li>
              ))}
            </ul>
          </motion.div>

          {/* Social Media */}
          <motion.div variants={itemVariants}>
            <h4 className="text-lg font-semibold mb-6">Follow Us</h4>
            <div className="flex space-x-4">
              {socialLinks.map((social) => (
                <motion.a
                  key={social.label}
                  href={social.href}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  className="w-10 h-10 bg-gray-800 rounded-lg flex items-center justify-center hover:bg-blue-600 transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="h-5 w-5" />
                </motion.a>
              ))}
            </div>
          </motion.div>
        </motion.div>
      </div>
    </footer>
  );
};

export default Footer;
