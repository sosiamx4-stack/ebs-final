"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { homeAPI } from "@/lib/api";
import Link from "next/link";
import { Calendar, ArrowRight, Play, Users, Award, Target } from "lucide-react";
import { formatDate, getYouTubeVideoId } from "@/lib/utils";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getImageUrl } from "@/lib/imageUtils";
import BackendStatus from "@/components/ui/BackendStatus";

export default function HomePage() {
  const {
    data: homeContent,
    isLoading: contentLoading,
    error: contentError,
  } = useQuery({
    queryKey: ["home-content"],
    queryFn: () => homeAPI.getContent(),
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  const {
    data: events,
    isLoading: eventsLoading,
    error: eventsError,
  } = useQuery({
    queryKey: ["home-events"],
    queryFn: () => homeAPI.getEvents(),
    retry: 1,
    staleTime: 5 * 60 * 1000, // 5 minutes
  });

  // Use real data from backend or fallback to default content
  const defaultContent = {
    bannerHeadline: "Welcome to Ethiopian EBIMS Society",
    bannerSubtitle:
      "We bring building information modeling to Ethiopia, advancing the construction industry through innovation and collaboration.",
    introVideoUrl: "",
    EBIMSVideoUrl: "",
  };

  // Extract data from the new backend structure
  const backendData = homeContent?.data?.data;
  const content = backendData
    ? {
        bannerHeadline:
          backendData.content?.bannerHeadline || defaultContent.bannerHeadline,
        bannerSubtitle:
          backendData.content?.bannerIntro || defaultContent.bannerSubtitle,
        introVideoUrl:
          backendData.content?.introVideoUrl || defaultContent.introVideoUrl,
        EBIMSVideoUrl:
          backendData.content?.EBIMSVideoUrl || defaultContent.EBIMSVideoUrl,
        introVideoCaption: backendData.content?.introVideoCaption,
        EBIMSVideoCaption: backendData.content?.EBIMSVideoCaption,
      }
    : defaultContent;

  // Get upcoming events from the new structure
  const upcomingEvents =
    backendData?.upcomingEvents?.slice(0, 3) ||
    events?.data?.data?.slice(0, 3) ||
    [];

  // Show backend connection status for development
  const isBackendConnected = !contentError && !eventsError;

  const [heroRef, heroInView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });
  const [videoRef, videoInView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });
  const [eventsRef, eventsInView] = useInView({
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
    <div className="min-h-screen bg-white ">
      <Header />

      {/* Hero Section */}
      <section
        ref={heroRef}
        className="relative min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-900 via-blue-800 to-indigo-900 overflow-hidden"
      >
        {/* Background Animation */}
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
          className="relative z-10 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white"
        >
          <motion.h1
            variants={itemVariants}
            className="text-4xl md:text-6xl lg:text-7xl font-bold mb-6 leading-tight"
          >
            {content.bannerHeadline}
          </motion.h1>

          <motion.p
            variants={itemVariants}
            className="text-xl md:text-2xl mb-12 max-w-4xl mx-auto leading-relaxed text-blue-100"
          >
            {content.bannerSubtitle}
          </motion.p>

          <motion.div
            variants={itemVariants}
            className="flex flex-col sm:flex-row gap-4 justify-center items-center"
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                href="/about"
                className="inline-flex items-center px-8 py-4 bg-white text-blue-900 font-semibold rounded-full hover:bg-blue-50 transition-all duration-300 shadow-lg"
              >
                Learn More
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </motion.div>

            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                href="/membership"
                className="inline-flex items-center px-8 py-4 border-2 border-white text-white font-semibold rounded-full hover:bg-white hover:text-blue-900 transition-all duration-300"
              >
                Join Us
                <Users className="ml-2 h-5 w-5" />
              </Link>
            </motion.div>
          </motion.div>
        </motion.div>

        {/* Scroll Indicator */}
        <motion.div
          animate={{ y: [0, 10, 0] }}
          transition={{ duration: 2, repeat: Infinity }}
          className="absolute bottom-8 left-1/2 transform -translate-x-1/2"
        >
          <div className="w-6 h-10 border-2 border-white/50 rounded-full flex justify-center">
            <div className="w-1 h-3 bg-white/50 rounded-full mt-2" />
          </div>
        </motion.div>
      </section>

      {/* Stats Section */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-3 gap-8"
          >
            <div className="text-center">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-4"
              >
                <Users className="h-8 w-8 text-blue-600" />
              </motion.div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">150+</h3>
              <p className="text-gray-600">Active Members</p>
            </div>
            <div className="text-center">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-4"
              >
                <Award className="h-8 w-8 text-green-600" />
              </motion.div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">10+</h3>
              <p className="text-gray-600">Successful Events</p>
            </div>
            <div className="text-center">
              <motion.div
                whileHover={{ scale: 1.05 }}
                className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4"
              >
                <Target className="h-8 w-8 text-purple-600" />
              </motion.div>
              <h3 className="text-3xl font-bold text-gray-900 mb-2">10+</h3>
              <p className="text-gray-600">Training Webiners</p>
            </div>
          </motion.div>
        </div>
      </section>

      {/* Video Sections */}
      {content.introVideoUrl && (
        <section ref={videoRef} className="py-20 bg-gray-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              animate={
                videoInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }
              }
              className="text-center mb-12"
            >
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                Discover Our Mission
              </h2>
              <p className="text-xl text-gray-600 max-w-3xl mx-auto">
                {content.introVideoCaption ||
                  "Learn about our vision for transforming Ethiopia's construction industry through EBIMS technology"}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              animate={
                videoInView
                  ? { opacity: 1, scale: 1 }
                  : { opacity: 0, scale: 0.8 }
              }
              transition={{ delay: 0.2 }}
              className="relative group"
            >
              <div className="aspect-video bg-gray-900 rounded-2xl overflow-hidden shadow-2xl">
                <iframe
                  src={`https://www.youtube.com/embed/${getYouTubeVideoId(
                    content.introVideoUrl
                  )}`}
                  title="Ethiopian EBIMS Society Introduction"
                  className="w-full h-full"
                  allowFullScreen
                />
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {content.EBIMSVideoUrl && (
        <section className="py-20 bg-white">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <motion.div
              initial={{ opacity: 0, y: 30 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              className="text-center mb-12"
            >
              <h2 className="text-4xl font-bold text-gray-900 mb-4">
                What is EBIMS?
              </h2>
              <p className="text-xl text-gray-600">
                {content.EBIMSVideoCaption ||
                  "Understand Building Information Modeling in 1 minute"}
              </p>
            </motion.div>

            <motion.div
              initial={{ opacity: 0, scale: 0.8 }}
              whileInView={{ opacity: 1, scale: 1 }}
              viewport={{ once: true }}
              transition={{ delay: 0.2 }}
              className="relative group"
            >
              <div className="aspect-video bg-gray-900 rounded-2xl overflow-hidden shadow-2xl">
                <iframe
                  src={`https://www.youtube.com/embed/${getYouTubeVideoId(
                    content.EBIMSVideoUrl
                  )}`}
                  title="What is EBIMS?"
                  className="w-full h-full"
                  allowFullScreen
                />
              </div>
            </motion.div>
          </div>
        </section>
      )}

      {/* Upcoming Events */}
      <section
        ref={eventsRef}
        className="py-20 bg-gradient-to-br from-blue-50 to-indigo-50"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={
              eventsInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }
            }
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Upcoming Events
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Join us for these exciting upcoming events and be part of
              Ethiopia's EBIMS revolution
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={eventsInView ? "visible" : "hidden"}
            className="grid md:grid-cols-3 gap-8 mb-12"
          >
            {upcomingEvents.map((event, index) => (
              <motion.div
                key={event.id}
                variants={itemVariants}
                whileHover={{ y: -10, scale: 1.02 }}
                className="bg-white rounded-2xl shadow-lg overflow-hidden group"
              >
                {event.imageUrl ? (
                  <div className="relative h-48 overflow-hidden">
                    <img
                      src={getImageUrl(event.imageUrl)}
                      alt={event.title}
                      className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
                      onError={(e) => {
                        e.target.style.display = "none";
                      }}
                    />
                    <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
                  </div>
                ) : (
                  <div className="h-48 bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center">
                    <Calendar className="h-16 w-16 text-white" />
                  </div>
                )}

                <div className="p-6">
                  <div className="flex items-center text-sm text-blue-600 mb-3 font-medium">
                    <Calendar className="h-4 w-4 mr-2" />
                    {formatDate(event.date)}
                  </div>
                  <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
                    {event.title}
                  </h3>
                  <p className="text-gray-600 leading-relaxed">
                    {event.description}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={
              eventsInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 20 }
            }
            transition={{ delay: 0.6 }}
            className="text-center"
          >
            <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
              <Link
                href="/media"
                className="inline-flex items-center px-8 py-4 bg-blue-600 text-white font-semibold rounded-full hover:bg-blue-700 transition-all duration-300 shadow-lg"
              >
                View All Events
                <ArrowRight className="ml-2 h-5 w-5" />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Quick Links */}
      <section className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Explore More
            </h2>
            <p className="text-xl text-gray-600">
              Discover our resources and get involved
            </p>
          </motion.div>

          <motion.div
            initial={{ opacity: 0 }}
            whileInView={{ opacity: 1 }}
            viewport={{ once: true }}
            className="grid md:grid-cols-2 gap-8 max-w-4xl mx-auto"
          >
            <motion.div
              whileHover={{ scale: 1.05, rotateY: 5 }}
              className="relative group"
            >
              <Link
                href="/media"
                className="block bg-gradient-to-br from-blue-600 to-blue-800 text-white p-8 rounded-2xl shadow-xl overflow-hidden"
              >
                <div className="relative z-10">
                  <h3 className="text-2xl font-bold mb-4">Media Center</h3>
                  <p className="text-blue-100 mb-6">
                    News, events, magazines, and research publications
                  </p>
                  <div className="flex items-center text-blue-200">
                    <span className="font-medium">Explore</span>
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-2 transition-transform" />
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16 group-hover:scale-150 transition-transform duration-500" />
              </Link>
            </motion.div>

            <motion.div
              whileHover={{ scale: 1.05, rotateY: -5 }}
              className="relative group"
            >
              <Link
                href="/media?tab=events"
                className="block bg-gradient-to-br from-purple-600 to-purple-800 text-white p-8 rounded-2xl shadow-xl overflow-hidden"
              >
                <div className="relative z-10">
                  <h3 className="text-2xl font-bold mb-4">Events</h3>
                  <p className="text-purple-100 mb-6">
                    View all upcoming and past events
                  </p>
                  <div className="flex items-center text-purple-200">
                    <span className="font-medium">View Events</span>
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-2 transition-transform" />
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-32 h-32 bg-white/10 rounded-full -translate-y-16 translate-x-16 group-hover:scale-150 transition-transform duration-500" />
              </Link>
            </motion.div>
          </motion.div>

          {/* Additional Quick Link for Membership */}
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            transition={{ delay: 0.2 }}
            className="mt-8 flex justify-center"
          >
            <motion.div whileHover={{ scale: 1.05 }} className="relative group">
              <Link
                href="/membership"
                className="block bg-gradient-to-br from-green-600 to-emerald-700 text-white p-6 rounded-2xl shadow-xl overflow-hidden max-w-md"
              >
                <div className="relative z-10 text-center">
                  <h3 className="text-xl font-bold mb-3">Join Our Community</h3>
                  <p className="text-green-100 mb-4">
                    Become a member and access exclusive benefits
                  </p>
                  <div className="flex items-center justify-center text-green-200">
                    <span className="font-medium">Join Now</span>
                    <ArrowRight className="ml-2 h-5 w-5 group-hover:translate-x-2 transition-transform" />
                  </div>
                </div>
                <div className="absolute top-0 right-0 w-24 h-24 bg-white/10 rounded-full -translate-y-12 translate-x-12 group-hover:scale-150 transition-transform duration-500" />
              </Link>
            </motion.div>
          </motion.div>
        </div>
      </section>

      <Footer />
      <BackendStatus isConnected={isBackendConnected} />
    </div>
  );
}
