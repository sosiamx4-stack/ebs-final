"use client";

import { useState, useEffect } from "react";
import { useQuery } from "@tanstack/react-query";
import { motion, AnimatePresence } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { mediaAPI } from "@/lib/api";
import {
  Calendar,
  Download,
  ExternalLink,
  FileText,
  Image as ImageIcon,
  Video,
  Search,
  Filter,
} from "lucide-react";
import { formatDate } from "@/lib/utils";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import { getImageUrl } from "@/lib/imageUtils";

export default function MediaPage() {
  const [activeTab, setActiveTab] = useState("news");
  const [searchTerm, setSearchTerm] = useState("");

  // Handle URL parameters for tab switching
  useEffect(() => {
    const urlParams = new URLSearchParams(window.location.search);
    const tabParam = urlParams.get("tab");
    if (
      tabParam &&
      ["news", "events", "magazines", "research", "webinars"].includes(tabParam)
    ) {
      setActiveTab(tabParam);
    }
  }, []);

  // Fetch all media data from a single endpoint
  const {
    data: allMedia,
    isLoading: mediaLoading,
    error: mediaError,
  } = useQuery({
    queryKey: ["all-media"],
    queryFn: () => mediaAPI.getAllMedia(),
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  // Fallback to individual API calls if needed
  const {
    data: news,
    isLoading: newsLoading,
    error: newsError,
  } = useQuery({
    queryKey: ["media-news"],
    queryFn: () => mediaAPI.getNews(),
    retry: 1,
    staleTime: 5 * 60 * 1000,
    enabled: !allMedia?.data?.data, // Only fetch if all media data is not available
  });

  const {
    data: events,
    isLoading: eventsLoading,
    error: eventsError,
  } = useQuery({
    queryKey: ["media-events"],
    queryFn: () => mediaAPI.getEventArchives(),
    retry: 1,
    staleTime: 5 * 60 * 1000,
    enabled: !allMedia?.data?.data,
  });

  const {
    data: magazines,
    isLoading: magazinesLoading,
    error: magazinesError,
  } = useQuery({
    queryKey: ["media-magazines"],
    queryFn: () => mediaAPI.getMagazines(),
    retry: 1,
    staleTime: 5 * 60 * 1000,
    enabled: !allMedia?.data?.data,
  });

  const {
    data: research,
    isLoading: researchLoading,
    error: researchError,
  } = useQuery({
    queryKey: ["media-research"],
    queryFn: () => mediaAPI.getResearch(),
    retry: 1,
    staleTime: 5 * 60 * 1000,
    enabled: !allMedia?.data?.data,
  });

  const {
    data: webinars,
    isLoading: webinarsLoading,
    error: webinarsError,
  } = useQuery({
    queryKey: ["media-webinars"],
    queryFn: () => mediaAPI.getWebinars(),
    retry: 1,
    staleTime: 5 * 60 * 1000,
    enabled: !allMedia?.data?.data,
  });

  // Extract data from the new backend structure with safety checks
  const backendData = allMedia?.data?.data || news?.data?.data;

  // Ensure all data variables are arrays
  const newsData = Array.isArray(backendData?.news?.articles)
    ? backendData.news.articles
    : Array.isArray(news?.data?.data)
    ? news.data.data
    : [];

  const eventsData = Array.isArray(backendData?.events?.archives)
    ? backendData.events.archives
    : Array.isArray(events?.data?.data)
    ? events.data.data
    : [];

  const magazinesData = Array.isArray(backendData?.magazines?.issues)
    ? backendData.magazines.issues
    : Array.isArray(magazines?.data?.data)
    ? magazines.data.data
    : [];

  const researchData = Array.isArray(backendData?.research?.papers)
    ? backendData.research.papers
    : Array.isArray(research?.data?.data)
    ? research.data.data
    : [];

  const webinarsData = Array.isArray(backendData?.webinars?.records)
    ? backendData.webinars.records
    : Array.isArray(webinars?.data?.data)
    ? webinars.data.data
    : [];

  // Combined loading state
  const isLoading =
    mediaLoading ||
    newsLoading ||
    eventsLoading ||
    magazinesLoading ||
    researchLoading ||
    webinarsLoading;

  const [heroRef, heroInView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });

  const tabs = [
    { id: "news", name: "News", icon: FileText, count: newsData.length },
    { id: "events", name: "Events", icon: Calendar, count: eventsData.length },
    {
      id: "magazines",
      name: "Magazines",
      icon: ImageIcon,
      count: magazinesData.length,
    },
    {
      id: "research",
      name: "Research",
      icon: ExternalLink,
      count: researchData.length,
    },
    {
      id: "webinars",
      name: "Webinars",
      icon: Video,
      count: webinarsData.length,
    },
  ];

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

  const filterData = (data) => {
    // Ensure data is an array
    if (!Array.isArray(data)) {
      console.warn("filterData received non-array data:", data);
      return [];
    }

    if (!searchTerm) return data;
    return data.filter(
      (item) =>
        item.title?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.description?.toLowerCase().includes(searchTerm.toLowerCase()) ||
        item.excerpt?.toLowerCase().includes(searchTerm.toLowerCase())
    );
  };

  const renderNewsCard = (item) => (
    <motion.article
      key={item.id}
      variants={itemVariants}
      whileHover={{ y: -5, scale: 1.02 }}
      className="bg-white rounded-2xl shadow-lg overflow-hidden group border border-gray-100"
    >
      {item.imageUrl && (
        <div className="relative h-48 overflow-hidden">
          <img
            src={getImageUrl(item.imageUrl)}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
            onError={(e) => {
              e.target.style.display = "none";
            }}
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/50 to-transparent" />
        </div>
      )}

      <div className="p-6">
        <div className="flex items-center text-sm text-blue-600 mb-3 font-medium">
          <Calendar className="h-4 w-4 mr-2" />
          {formatDate(item.publishDate || item.createdAt)}
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-3 group-hover:text-blue-600 transition-colors">
          {item.title}
        </h3>
        <p className="text-gray-600 leading-relaxed mb-4">
          {item.excerpt || item.description}
        </p>
        {item.author && (
          <p className="text-sm text-gray-500 mb-2">
            <strong>Author:</strong> {item.author.firstName}{" "}
            {item.author.lastName}
          </p>
        )}
        {item.source && (
          <p className="text-sm text-gray-500 mb-2">
            <strong>Source:</strong> {item.source}
          </p>
        )}
        {item.citation && (
          <p className="text-xs text-gray-400 mb-4 italic">
            <strong>Citation:</strong> {item.citation}
          </p>
        )}
        <motion.button
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="text-blue-600 font-medium hover:text-blue-700 transition-colors"
        >
          Read More →
        </motion.button>
      </div>
    </motion.article>
  );

  const renderEventCard = (item) => (
    <motion.article
      key={item.id}
      variants={itemVariants}
      whileHover={{ y: -5, scale: 1.02 }}
      className="bg-white rounded-2xl shadow-lg overflow-hidden group border border-gray-100"
    >
      {item.imageUrl && (
        <div className="relative h-48 overflow-hidden">
          <img
            src={getImageUrl(item.imageUrl)}
            alt={item.title}
            className="w-full h-full object-cover group-hover:scale-110 transition-transform duration-300"
          />
        </div>
      )}

      <div className="p-6">
        <div className="flex items-center text-sm text-green-600 mb-3 font-medium">
          <Calendar className="h-4 w-4 mr-2" />
          {formatDate(item.date)}
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-3">{item.title}</h3>
        <p className="text-gray-600 leading-relaxed">{item.description}</p>
      </div>
    </motion.article>
  );

  const renderMagazineCard = (item) => (
    <motion.article
      key={item.id}
      variants={itemVariants}
      whileHover={{ y: -5, scale: 1.02 }}
      className="bg-white rounded-2xl shadow-lg overflow-hidden group border border-gray-100"
    >
      <div className="p-6">
        <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <ImageIcon className="h-8 w-8 text-purple-600" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-3 text-center">
          {item.title}
        </h3>
        <div className="flex items-center justify-center text-sm text-purple-600 mb-4 font-medium">
          <Calendar className="h-4 w-4 mr-2" />
          {formatDate(item.publishDate)}
        </div>
        <motion.a
          href={item.pdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center justify-center w-full bg-purple-600 text-white py-3 rounded-lg font-medium hover:bg-purple-700 transition-colors"
        >
          <Download className="h-4 w-4 mr-2" />
          Download PDF
        </motion.a>
      </div>
    </motion.article>
  );

  const renderResearchCard = (item) => (
    <motion.article
      key={item.id}
      variants={itemVariants}
      whileHover={{ y: -5, scale: 1.02 }}
      className="bg-white rounded-2xl shadow-lg overflow-hidden group border border-gray-100"
    >
      <div className="p-6">
        <h3 className="text-xl font-bold text-gray-900 mb-3">{item.title}</h3>
        <p className="text-gray-600 mb-3">
          <strong>Authors:</strong> {item.authors}
        </p>
        <div className="flex items-center text-sm text-orange-600 mb-3 font-medium">
          <Calendar className="h-4 w-4 mr-2" />
          {formatDate(item.publishDate)}
        </div>
        {item.source && (
          <p className="text-sm text-gray-500 mb-3">
            <strong>Published in:</strong> {item.source}
          </p>
        )}
        {item.abstract && (
          <p className="text-sm text-gray-600 mb-3">
            <strong>Abstract:</strong> {item.abstract}
          </p>
        )}
        {item.citation && (
          <div className="text-xs text-gray-400 mb-4 p-3 bg-gray-50 rounded border-l-4 border-orange-200">
            <strong>Citation:</strong>
            <br />
            <span className="font-mono">{item.citation}</span>
          </div>
        )}
        <motion.a
          href={item.externalUrl || item.linkUrl || item.pdfUrl}
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center justify-center w-full bg-orange-600 text-white py-3 rounded-lg font-medium hover:bg-orange-700 transition-colors"
        >
          <ExternalLink className="h-4 w-4 mr-2" />
          {item.pdfUrl ? "Download PDF" : "View Research"}
        </motion.a>
      </div>
    </motion.article>
  );

  const renderWebinarCard = (item) => (
    <motion.article
      key={item.id}
      variants={itemVariants}
      whileHover={{ y: -5, scale: 1.02 }}
      className="bg-white rounded-2xl shadow-lg overflow-hidden group border border-gray-100"
    >
      <div className="p-6">
        <div className="w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mx-auto mb-4">
          <Video className="h-8 w-8 text-red-600" />
        </div>
        <h3 className="text-xl font-bold text-gray-900 mb-3 text-center">
          {item.title}
        </h3>
        <div className="flex items-center justify-center text-sm text-red-600 mb-4 font-medium">
          <Calendar className="h-4 w-4 mr-2" />
          {formatDate(item.date)}
        </div>
        <p className="text-gray-600 text-center mb-4">{item.description}</p>
        <motion.a
          href={item.webinarUrl || item.linkUrl}
          target="_blank"
          rel="noopener noreferrer"
          whileHover={{ scale: 1.05 }}
          whileTap={{ scale: 0.95 }}
          className="flex items-center justify-center w-full bg-red-600 text-white py-3 rounded-lg font-medium hover:bg-red-700 transition-colors"
        >
          <Video className="h-4 w-4 mr-2" />
          Watch Webinar
        </motion.a>
      </div>
    </motion.article>
  );

  const getCurrentData = () => {
    switch (activeTab) {
      case "news":
        return filterData(newsData);
      case "events":
        return filterData(eventsData);
      case "magazines":
        return filterData(magazinesData);
      case "research":
        return filterData(researchData);
      case "webinars":
        return filterData(webinarsData);
      default:
        return [];
    }
  };

  const renderCurrentContent = () => {
    const data = getCurrentData();
    if (isLoading) {
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <p className="text-gray-500 text-lg">Loading {activeTab}...</p>
        </motion.div>
      );
    }

    // Final safety check to ensure data is an array
    if (!Array.isArray(data)) {
      console.error("renderCurrentContent: data is not an array:", data);
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">
            Error loading {activeTab} data. Please try again.
          </p>
        </motion.div>
      );
    }

    if (data.length === 0) {
      return (
        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          className="text-center py-12"
        >
          <FileText className="h-16 w-16 text-gray-400 mx-auto mb-4" />
          <p className="text-gray-500 text-lg">
            {searchTerm
              ? "No results found for your search."
              : `No ${activeTab} available at the moment.`}
          </p>
        </motion.div>
      );
    }

    return (
      <motion.div
        variants={containerVariants}
        initial="hidden"
        animate="visible"
        className="grid md:grid-cols-2 lg:grid-cols-3 gap-8"
      >
        {data.map((item, index) => {
          switch (activeTab) {
            case "news":
              return renderNewsCard(item);
            case "events":
              return renderEventCard(item);
            case "magazines":
              return renderMagazineCard(item);
            case "research":
              return renderResearchCard(item);
            case "webinars":
              return renderWebinarCard(item);
            default:
              return null;
          }
        })}
      </motion.div>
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
          <h1 className="text-4xl md:text-6xl font-bold mb-6">Media Center</h1>
          <p className="text-xl md:text-2xl max-w-3xl mx-auto text-blue-100">
            Stay updated with the latest news, events, research, and resources
            from the Ethiopian EBIMS Society
          </p>
        </motion.div>
      </section>

      {/* Content Section */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Search and Filter */}
          <div className="mb-12">
            <div className="max-w-md mx-auto relative">
              <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-5 w-5 text-gray-400" />
              <input
                type="text"
                placeholder="Search media content..."
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                className="w-full pl-10 pr-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
              />
            </div>
          </div>

          {/* Tabs */}
          <div className="mb-12">
            <div className="flex flex-wrap justify-center gap-2">
              {tabs.map((tab) => (
                <motion.button
                  key={tab.id}
                  whileHover={{ scale: 1.05 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center px-6 py-3 rounded-full font-medium transition-all duration-300 ${
                    activeTab === tab.id
                      ? "bg-blue-600 text-white shadow-lg"
                      : "bg-white text-gray-700 hover:bg-blue-50 border border-gray-200"
                  }`}
                >
                  <tab.icon className="h-5 w-5 mr-2" />
                  {tab.name}
                  <span
                    className={`ml-2 px-2 py-1 rounded-full text-xs ${
                      activeTab === tab.id
                        ? "bg-white/20 text-white"
                        : "bg-gray-100 text-gray-600"
                    }`}
                  >
                    {tab.count}
                  </span>
                </motion.button>
              ))}
            </div>
          </div>

          {/* Content */}
          <AnimatePresence mode="wait">
            <motion.div
              key={activeTab}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              transition={{ duration: 0.3 }}
            >
              {renderCurrentContent()}
            </motion.div>
          </AnimatePresence>
        </div>
      </section>

      <Footer />
    </div>
  );
}
