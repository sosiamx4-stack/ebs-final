"use client";

import { useState } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { aboutAPI } from "@/lib/api";
import { Users, Target, Eye, Heart, ExternalLink, User } from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getImageUrl } from "@/lib/imageUtils";

// Component for member photo with proper error handling
const MemberPhoto = ({ member, getImageUrl }) => {
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  const handleImageError = () => {
    // Only log errors for real URLs, not placeholder ones
    if (member.photoUrl && !member.photoUrl.includes("example.com")) {
      console.warn(
        "Image failed to load, showing placeholder:",
        member.photoUrl
      );
    }
    setImageError(true);
    setIsLoading(false);
  };

  const handleImageLoad = () => {
    setIsLoading(false);
    console.log("Successfully loaded member photo:", member.photoUrl);
  };

  // Don't try to load placeholder/example URLs or if there's no URL
  if (
    !member.photoUrl ||
    member.photoUrl.includes("example.com") ||
    imageError
  ) {
    return (
      <div className="w-full h-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
        <User className="w-16 h-16 text-white" />
      </div>
    );
  }

  return (
    <>
      {isLoading && (
        <div className="w-full h-full bg-gray-100 flex items-center justify-center">
          <div className="animate-pulse bg-gray-300 w-full h-full"></div>
        </div>
      )}
      <img
        src={getImageUrl(member.photoUrl)}
        alt={member.name}
        className={`w-full h-full object-cover group-hover:scale-110 transition-transform duration-300 ${
          isLoading ? "hidden" : ""
        }`}
        onError={handleImageError}
        onLoad={handleImageLoad}
      />
    </>
  );
};

export default function AboutPage() {
  // Using centralized image URL utility

  const {
    data: aboutContent,
    isLoading: contentLoading,
    error: contentError,
  } = useQuery({
    queryKey: ["about-content"],
    queryFn: () => aboutAPI.getContent(),
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  const {
    data: governingBody,
    isLoading: teamLoading,
    error: teamError,
  } = useQuery({
    queryKey: ["governing-body"],
    queryFn: () => aboutAPI.getGoverningBody(),
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  // Default content for fallback
  const defaultContent = {
    storyHeadline: "Our Story",
    story:
      "Founded with a vision to revolutionize Ethiopia's construction industry, the Ethiopian BIM Society brings together professionals, academics, and industry leaders to promote the adoption of Building Information Modeling technologies across the nation.",
    vision:
      "To be the leading force in transforming Ethiopia's construction industry through the widespread adoption of BIM technologies, creating a more efficient, sustainable, and innovative built environment.",
    mission:
      "To educate, advocate, and support the implementation of BIM technologies in Ethiopia through training programs, industry collaboration, and knowledge sharing initiatives.",
    bimDescription:
      "Building Information Modeling (BIM) is a digital representation of physical and functional characteristics of a facility. It serves as a shared knowledge resource for information about a facility, forming a reliable basis for decisions during its life-cycle from inception onward.",
    bimLearnMoreUrl: "",
  };

  // Extract data from the new backend structure
  const backendData = aboutContent?.data?.data;
  const content = backendData
    ? {
        storyHeadline:
          backendData.content?.storyHeadline || defaultContent.storyHeadline,
        story: backendData.content?.storyContent || defaultContent.story,
        vision: backendData.content?.visionContent || defaultContent.vision,
        mission: backendData.content?.missionContent || defaultContent.mission,
        bimDescription:
          backendData.content?.bimDescription || defaultContent.bimDescription,
        bimLearnMoreUrl:
          backendData.content?.bimLearnMoreUrl ||
          defaultContent.bimLearnMoreUrl,
      }
    : defaultContent;

  // Get team members from the new structure
  const teamMembers =
    backendData?.governingBody || governingBody?.data?.data || [];
  const isBackendConnected = !contentError && !teamError;

  const [heroRef, heroInView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });
  const [storyRef, storyInView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });
  const [teamRef, teamInView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.2,
      },
    },
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { opacity: 1, y: 0 },
  };

  return (
    <div className="min-h-screen bg-white">
      <Header />

      {/* Hero Section */}
      <section
        ref={heroRef}
        className="relative pt-20 pb-16 bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 overflow-hidden"
      >
        <div className="absolute inset-0">
          <div className="absolute inset-0 bg-black/20" />
          <motion.div
            animate={{
              scale: [1, 1.1, 1],
              rotate: [0, 5, 0],
            }}
            transition={{
              duration: 20,
              repeat: Infinity,
              ease: "linear",
            }}
            className="absolute inset-0 bg-gradient-to-br from-blue-600/30 to-purple-600/30"
          />
        </div>

        <motion.div
          variants={containerVariants}
          initial="hidden"
          animate={heroInView ? "visible" : "hidden"}
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white py-20"
        >
          <motion.h1
            variants={itemVariants}
            className="text-4xl md:text-6xl font-bold mb-6"
          >
            About us
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-xl md:text-2xl max-w-3xl mx-auto text-blue-100"
          >
            Transforming Ethiopia's construction industry through Building
            Information Modeling
          </motion.p>
        </motion.div>
      </section>

      {/* Our Story, Vision & Mission */}
      <section ref={storyRef} className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={storyInView ? "visible" : "hidden"}
            className="grid lg:grid-cols-3 gap-12"
          >
            {/* Our Story */}
            <motion.div variants={itemVariants} className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Heart className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                {content.storyHeadline || "Our Story"}
              </h3>
              <p className="text-gray-600 leading-relaxed">{content.story}</p>
            </motion.div>

            {/* Vision */}
            <motion.div variants={itemVariants} className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Eye className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Our Vision
              </h3>
              <p className="text-gray-600 leading-relaxed">{content.vision}</p>
            </motion.div>

            {/* Mission */}
            <motion.div variants={itemVariants} className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Target className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-2xl font-bold text-gray-900 mb-4">
                Our Mission
              </h3>
              <p className="text-gray-600 leading-relaxed">{content.mission}</p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* About EBIMS */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-12"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-6">
              About EBIMS
            </h2>
            <div className="max-w-4xl mx-auto">
              <p className="text-xl text-gray-600 leading-relaxed mb-8">
                {content.bimDescription}
              </p>

              {content.bimVideoUrl && (
                <motion.div
                  initial={{ opacity: 0, scale: 0.8 }}
                  whileInView={{ opacity: 1, scale: 1 }}
                  viewport={{ once: true }}
                  className="relative group"
                >
                  <div className="aspect-video bg-gray-900 rounded-2xl overflow-hidden shadow-2xl">
                    <iframe
                      src={content.bimVideoUrl}
                      title="Learn More About BIMS"
                      className="w-full h-full"
                      allowFullScreen
                    />
                  </div>
                </motion.div>
              )}

              {content.bimLearnMoreUrl && (
                <motion.div
                  initial={{ opacity: 0, y: 20 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  className="text-center mt-6"
                >
                  <motion.a
                    href={content.bimLearnMoreUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    className="inline-flex items-center px-6 py-3 bg-blue-600 text-white font-semibold rounded-lg hover:bg-blue-700 transition-colors shadow-lg"
                  >
                    Learn More About EBIMS
                    <ExternalLink className="ml-2 h-5 w-5" />
                  </motion.a>
                </motion.div>
              )}
            </div>
          </motion.div>
        </div>
      </section>

      {/* Governing Body */}
      <section ref={teamRef} className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={teamInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Our Governing Body
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Meet the dedicated leaders driving Ethiopia's EBIMS transformation
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={teamInView ? "visible" : "hidden"}
            className="grid md:grid-cols-3 lg:grid-cols-5 gap-8"
          >
            {teamMembers.map((member, index) => (
              <motion.div
                key={member.id}
                variants={itemVariants}
                whileHover={{ y: -10, scale: 1.02 }}
                className="bg-white rounded-2xl shadow-lg overflow-hidden group border border-gray-100"
              >
                <div className="relative h-40 overflow-hidden">
                  <MemberPhoto member={member} getImageUrl={getImageUrl} />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                </div>

                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 mb-2">
                    {member.name}
                  </h3>
                  <p className="text-blue-600 font-medium mb-3">
                    {member.role}
                  </p>
                  <p className="text-gray-600 leading-relaxed line-clamp-3 group-hover:line-clamp-none transition-all duration-300">
                    {member.bio}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {teamMembers.length === 0 && (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="text-center py-12"
            >
              <Users className="h-16 w-16 text-gray-400 mx-auto mb-4" />
              <p className="text-gray-500 text-lg">
                Team member information will be available soon.
              </p>
            </motion.div>
          )}
        </div>
      </section>

      <Footer />
    </div>
  );
}
