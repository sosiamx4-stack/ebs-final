"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { homeAPI } from "@/lib/api";
import { Plus, Edit, Trash2, Save } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Card from "@/components/ui/Card";
import Modal from "@/components/ui/Modal";
import ImageUploadField from "@/components/ui/ImageUploadField";
import toast from "react-hot-toast";
import { formatDate } from "@/lib/utils";

const homeContentSchema = z.object({
  bannerHeadline: z.string().min(1, "Banner headline is required"),
  bannerIntro: z.string().min(1, "Banner intro is required"),
  introVideoUrl: z
    .string()
    .url("Please enter a valid YouTube URL")
    .optional()
    .or(z.literal("")),
  introVideoCaption: z.string().optional(),
  EBIMSVideoUrl: z
    .string()
    .url("Please enter a valid YouTube URL")
    .optional()
    .or(z.literal("")),
  EBIMSVideoCaption: z.string().optional(),
});

const eventSchema = z.object({
  title: z.string().min(1, "Event title is required"),
  description: z.string().min(1, "Event description is required"),
  date: z.string().min(1, "Event date is required"),
  imageUrl: z.string().optional(),
});

export default function HomeAdminPage() {
  const [activeTab, setActiveTab] = useState("content");
  const [isEventModalOpen, setIsEventModalOpen] = useState(false);
  const [editingEvent, setEditingEvent] = useState(null);
  const queryClient = useQueryClient();

  // Fetch home content
  const { data: homeContent, isLoading: contentLoading } = useQuery({
    queryKey: ["home-content"],
    queryFn: () => homeAPI.getContent(),
  });

  // Fetch events
  const { data: events, isLoading: eventsLoading } = useQuery({
    queryKey: ["home-events"],
    queryFn: () => homeAPI.getEvents(),
  });

  // Content form
  const contentForm = useForm({
    resolver: zodResolver(homeContentSchema),
    defaultValues: {
      bannerHeadline: "",
      bannerIntro: "",
      introVideoUrl: "",
      introVideoCaption: "",
      EBIMSVideoUrl: "",
      EBIMSVideoCaption: "",
    },
  });

  // Event form
  const eventForm = useForm({
    resolver: zodResolver(eventSchema),
    defaultValues: {
      title: "",
      description: "",
      date: "",
      imageUrl: "",
    },
  });

  // Update content mutation
  const updateContentMutation = useMutation({
    mutationFn: (data) => homeAPI.updateContent(data),
    onSuccess: () => {
      toast.success("Home content updated successfully");
      queryClient.invalidateQueries(["home-content"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update content");
    },
  });

  // Create event mutation
  const createEventMutation = useMutation({
    mutationFn: (data) => homeAPI.createEvent(data),
    onSuccess: () => {
      toast.success("Event created successfully");
      queryClient.invalidateQueries(["home-events"]);
      setIsEventModalOpen(false);
      eventForm.reset();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to create event");
    },
  });

  // Update event mutation
  const updateEventMutation = useMutation({
    mutationFn: ({ id, data }) => homeAPI.updateEvent(id, data),
    onSuccess: () => {
      toast.success("Event updated successfully");
      queryClient.invalidateQueries(["home-events"]);
      setIsEventModalOpen(false);
      setEditingEvent(null);
      eventForm.reset();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update event");
    },
  });

  // Delete event mutation
  const deleteEventMutation = useMutation({
    mutationFn: (id) => homeAPI.deleteEvent(id),
    onSuccess: () => {
      toast.success("Event deleted successfully");
      queryClient.invalidateQueries(["home-events"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to delete event");
    },
  });

  // Set form values when content loads
  React.useEffect(() => {
    if (homeContent?.data?.data) {
      const backendData = homeContent.data.data;
      const content = backendData.content || backendData; // Handle both structures
      contentForm.reset({
        bannerHeadline: content.bannerHeadline || "",
        bannerIntro: content.bannerIntro || content.bannerSubtitle || "",
        introVideoUrl: content.introVideoUrl || "",
        introVideoCaption: content.introVideoCaption || "",
        EBIMSVideoUrl: content.EBIMSVideoUrl || "",
        EBIMSVideoCaption: content.EBIMSVideoCaption || "",
      });
    }
  }, [homeContent, contentForm]);

  const onContentSubmit = (data) => {
    updateContentMutation.mutate(data);
  };

  const onEventSubmit = (data) => {
    // Format the date to ISO8601 format if it's provided
    const formattedData = {
      ...data,
      date: data.date ? new Date(data.date).toISOString() : undefined,
    };

    if (editingEvent) {
      updateEventMutation.mutate({ id: editingEvent.id, data: formattedData });
    } else {
      createEventMutation.mutate(formattedData);
    }
  };

  const handleEditEvent = (event) => {
    setEditingEvent(event);
    eventForm.reset({
      title: event.title,
      description: event.description,
      date: new Date(event.date).toISOString().split("T")[0],
      imageUrl: event.imageUrl || "",
    });
    setIsEventModalOpen(true);
  };

  const handleDeleteEvent = (id) => {
    if (confirm("Are you sure you want to delete this event?")) {
      deleteEventMutation.mutate(id);
    }
  };

  const handleImageUpload = (imageUrl) => {
    eventForm.setValue("imageUrl", imageUrl);
  };

  const tabs = [
    { id: "content", name: "Page Content" },
    { id: "events", name: "Events" },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          Home Page Management
        </h1>
        <p className="text-gray-600">
          Manage your home page content and events
        </p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`py-2 px-1 border-b-2 font-medium text-sm ${
                activeTab === tab.id
                  ? "border-blue-500 text-blue-600"
                  : "border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300"
              }`}
            >
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

      {/* Content Tab */}
      {activeTab === "content" && (
        <Card>
          <Card.Header>
            <h3 className="text-lg font-semibold text-gray-700">
              Home Page Content
            </h3>
          </Card.Header>
          <Card.Content>
            {contentLoading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-10 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-10 bg-gray-200 rounded"></div>
              </div>
            ) : (
              <form
                onSubmit={contentForm.handleSubmit(onContentSubmit)}
                className="space-y-6"
              >
                <Input
                  className="text-gray-500 placeholder-gray-200"
                  label="Banner Headline"
                  placeholder="Welcome to Ethiopian EBIMS Society"
                  {...contentForm.register("bannerHeadline")}
                  error={contentForm.formState.errors.bannerHeadline?.message}
                />

                <Textarea
                  className="text-gray-500 placeholder-gray-200"
                  label="Banner Intro"
                  placeholder="We bring building information modeling to Ethiopia..."
                  rows={3}
                  {...contentForm.register("bannerIntro")}
                  error={contentForm.formState.errors.bannerIntro?.message}
                />

                <Input
                  className="text-gray-500 placeholder-gray-200"
                  label="Introductory Video URL (YouTube)"
                  placeholder="https://youtube.com/watch?v=..."
                  {...contentForm.register("introVideoUrl")}
                  error={contentForm.formState.errors.introVideoUrl?.message}
                />

                <Textarea
                  className="text-gray-500 placeholder-gray-200"
                  label="Introductory Video Caption"
                  placeholder="Discover how Ethiopian EBIMS Society is transforming construction..."
                  rows={2}
                  {...contentForm.register("introVideoCaption")}
                  error={
                    contentForm.formState.errors.introVideoCaption?.message
                  }
                />

                <Input
                  className="text-gray-500 placeholder-gray-200"
                  label="What is EBIMS? Video URL (YouTube)"
                  placeholder="https://youtube.com/watch?v=..."
                  {...contentForm.register("EBIMSVideoUrl")}
                  error={contentForm.formState.errors.EBIMSVideoUrl?.message}
                />

                <Textarea
                  className="text-gray-500 placeholder-gray-200"
                  label="EBIMS Video Caption"
                  placeholder="What is EBIMS? Understanding Building Information Modeling..."
                  rows={2}
                  {...contentForm.register("EBIMSVideoCaption")}
                  error={
                    contentForm.formState.errors.EBIMSVideoCaption?.message
                  }
                />

                <Button
                  type="submit"
                  loading={updateContentMutation.isPending}
                  className="flex items-center space-x-2"
                >
                  <Save className="h-4 w-4" />
                  <span>Save Changes</span>
                </Button>
              </form>
            )}
          </Card.Content>
        </Card>
      )}

      {/* Events Tab */}
      {activeTab === "events" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold text-gray-700">
              Upcoming Events
            </h3>
            <Button
              onClick={() => {
                setEditingEvent(null);
                eventForm.reset();
                setIsEventModalOpen(true);
              }}
              className="flex items-center space-x-2"
            >
              <Plus className="h-4 w-4" />
              <span>Add Event</span>
            </Button>
          </div>

          {eventsLoading ? (
            <div className="grid gap-4">
              {[...Array(3)].map((_, i) => (
                <Card key={i} className="animate-pulse">
                  <Card.Content>
                    <div className="h-20 bg-gray-200 rounded"></div>
                  </Card.Content>
                </Card>
              ))}
            </div>
          ) : (
            <div className="grid gap-4">
              {events?.data?.data?.map((event) => (
                <Card key={event.id}>
                  <Card.Content>
                    <div className="flex justify-between items-start">
                      <div className="flex-1">
                        <h4 className="font-semibold text-gray-900">
                          {event.title}
                        </h4>
                        <p className="text-gray-600 mt-1">
                          {event.description}
                        </p>
                        <p className="text-sm text-gray-500 mt-2">
                          {formatDate(event.date)}
                        </p>
                      </div>
                      <div className="flex space-x-2 ml-4">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditEvent(event)}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleDeleteEvent(event.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </Card.Content>
                </Card>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Event Modal */}
      <Modal
        isOpen={isEventModalOpen}
        onClose={() => {
          setIsEventModalOpen(false);
          setEditingEvent(null);
          eventForm.reset();
        }}
        title={editingEvent ? "Edit Event" : "Add New Event"}
        size="lg"
      >
        <form
          onSubmit={eventForm.handleSubmit(onEventSubmit)}
          className="space-y-6"
        >
          <Input
            className="text-gray-500 placeholder-gray-200"
            label="Event Title"
            placeholder="EBIMS Workshop 2024"
            {...eventForm.register("title")}
            error={eventForm.formState.errors.title?.message}
          />

          <Textarea
            className="text-gray-500 placeholder-gray-200"
            label="Event Description"
            placeholder="Join us for an intensive EBIMS workshop..."
            rows={4}
            {...eventForm.register("description")}
            error={eventForm.formState.errors.description?.message}
          />

          <Input
            className="text-gray-500 placeholder-gray-200"
            label="Event Date"
            type="date"
            {...eventForm.register("date")}
            error={eventForm.formState.errors.date?.message}
          />

          <ImageUploadField
            label="Event Image (Optional)"
            description="Upload an image for the event (JPG, PNG, or WebP)"
            value={eventForm.watch("imageUrl")}
            onChange={handleImageUpload}
          />

          {/* Hidden input for imageUrl */}
          <input type="hidden" {...eventForm.register("imageUrl")} />

          <div className="flex justify-end space-x-3">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsEventModalOpen(false);
                setEditingEvent(null);
                eventForm.reset();
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={
                createEventMutation.isPending || updateEventMutation.isPending
              }
            >
              {editingEvent ? "Update Event" : "Create Event"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
