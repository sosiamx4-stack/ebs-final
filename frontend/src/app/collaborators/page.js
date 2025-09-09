"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { collaboratorsAPI } from "@/lib/api";
import { ExternalLink, Building, Users, Award, Star } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getImageUrl } from "@/lib/imageUtils";

export default function CollaboratorsPage() {
  const [activeTab, setActiveTab] = useState("partners");
  const [isHovered, setIsHovered] = useState(false);

  // Fetch all collaborators data from a single endpoint
  const {
    data: allCollaborators,
    isLoading: collaboratorsLoading,
    error: collaboratorsError,
  } = useQuery({
    queryKey: ["all-collaborators"],
    queryFn: () => collaboratorsAPI.getAllCollaborators(),
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  // Fallback to individual API calls if needed
  const {
    data: partners,
    isLoading: partnersLoading,
    error: partnersError,
  } = useQuery({
    queryKey: ["partners"],
    queryFn: () => collaboratorsAPI.getPartners(),
    retry: 1,
    staleTime: 5 * 60 * 1000,
    enabled: !allCollaborators?.data?.data, // Only fetch if all data is not available
  });

  const {
    data: affiliates,
    isLoading: affiliatesLoading,
    error: affiliatesError,
  } = useQuery({
    queryKey: ["affiliates"],
    queryFn: () => collaboratorsAPI.getAffiliates(),
    retry: 1,
    staleTime: 5 * 60 * 1000,
    enabled: !allCollaborators?.data?.data,
  });

  // Extract data from the new backend structure
  const backendData = allCollaborators?.data?.data;
  const partnersData = backendData?.partners || partners?.data?.data || [];
  const affiliatesData =
    backendData?.affiliatingOrganizations || affiliates?.data?.data || [];
  const partnershipTiers = backendData?.partnershipTiers || [];
  const affiliatingTiers = backendData?.affiliatingTiers || [];

  // Combined loading state
  const isLoading =
    collaboratorsLoading || partnersLoading || affiliatesLoading;
  const isBackendConnected =
    !collaboratorsError && !partnersError && !affiliatesError;

  const [heroRef, heroInView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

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

  // Group partners and affiliates by their tiers
  const groupByTier = (items, tiers) => {
    const grouped = {};

    // Initialize groups for each tier
    tiers.forEach((tier) => {
      grouped[tier.id] = {
        tier,
        items: [],
      };
    });

    // Group items by their tier
    items.forEach((item) => {
      if (item.tier && grouped[item.tier.id]) {
        grouped[item.tier.id].items.push(item);
      }
    });

    // Sort by display order and filter out empty groups
    return Object.values(grouped)
      .filter((group) => group.items.length > 0)
      .sort((a, b) => a.tier.displayOrder - b.tier.displayOrder);
  };

  const partnerGroups = groupByTier(partnersData, partnershipTiers);
  const affiliateGroups = groupByTier(affiliatesData, affiliatingTiers);

  const getTierConfig = (tier) => {
    // Map tier names to colors and styles
    const tierName = tier.name.toUpperCase();
    const displayStyle = tier.displayStyle || "medium";

    const styleConfigs = {
      large: {
        gridCols: "grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4",
        logoSize: "h-32 md:h-36 lg:h-40",
        cardPadding: "p-6 md:p-8",
        titleSize: "text-lg md:text-xl",
        animationSpeed: 5, // Slower for premium partners
      },
      medium: {
        gridCols:
          "grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5",
        logoSize: "h-24 md:h-28 lg:h-32",
        cardPadding: "p-4 md:p-6",
        titleSize: "text-base md:text-lg",
        animationSpeed: 4, // Medium speed
      },
      small: {
        gridCols:
          "grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6",
        logoSize: "h-20 md:h-24",
        cardPadding: "p-3 md:p-4",
        titleSize: "text-sm md:text-base",
        animationSpeed: 3, // Faster for smaller partners
      },
    };

    const colorConfigs = {
      PLATINUM: {
        color: "from-purple-600 to-purple-800",
        textColor: "text-purple-600",
        bgColor: "bg-purple-100",
      },
      GOLD: {
        color: "from-yellow-500 to-yellow-700",
        textColor: "text-yellow-600",
        bgColor: "bg-yellow-100",
      },
      SILVER: {
        color: "from-gray-500 to-gray-700",
        textColor: "text-gray-600",
        bgColor: "bg-gray-100",
      },
      "STRATEGIC PARTNER": {
        color: "from-blue-600 to-blue-800",
        textColor: "text-blue-600",
        bgColor: "bg-blue-100",
      },
      "ACADEMIC PARTNER": {
        color: "from-green-600 to-green-800",
        textColor: "text-green-600",
        bgColor: "bg-green-100",
      },
      "INDUSTRY ASSOCIATE": {
        color: "from-orange-600 to-orange-800",
        textColor: "text-orange-600",
        bgColor: "bg-orange-100",
      },
    };

    const styleConfig = styleConfigs[displayStyle] || styleConfigs.medium;
    const colorConfig = colorConfigs[tierName] || colorConfigs.SILVER;

    return {
      name: tier.name,
      description: tier.description,
      ...styleConfig,
      ...colorConfig,
      size: displayStyle,
      priority: tier.displayOrder,
    };
    return configs[tier] || configs.SILVER;
  };

  const renderCollaboratorCard = (collaborator, tierConfig) => (
    <motion.div
      key={collaborator.id}
      variants={itemVariants}
      className={`bg-gradient-to-br from-white to-blue-50/30 rounded-2xl shadow-lg hover:shadow-2xl hover:from-blue-50/50 hover:to-indigo-50/40 overflow-hidden group border border-blue-100/50 transition-all duration-500 ${tierConfig.cardPadding} h-full`}
    >
      {/* Logo */}
      <div
        className={`flex items-center justify-center ${tierConfig.logoSize} mb-4 md:mb-6`}
      >
        {collaborator.logoUrl ? (
          <img
            src={getImageUrl(collaborator.logoUrl)}
            alt={collaborator.name}
            className="max-w-full max-h-full object-contain transition-transform duration-300 group-hover:scale-105"
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />
        ) : (
          <div
            className={`w-full h-full bg-gradient-to-br from-blue-100 to-indigo-100 rounded-lg flex items-center justify-center`}
          >
            <Building
              className={`h-8 w-8 md:h-10 md:w-10 lg:h-12 lg:w-12 text-blue-600`}
            />
          </div>
        )}
      </div>

      {/* Content */}
      <div className="text-center">
        <h3
          className={`${tierConfig.titleSize} font-bold text-gray-900 mb-2 md:mb-3 group-hover:text-blue-600 transition-colors leading-tight`}
        >
          {collaborator.name}
        </h3>

        {collaborator.description && (
          <p className="text-gray-600 text-xs md:text-sm mb-3 md:mb-4 leading-relaxed line-clamp-3">
            {collaborator.description}
          </p>
        )}

        {collaborator.websiteUrl && (
          <motion.a
            href={collaborator.websiteUrl}
            target="_blank"
            rel="noopener noreferrer"
            whileHover={{ scale: 1.05 }}
            whileTap={{ scale: 0.95 }}
            className="inline-flex items-center text-blue-600 hover:text-blue-700 font-medium text-xs md:text-sm transition-colors"
          >
            Visit Website
            <ExternalLink className="ml-1 h-3 w-3 md:h-4 md:w-4" />
          </motion.a>
        )}
      </div>
    </motion.div>
  );

  const renderTierSection = (tier, data) => {
    const tierConfig = getTierConfig(tier);

    return (
      <motion.div
        key={tier.id}
        initial={{ opacity: 0, y: 30 }}
        whileInView={{ opacity: 1, y: 0 }}
        viewport={{ once: true }}
        className="mb-12 md:mb-16 lg:mb-20"
      >
        {/* Tier Header */}
        <div className="text-center mb-8 md:mb-12">
          <div
            className={`inline-flex items-center px-4 py-2 md:px-6 md:py-3 bg-gradient-to-r ${tierConfig.color} text-white rounded-full mb-3 md:mb-4`}
          >
            <Star className="h-4 w-4 md:h-5 md:w-5 mr-2" />
            <span className="font-semibold text-sm md:text-base">
              {tierConfig.name}
            </span>
          </div>
          {tierConfig.description && (
            <p className="text-gray-600 mt-2 max-w-2xl mx-auto text-sm md:text-base px-4">
              {tierConfig.description}
            </p>
          )}
        </div>

        {/* Infinite Scrolling Tier Grid */}
        <div
          className="relative overflow-hidden"
          onMouseEnter={() => setIsHovered(true)}
          onMouseLeave={() => setIsHovered(false)}
        >
          <motion.div
            className="flex gap-4 md:gap-6 lg:gap-8"
            animate={
              !isHovered
                ? {
                    x: [0, -(320 * data.length)], // Move by card width * number of cards
                  }
                : {}
            }
            transition={{
              x: {
                repeat: Infinity,
                repeatType: "loop",
                duration: Math.max(data.length * tierConfig.animationSpeed, 15), // Tier-specific speed
                ease: "linear",
              },
            }}
          >
            {/* Create enough duplicates for seamless infinite scroll */}
            {[...Array(3)].map((_, setIndex) =>
              data.map((collaborator) => (
                <motion.div
                  key={`set-${setIndex}-${collaborator.id}`}
                  className="flex-shrink-0 w-72 md:w-80 lg:w-96"
                  whileHover={{ scale: 1.05, zIndex: 10 }}
                  transition={{ type: "spring", stiffness: 300, damping: 30 }}
                >
                  {renderCollaboratorCard(collaborator, tierConfig)}
                </motion.div>
              ))
            )}
          </motion.div>

          {/* Gradient overlays for smooth edges */}
          <div className="absolute left-0 top-0 bottom-0 w-16 md:w-24 bg-gradient-to-r from-blue-50/80 via-blue-50/40 to-transparent pointer-events-none z-10"></div>
          <div className="absolute right-0 top-0 bottom-0 w-16 md:w-24 bg-gradient-to-l from-blue-50/80 via-blue-50/40 to-transparent pointer-events-none z-10"></div>
        </div>
      </motion.div>
    );
  };

  const getCurrentGroups = () => {
    return activeTab === "partners" ? partnerGroups : affiliateGroups;
  };

  const renderContent = () => {
    const groups = getCurrentGroups();

    if (groups.length === 0) {
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-20"
        >
          <Building className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <h3 className="text-xl font-semibold text-gray-600 mb-2">
            No {activeTab} yet
          </h3>
          <p className="text-gray-500">
            We're actively building partnerships. Check back soon!
          </p>
        </motion.div>
      );
    }

    return (
      <div>
        {groups.map((group) => renderTierSection(group.tier, group.items))}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero Section */}
      <section
        ref={heroRef}
        className="relative pt-20 pb-16 bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 overflow-hidden"
      >
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          animate={heroInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white py-20"
        >
          <h1 className="text-4xl md:text-6xl font-bold mb-6">
            Our Collaborators
          </h1>
          <p className="text-xl md:text-2xl max-w-3xl mx-auto text-blue-100">
            Building the future of Ethiopia's construction industry together
            with our valued partners and affiliates
          </p>
        </motion.div>
      </section>

      {/* Partnership Benefits */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Partnership Benefits
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Join our ecosystem of innovation and growth in Ethiopia's EBIMS
              landscape
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid md:grid-cols-3 gap-8"
          >
            <motion.div variants={itemVariants} className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Network Access
              </h3>
              <p className="text-gray-600">
                Connect with industry leaders, professionals, and
                decision-makers in Ethiopia's construction sector.
              </p>
            </motion.div>

            <motion.div variants={itemVariants} className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Award className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Brand Visibility
              </h3>
              <p className="text-gray-600">
                Showcase your organization to our growing community of EBIMS
                professionals and enthusiasts.
              </p>
            </motion.div>

            <motion.div variants={itemVariants} className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Building className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Industry Impact
              </h3>
              <p className="text-gray-600">
                Contribute to the transformation of Ethiopia's construction
                industry through EBIMS adoption.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Collaborators Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Tabs */}
          <div className="flex justify-center mb-12">
            <div className="flex bg-white rounded-full p-1 shadow-lg">
              <button
                onClick={() => setActiveTab("partners")}
                className={`px-8 py-3 rounded-full font-medium transition-all duration-300 ${
                  activeTab === "partners"
                    ? "bg-blue-600 text-white shadow-lg"
                    : "text-gray-600 hover:text-blue-600"
                }`}
              >
                Partners ({partnersData.length})
              </button>
              <button
                onClick={() => setActiveTab("affiliates")}
                className={`px-8 py-3 rounded-full font-medium transition-all duration-300 ${
                  activeTab === "affiliates"
                    ? "bg-blue-600 text-white shadow-lg"
                    : "text-gray-600 hover:text-blue-600"
                }`}
              >
                Affiliates ({affiliatesData.length})
              </button>
            </div>
          </div>

          {/* Content */}
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.3 }}
          >
            {renderContent()}
          </motion.div>
        </div>
      </section>

      {/* Call to Action */}
      <section className="py-20 bg-gradient-to-br from-blue-600 to-blue-800">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-white"
          >
            <h2 className="text-3xl md:text-4xl font-bold mb-6">
              Become a Partner
            </h2>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              Join our mission to transform Ethiopia's construction industry.
              Let's build the future together through strategic partnerships.
            </p>
            <motion.a
              href="/contact"
              whileHover={{ scale: 1.05 }}
              whileTap={{ scale: 0.95 }}
              className="inline-flex items-center px-8 py-4 bg-white text-blue-600 font-semibold rounded-full hover:bg-blue-50 transition-all duration-300 shadow-lg"
            >
              Contact Us for Partnership
              <ExternalLink className="ml-2 h-5 w-5" />
            </motion.a>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
