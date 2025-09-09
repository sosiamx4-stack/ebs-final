"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

import { contactAPI } from "@/lib/api";
import { formatDate } from "@/lib/utils";

import {
  Save,
  Mail,
  Eye,
  Trash2,
  Reply,
  MapPin,
  ExternalLink,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Card from "@/components/ui/Card";
import Modal from "@/components/ui/Modal";
import toast from "react-hot-toast";

// ----------------------
// Zod Schema
// ----------------------
const contactInfoSchema = z.object({
  email: z.string().email("Please enter a valid email"),
  phone: z.string().optional(),
  address: z.string().optional(),
  mapEmbedCode: z.string().optional(),
});

// ----------------------
// Component
// ----------------------
export default function ContactAdminPage() {
  const [activeTab, setActiveTab] = useState("info");
  const [selectedMessage, setSelectedMessage] = useState(null);
  const [isMessageModalOpen, setIsMessageModalOpen] = useState(false);
  const [mapUrl, setMapUrl] = useState("");

  const queryClient = useQueryClient();

  const tabs = [
    { id: "info", name: "Contact Information" },
    { id: "messages", name: "Messages" },
  ];

  // ----------------------
  // Fetch contact info
  // ----------------------
  const { data: contactInfo, isLoading: infoLoading } = useQuery({
    queryKey: ["contact-info"],
    queryFn: contactAPI.getInfo,
  });

  // ----------------------
  // Fetch messages (only when messages tab is active)
  // ----------------------
  const { data: messages, isLoading: messagesLoading } = useQuery({
    queryKey: ["contact-messages"],
    queryFn: contactAPI.getMessages,
    enabled: activeTab === "messages",
  });

  const messagesArray = Array.isArray(messages?.data?.data.messages)
    ? messages.data.data.messages
    : [];

  const unreadCount = messagesArray.filter((msg) => !msg.isRead).length;

  // ----------------------
  // Map Helper Functions
  // ----------------------
  const convertGoogleMapsUrlToEmbed = (url) => {
    try {
      // Extract coordinates or place ID from Google Maps URL
      const apiKey = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;
      const urlObj = new URL(url);

      // Handle different Google Maps URL formats
      if (url.includes("/maps/place/")) {
        // Extract place information
        const pathParts = urlObj.pathname.split("/");
        const placeIndex = pathParts.indexOf("place");
        if (placeIndex !== -1 && placeIndex + 1 < pathParts.length) {
          const placeName = pathParts[placeIndex + 1];
          return `<iframe src="https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(
            placeName
          )}" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
        }
      } else if (url.includes("@")) {
        // Extract coordinates from URL
        const coordMatch = url.match(/@(-?\d+\.\d+),(-?\d+\.\d+)/);
        if (coordMatch) {
          const lat = coordMatch[1];
          const lng = coordMatch[2];
          return `<iframe src="https://www.google.com/maps/embed/v1/view?key=${apiKey}&center=${lat},${lng}&zoom=15" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
        }
      }

      // Fallback: use the URL as a search query
      const searchQuery =
        urlObj.searchParams.get("q") || "Ethiopian EBIMS Society, Addis Ababa";
      return `<iframe src="https://www.google.com/maps/embed/v1/place?key=${apiKey}&q=${encodeURIComponent(
        searchQuery
      )}" width="600" height="450" style="border:0;" allowfullscreen="" loading="lazy" referrerpolicy="no-referrer-when-downgrade"></iframe>`;
    } catch (error) {
      console.error("Error converting Google Maps URL:", error);
      return "";
    }
  };

  const extractUrlFromEmbed = (embedCode) => {
    try {
      const srcMatch = embedCode.match(/src="([^"]+)"/);
      if (srcMatch) {
        return srcMatch[1];
      }
    } catch (error) {
      console.error("Error extracting URL from embed code:", error);
    }
    return "";
  };

  const handleMapUrlChange = (url) => {
    setMapUrl(url);
    if (url.trim()) {
      const embedCode = convertGoogleMapsUrlToEmbed(url);
      form.setValue("mapEmbedCode", embedCode);
    } else {
      form.setValue("mapEmbedCode", "");
    }
  };

  // ----------------------
  // React Hook Form
  // ----------------------
  const form = useForm({
    resolver: zodResolver(contactInfoSchema),
    defaultValues: {
      email: "",
      phone: "",
      address: "",
      mapEmbedCode: "",
    },
  });

  useEffect(() => {
    if (contactInfo?.data?.data) {
      const info = contactInfo.data.data;

      form.reset({
        email: info.email || "",
        phone: info.phone || "",
        address: info.address || "",
        mapEmbedCode: info.mapEmbedCode || "",
      });

      // Extract URL from existing embed code if available
      if (info.mapEmbedCode) {
        const extractedUrl = extractUrlFromEmbed(info.mapEmbedCode);
        setMapUrl(extractedUrl);
      }
    }
  }, [contactInfo, form]);

  // ----------------------
  // Mutations
  // ----------------------
  const updateInfoMutation = useMutation({
    mutationFn: (data) => contactAPI.updateInfo(data),
    onSuccess: () => {
      toast.success("Contact information updated successfully!");
      queryClient.invalidateQueries(["contact-info"]);
    },
    onError: (error) =>
      toast.error(
        error?.response?.data?.message || "Failed to update contact info"
      ),
  });

  const deleteMessageMutation = useMutation({
    mutationFn: (id) => contactAPI.deleteMessage(id),
    onSuccess: () => {
      toast.success("Message deleted successfully!");
      queryClient.invalidateQueries(["contact-messages"]);
    },
    onError: (error) =>
      toast.error(error?.response?.data?.message || "Failed to delete message"),
  });

  const markAsReadMutation = useMutation({
    mutationFn: (id) => contactAPI.markMessageAsRead(id),
    onSuccess: () => queryClient.invalidateQueries(["contact-messages"]),
  });

  // ----------------------
  // Handlers
  // ----------------------
  const onSubmit = (data) => {
    // Transform data to match backend expectations
    const transformedData = {
      email: data.email,
      phone: data.phone?.trim() || null,
      address: data.address?.trim() || null,
      mapEmbedCode: data.mapEmbedCode?.trim() || null,
    };

    updateInfoMutation.mutate(transformedData);
  };

  const handleViewMessage = (message) => {
    setSelectedMessage(message);
    setIsMessageModalOpen(true);
    if (!message.isRead) markAsReadMutation.mutate(message.id);
  };

  const handleDeleteMessage = (id) => {
    if (confirm("Are you sure you want to delete this message?")) {
      deleteMessageMutation.mutate(id);
    }
  };

  // ----------------------
  // JSX
  // ----------------------
  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Contact Management</h1>
        <p className="text-gray-600">
          Manage contact information and view messages
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                activeTab === tab.id
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              <span>{tab.name}</span>
              {tab.id === "messages" && unreadCount > 0 && (
                <span className="bg-red-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">
                  {unreadCount}
                </span>
              )}
            </button>
          ))}
        </nav>
      </div>

      {/* Contact Info Tab */}
      {activeTab === "info" && (
        <Card>
          <Card.Header>
            <h3 className="text-lg font-semibold text-gray-500">
              Contact Information
            </h3>
          </Card.Header>
          <Card.Content>
            {infoLoading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-gray-200 rounded w-1/4" />
                <div className="h-10 bg-gray-200 rounded" />
                <div className="h-4 bg-gray-200 rounded w-1/4" />
                <div className="h-10 bg-gray-200 rounded" />
              </div>
            ) : (
              <form
                onSubmit={form.handleSubmit(onSubmit)}
                className="space-y-6"
              >
                <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                  <Input
                    label="Email Address"
                    type="email"
                    placeholder="info@ethiopianEBIMS.org"
                    {...form.register("email")}
                    error={form.formState.errors.email?.message}
                  />
                  <Input
                    label="Phone Number"
                    placeholder="+251 11 123 4567"
                    {...form.register("phone")}
                    error={form.formState.errors.phone?.message}
                  />
                </div>

                <Textarea
                  label="Address"
                  placeholder="Office address..."
                  rows={2}
                  {...form.register("address")}
                  error={form.formState.errors.address?.message}
                />

                {/* Map Section */}
                <div className="space-y-4">
                  <div className="flex items-center space-x-2">
                    <MapPin className="h-5 w-5 text-blue-600" />
                    <h4 className="text-md font-semibold text-gray-900">
                      Location Map
                    </h4>
                  </div>

                  <div className="bg-blue-50 border border-blue-200 rounded-lg p-4">
                    <div className="flex items-start space-x-2">
                      <div className="flex-shrink-0">
                        <div className="w-2 h-2 bg-blue-400 rounded-full mt-2"></div>
                      </div>
                      <div className="text-sm text-blue-800">
                        <p className="font-medium">How to add a map:</p>
                        <ol className="mt-1 list-decimal list-inside space-y-1">
                          <li>
                            Go to Google Maps and search for your location
                          </li>
                          <li>Copy the URL from your browser</li>
                          <li>Paste it in the field below</li>
                          <li>
                            The embed code will be generated automatically
                          </li>
                        </ol>
                      </div>
                    </div>
                  </div>

                  <div className="space-y-1">
                    <label className="block text-sm font-medium text-gray-700">
                      Google Maps URL
                    </label>
                    <div className="relative">
                      <input
                        type="url"
                        placeholder="https://maps.google.com/..."
                        value={mapUrl}
                        onChange={(e) => handleMapUrlChange(e.target.value)}
                        className="block w-full pl-10 pr-3 py-2 border border-gray-200 rounded-md shadow-sm text-gray-700 placeholder-gray-300 focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                      />
                      <ExternalLink className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-gray-400" />
                    </div>
                  </div>

                  <Textarea
                    label="Generated Embed Code (Auto-filled)"
                    placeholder="Embed code will appear here automatically..."
                    rows={3}
                    {...form.register("mapEmbedCode")}
                    error={form.formState.errors.mapEmbedCode?.message}
                    readOnly
                    className="bg-gray-50"
                  />

                  {/* Map Preview */}
                  {form.watch("mapEmbedCode") && (
                    <div className="space-y-2">
                      <label className="block text-sm font-medium text-gray-700">
                        Map Preview
                      </label>
                      {mapUrl && (
                        <div
                          className="border border-gray-300 rounded-lg overflow-hidden"
                          dangerouslySetInnerHTML={{
                            __html: form
                              .watch("mapEmbedCode")
                              .replace(
                                "YOUR_API_KEY",
                                process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY
                              ),
                          }}
                        />
                      )}
                      <p className="text-xs text-gray-500">
                        Note: Replace 'YOUR_API_KEY' with your actual Google
                        Maps API key for production use.
                      </p>
                    </div>
                  )}
                </div>

                <Button
                  type="submit"
                  loading={updateInfoMutation.isPending}
                  className="w-full"
                >
                  <Save className="h-4 w-4 mr-2" /> Save Contact Information
                </Button>
              </form>
            )}
          </Card.Content>
        </Card>
      )}

      {/* Messages Tab */}
      {activeTab === "messages" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-500">
              Contact Messages
            </h3>
            {unreadCount > 0 && (
              <span className="text-sm text-red-600 font-medium">
                {unreadCount} unread message{unreadCount !== 1 ? "s" : ""}
              </span>
            )}
          </div>

          {messagesLoading ? (
            <div className="space-y-4">
              {[...Array(5)].map((_, i) => (
                <div
                  key={i}
                  className="animate-pulse bg-gray-200 h-24 rounded-lg"
                />
              ))}
            </div>
          ) : messagesArray.length === 0 ? (
            <Card>
              <Card.Content className="p-8 text-center">
                <Mail className="h-12 w-12 text-gray-400 mx-auto mb-4" />
                <h3 className="text-lg font-medium text-gray-900 mb-2">
                  No messages yet
                </h3>
                <p className="text-gray-600">
                  Contact form submissions will appear here.
                </p>
              </Card.Content>
            </Card>
          ) : (
            messagesArray.map((message) => (
              <Card
                key={message.id}
                className={`cursor-pointer transition-colors ${
                  !message.isRead ? "bg-blue-50 border-blue-200" : ""
                }`}
              >
                <Card.Content className="p-4 flex justify-between items-start">
                  <div
                    className="flex-1"
                    onClick={() => handleViewMessage(message)}
                  >
                    <div className="flex items-center space-x-3 mb-2">
                      <h4
                        className={`font-semibold ${
                          !message.isRead ? "text-blue-900" : "text-gray-900"
                        }`}
                      >
                        {message.name}
                      </h4>
                      {!message.isRead && (
                        <span className="bg-blue-500 text-white text-xs px-2 py-1 rounded">
                          New
                        </span>
                      )}
                    </div>
                    <p className="text-sm text-gray-600 mb-1">
                      <strong>Email:</strong> {message.email}
                    </p>
                    {message.organization && (
                      <p className="text-sm text-gray-600 mb-1">
                        <strong>Organization:</strong> {message.organization}
                      </p>
                    )}
                    <p className="text-sm text-gray-700 mb-2 line-clamp-2">
                      {message.message}
                    </p>
                    <p className="text-xs text-gray-500">
                      {formatDate(message.createdAt)}
                    </p>
                  </div>

                  <div className="flex space-x-2 ml-4">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleViewMessage(message)}
                    >
                      <Eye className="h-3 w-3" />
                    </Button>
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => handleDeleteMessage(message.id)}
                      className="text-red-600 hover:text-red-700"
                    >
                      <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                </Card.Content>
              </Card>
            ))
          )}
        </div>
      )}

      {/* Message Modal */}
      <Modal
        isOpen={isMessageModalOpen}
        onClose={() => {
          setIsMessageModalOpen(false);
          setSelectedMessage(null);
        }}
        title="Message Details"
        size="lg"
      >
        {selectedMessage && (
          <div className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Name
                </label>
                <p className="text-gray-900">{selectedMessage.name}</p>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email
                </label>
                <p className="text-gray-900">{selectedMessage.email}</p>
              </div>
            </div>

            {selectedMessage.organization && (
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Organization
                </label>
                <p className="text-gray-900">{selectedMessage.organization}</p>
              </div>
            )}

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Message
              </label>
              <div className="bg-gray-50 p-4 rounded-lg">
                <p className="text-gray-900 whitespace-pre-wrap">
                  {selectedMessage.message}
                </p>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">
                Received
              </label>
              <p className="text-gray-600">
                {formatDate(selectedMessage.createdAt)}
              </p>
            </div>

            <div className="flex justify-between items-center pt-4 border-t">
              <a
                href={`mailto:${selectedMessage.email}?subject=Re: Your message to Ethiopian EBIMS Society`}
                className="inline-flex items-center px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition-colors"
              >
                <Reply className="h-4 w-4 mr-2" /> Reply via Email
              </a>
              <Button
                variant="outline"
                onClick={() => handleDeleteMessage(selectedMessage.id)}
                className="text-red-600 hover:text-red-700"
              >
                <Trash2 className="h-4 w-4 mr-2" /> Delete Message
              </Button>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
