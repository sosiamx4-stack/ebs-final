"use client";

import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import { useInView } from "react-intersection-observer";
import { membershipAPI } from "@/lib/api";
import {
  Check,
  Users,
  GraduationCap,
  ExternalLink,
  Star,
  Award,
  Target,
  Building,
} from "lucide-react";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";

export default function MembershipPage() {
  const {
    data: membershipTypes,
    isLoading: membershipLoading,
    error: membershipError,
  } = useQuery({
    queryKey: ["membership-types"],
    queryFn: () => membershipAPI.getTypes(),
    retry: 1,
    staleTime: 5 * 60 * 1000,
  });

  // Extract and process membership data from backend
  const rawMemberships = membershipTypes?.data?.data || [];

  // Parse benefits from JSON strings and process the data
  const memberships = rawMemberships.map((membership) => {
    let benefits = [];
    if (membership.benefits) {
      try {
        benefits =
          typeof membership.benefits === "string"
            ? JSON.parse(membership.benefits)
            : membership.benefits;
      } catch (e) {
        console.warn(
          "Failed to parse benefits for membership:",
          membership.name,
          e
        );
        benefits = [];
      }
    }

    return {
      ...membership,
      benefits,
      // Ensure instructions are properly formatted
      instructions: membership.instructions || "",
    };
  });

  const isBackendConnected = !membershipError;

  const [heroRef, heroInView] = useInView({
    triggerOnce: true,
    threshold: 0.1,
  });
  const [benefitsRef, benefitsInView] = useInView({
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

  const defaultMemberships = [
    {
      id: "regular",
      title: "Regular Membership",
      description: "For professionals in the construction and design industry",
      price: "ETB 500/year",
      icon: Users,
      color: "blue",
      benefits: [
        "Access to all EBIMS training workshops",
        "Monthly industry newsletters",
        "Networking events and conferences",
        "Technical support and consultation",
        "Access to EBIMS software discounts",
        "Professional certification programs",
        "Industry best practices documentation",
        "Priority booking for events",
      ],
      steps: [
        "Fill out the membership application form",
        "Pay the annual membership fee",
        "Receive confirmation and welcome package",
        "Start accessing member benefits",
      ],
      formUrl: "https://forms.google.com/regular-membership",
      featured: true,
    },
    {
      id: "student",
      title: "Student Membership",
      description: "Special rates for full-time students",
      price: "ETB 200/year",
      icon: GraduationCap,
      color: "green",
      benefits: [
        "Access to student-focused EBIMS workshops",
        "Educational resources and tutorials",
        "Career guidance and mentorship",
        "Student networking events",
        "Discounted conference tickets",
        "Access to internship opportunities",
        "Academic project support",
        "Free access to online courses",
      ],
      steps: [
        "Fill out the student membership form",
        "Upload valid student ID or enrollment letter",
        "Pay the discounted student fee",
        "Receive student member benefits",
      ],
      formUrl: "https://forms.google.com/student-membership",
      note: "Available to full-time students only. Valid student ID required.",
      featured: false,
    },
  ];

  // Map backend data to frontend structure
  const processedMemberships = memberships.map((membership, index) => {
    // Determine icon and color based on membership type
    let icon = Users;
    let color = "blue";
    let featured = false;

    if (membership.name.toLowerCase().includes("student")) {
      icon = GraduationCap;
      color = "green";
    } else if (membership.name.toLowerCase().includes("corporate")) {
      icon = Building;
      color = "purple";
    } else if (membership.name.toLowerCase().includes("professional")) {
      icon = Users;
      color = "blue";
      featured = true; // Make professional membership featured
    }

    // Parse instructions into steps
    const steps = membership.instructions
      ? membership.instructions.split("\n").filter((step) => step.trim())
      : [];

    return {
      id: membership.id,
      title: membership.name,
      description: membership.description,
      price: membership.price || "Contact for pricing",
      icon,
      color,
      benefits: membership.benefits || [],
      steps,
      formUrl: membership.formUrl,
      featured,
      isActive: membership.isActive,
    };
  });

  const membershipData =
    processedMemberships.length > 0 ? processedMemberships : defaultMemberships;

  const getColorClasses = (color, type = "bg") => {
    const colors = {
      blue: {
        bg: "bg-blue-600",
        bgLight: "bg-blue-100",
        text: "text-blue-600",
        border: "border-blue-200",
        hover: "hover:bg-blue-700",
      },
      green: {
        bg: "bg-green-600",
        bgLight: "bg-green-100",
        text: "text-green-600",
        border: "border-green-200",
        hover: "hover:bg-green-700",
      },
      purple: {
        bg: "bg-purple-600",
        bgLight: "bg-purple-100",
        text: "text-purple-600",
        border: "border-purple-200",
        hover: "hover:bg-purple-700",
      },
    };
    return colors[color] || colors.blue;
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
            Join Our Community
          </h1>
          <p className="text-xl md:text-2xl max-w-3xl mx-auto text-blue-100">
            Become part of Ethiopia's leading EBIMS community and advance your
            career in construction technology
          </p>
        </motion.div>
      </section>

      {/* Membership Benefits Overview */}
      <section ref={benefitsRef} className="py-20 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            animate={
              benefitsInView ? { opacity: 1, y: 0 } : { opacity: 0, y: 30 }
            }
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Why Join EBS?
            </h2>
            <p className="text-xl text-gray-600 max-w-3xl mx-auto">
              Unlock exclusive benefits and accelerate your EBIMS journey with
              our comprehensive membership program
            </p>
          </motion.div>

          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate={benefitsInView ? "visible" : "hidden"}
            className="grid md:grid-cols-3 gap-8 mb-16"
          >
            <motion.div variants={itemVariants} className="text-center">
              <div className="w-16 h-16 bg-blue-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Star className="h-8 w-8 text-blue-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Expert Training
              </h3>
              <p className="text-gray-600">
                Access world-class EBIMS training programs led by industry
                experts and certified professionals.
              </p>
            </motion.div>

            <motion.div variants={itemVariants} className="text-center">
              <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Users className="h-8 w-8 text-green-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Professional Network
              </h3>
              <p className="text-gray-600">
                Connect with like-minded professionals, share knowledge, and
                build valuable industry relationships.
              </p>
            </motion.div>

            <motion.div variants={itemVariants} className="text-center">
              <div className="w-16 h-16 bg-purple-100 rounded-full flex items-center justify-center mx-auto mb-6">
                <Award className="h-8 w-8 text-purple-600" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-4">
                Career Growth
              </h3>
              <p className="text-gray-600">
                Advance your career with certifications, mentorship programs,
                and exclusive job opportunities.
              </p>
            </motion.div>
          </motion.div>
        </div>
      </section>

      {/* Membership Plans */}
      <section className="py-20 bg-gray-50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <motion.div
            initial={{ opacity: 0, y: 30 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true }}
            className="text-center mb-16"
          >
            <h2 className="text-4xl font-bold text-gray-900 mb-4">
              Choose Your Membership
            </h2>
            <p className="text-xl text-gray-600">
              Select the membership plan that best fits your needs and goals
            </p>
          </motion.div>

          <div className="grid lg:grid-cols-2 gap-8 max-w-5xl mx-auto">
            {membershipData.map((membership, index) => {
              const colorClasses = getColorClasses(membership.color);
              const IconComponent = membership.icon;

              return (
                <motion.div
                  key={membership.id}
                  initial={{ opacity: 0, y: 30 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true }}
                  transition={{ delay: index * 0.2 }}
                  whileHover={{ y: -10, scale: 1.02 }}
                  className={`relative bg-white rounded-2xl shadow-xl overflow-hidden ${
                    membership.featured
                      ? "ring-4 ring-blue-500 ring-opacity-50"
                      : ""
                  }`}
                >
                  {membership.featured && (
                    <div className="absolute top-0 left-0 right-0 bg-blue-600 text-white text-center py-2 text-sm font-medium">
                      Most Popular
                    </div>
                  )}

                  <div className={`p-8 ${membership.featured ? "pt-12" : ""}`}>
                    {/* Header */}
                    <div className="text-center mb-8">
                      <div
                        className={`w-16 h-16 ${colorClasses.bgLight} rounded-full flex items-center justify-center mx-auto mb-4`}
                      >
                        <IconComponent
                          className={`h-8 w-8 ${colorClasses.text}`}
                        />
                      </div>
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">
                        {membership.title}
                      </h3>
                      <p className="text-gray-600 mb-4">
                        {membership.description}
                      </p>
                      <div className="text-3xl font-bold text-gray-900">
                        {membership.price}
                      </div>
                      {membership.note && (
                        <p className="text-sm text-orange-600 mt-2 font-medium">
                          {membership.note}
                        </p>
                      )}
                    </div>

                    {/* Benefits */}
                    <div className="mb-8">
                      <h4 className="text-lg font-semibold text-gray-900 mb-4">
                        Benefits Include:
                      </h4>
                      <ul className="space-y-3">
                        {membership.benefits.map((benefit, idx) => (
                          <li key={idx} className="flex items-start">
                            <Check
                              className={`h-5 w-5 ${colorClasses.text} mr-3 mt-0.5 flex-shrink-0`}
                            />
                            <span className="text-gray-600">{benefit}</span>
                          </li>
                        ))}
                      </ul>
                    </div>

                    {/* Steps */}
                    <div className="mb-8">
                      <h4 className="text-lg font-semibold text-gray-900 mb-4">
                        How to Join:
                      </h4>
                      <ol className="space-y-2">
                        {membership.steps.map((step, idx) => (
                          <li key={idx} className="flex items-start">
                            <span
                              className={`inline-flex items-center justify-center w-6 h-6 ${colorClasses.bg} text-white text-sm font-medium rounded-full mr-3 mt-0.5 flex-shrink-0`}
                            >
                              {idx + 1}
                            </span>
                            <span className="text-gray-600">{step}</span>
                          </li>
                        ))}
                      </ol>
                    </div>

                    {/* CTA Button */}
                    <motion.a
                      href={membership.formUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      whileHover={{ scale: 1.05 }}
                      whileTap={{ scale: 0.95 }}
                      className={`flex items-center justify-center w-full ${colorClasses.bg} ${colorClasses.hover} text-white py-4 rounded-xl font-semibold transition-all duration-300 shadow-lg`}
                    >
                      <span>Register Now</span>
                      <ExternalLink className="ml-2 h-5 w-5" />
                    </motion.a>
                  </div>
                </motion.div>
              );
            })}
          </div>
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
              Ready to Transform Your Career?
            </h2>
            <p className="text-xl text-blue-100 mb-8 max-w-2xl mx-auto">
              Join hundreds of professionals who are already advancing their
              careers with EBIMS technology. Start your journey today!
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <motion.a
                href="#membership"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="inline-flex items-center px-8 py-4 bg-white text-blue-600 font-semibold rounded-full hover:bg-blue-50 transition-all duration-300 shadow-lg"
              >
                Choose Membership
              </motion.a>
              <motion.a
                href="/contact"
                whileHover={{ scale: 1.05 }}
                whileTap={{ scale: 0.95 }}
                className="inline-flex items-center px-8 py-4 border-2 border-white text-white font-semibold rounded-full hover:bg-white hover:text-blue-600 transition-all duration-300"
              >
                Contact Us
              </motion.a>
            </div>
          </motion.div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
