"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { mediaAPI } from "@/lib/api";
import {
  Plus,
  Edit,
  Trash2,
  Save,
  FileText,
  Calendar,
  Image,
  ExternalLink,
  Video,
} from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Card from "@/components/ui/Card";
import Modal from "@/components/ui/Modal";
import FileUpload from "@/components/ui/FileUpload";
import ImageUploadField from "@/components/ui/ImageUploadField";
import toast from "react-hot-toast";
import { getImageUrl } from '@/lib/imageUtils';
import { formatDate } from "@/lib/utils";

const newsSchema = z.object({
  title: z.string().min(1, "Title is required"),
  excerpt: z.string().min(1, "Excerpt is required"),
  content: z.string().min(1, "Content is required"),
  source: z.string().min(1, "Source is required"),
  citation: z.string().optional(),
  author: z.string().min(1, "Author is required"),
  imageUrl: z.string().optional(),
  isPublished: z.boolean().default(true),
});

const eventSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  date: z.string().min(1, "Date is required"),
  location: z.string().optional(),
  imageUrl: z.string().optional(),
});

const magazineSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().optional(),
  publishDate: z.string().min(1, "Publish date is required"),
  pdfUrl: z.string().min(1, "PDF URL is required"),
});

const researchSchema = z.object({
  title: z.string().min(1, "Title is required"),
  authors: z.string().min(1, "Authors are required"),
  abstract: z.string().min(1, "Abstract is required"),
  source: z.string().min(1, "Source is required"),
  citation: z.string().min(1, "Citation is required"),
  publishDate: z.string().min(1, "Publish date is required"),
  pdfUrl: z.string().optional(),
  linkUrl: z.string().optional(),
  keywords: z.string().optional(),
  doi: z.string().optional(),
});

const webinarSchema = z.object({
  title: z.string().min(1, "Title is required"),
  description: z.string().min(1, "Description is required"),
  date: z.string().min(1, "Date is required"),
  linkUrl: z
    .string()
    .url("Please enter a valid URL")
    .min(1, "Link URL is required"),
});

export default function MediaAdminPage() {
  const [activeTab, setActiveTab] = useState("news");
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState(null);
  const queryClient = useQueryClient();

  // Using centralized image URL utility

  // Image upload handlers
  const handleImageUpload = (imageUrl) => {
    form.setValue('imageUrl', imageUrl);
  };

  const handlePdfUpload = (pdfUrl) => {
    form.setValue('pdfUrl', pdfUrl);
  };

  const tabs = [
    { id: "news", name: "News", icon: FileText },
    { id: "events", name: "Events", icon: Calendar },
    { id: "magazines", name: "Magazines", icon: Image },
    { id: "research", name: "Research", icon: ExternalLink },
    { id: "webinars", name: "Webinars", icon: Video },
  ];

  // Fetch data based on active tab
  const { data: newsData, isLoading: newsLoading } = useQuery({
    queryKey: ["media-news"],
    queryFn: () => mediaAPI.getNews(),
    enabled: activeTab === "news",
  });

  const { data: eventsData, isLoading: eventsLoading } = useQuery({
    queryKey: ["media-events"],
    queryFn: () => mediaAPI.getEventArchives(),
    enabled: activeTab === "events",
  });

  const { data: magazinesData, isLoading: magazinesLoading } = useQuery({
    queryKey: ["media-magazines"],
    queryFn: () => mediaAPI.getMagazines(),
    enabled: activeTab === "magazines",
  });

  const { data: researchData, isLoading: researchLoading } = useQuery({
    queryKey: ["media-research"],
    queryFn: () => mediaAPI.getResearch(),
    enabled: activeTab === "research",
  });

  const { data: webinarsData, isLoading: webinarsLoading } = useQuery({
    queryKey: ["media-webinars"],
    queryFn: () => mediaAPI.getWebinars(),
    enabled: activeTab === "webinars",
  });

  // Get schema based on active tab
  const getSchema = () => {
    switch (activeTab) {
      case "news":
        return newsSchema;
      case "events":
        return eventSchema;
      case "magazines":
        return magazineSchema;
      case "research":
        return researchSchema;
      case "webinars":
        return webinarSchema;
      default:
        return newsSchema;
    }
  };

  // Get default values based on active tab
  const getDefaultValues = () => {
    switch (activeTab) {
      case "news":
        return {
          title: "",
          excerpt: "",
          content: "",
          source: "",
          citation: "",
          author: "",
          imageUrl: "",
          isPublished: true,
        };
      case "events":
        return {
          title: "",
          description: "",
          date: "",
          location: "",
          imageUrl: "",
        };
      case "magazines":
        return {
          title: "",
          description: "",
          publishDate: "",
          pdfUrl: "",
        };
      case "research":
        return {
          title: "",
          authors: "",
          abstract: "",
          source: "",
          citation: "",
          publishDate: "",
          pdfUrl: "",
          linkUrl: "",
          keywords: "",
          doi: "",
        };
      case "webinars":
        return {
          title: "",
          description: "",
          date: "",
          linkUrl: "",
        };
      default:
        return {};
    }
  };

  // Form
  const form = useForm({
    resolver: zodResolver(getSchema()),
    defaultValues: getDefaultValues(),
  });

  // Reset form when tab changes
  React.useEffect(() => {
    form.reset(getDefaultValues());
    setEditingItem(null);
  }, [activeTab]);

  // Set form values when editing
  React.useEffect(() => {
    if (editingItem) {
      form.reset(editingItem);
    }
  }, [editingItem, form]);

  // Mutations
  const createMutations = {
    news: useMutation({
      mutationFn: (data) => mediaAPI.createNews(data),
      onSuccess: () => {
        toast.success("News article created successfully!");
        queryClient.invalidateQueries(["media-news"]);
        handleCloseModal();
      },
    }),
    events: useMutation({
      mutationFn: (data) => mediaAPI.createEventArchive(data),
      onSuccess: () => {
        toast.success("Event created successfully!");
        queryClient.invalidateQueries(["media-events"]);
        handleCloseModal();
      },
    }),
    magazines: useMutation({
      mutationFn: (data) => mediaAPI.createMagazine(data),
      onSuccess: () => {
        toast.success("Magazine created successfully!");
        queryClient.invalidateQueries(["media-magazines"]);
        handleCloseModal();
      },
    }),
    research: useMutation({
      mutationFn: (data) => mediaAPI.createResearch(data),
      onSuccess: () => {
        toast.success("Research paper created successfully!");
        queryClient.invalidateQueries(["media-research"]);
        handleCloseModal();
      },
    }),
    webinars: useMutation({
      mutationFn: (data) => mediaAPI.createWebinar(data),
      onSuccess: () => {
        toast.success("Webinar created successfully!");
        queryClient.invalidateQueries(["media-webinars"]);
        handleCloseModal();
      },
    }),
  };

  const updateMutations = {
    news: useMutation({
      mutationFn: ({ id, data }) => mediaAPI.updateNews(id, data),
      onSuccess: () => {
        toast.success("News article updated successfully!");
        queryClient.invalidateQueries(["media-news"]);
        handleCloseModal();
      },
    }),
    events: useMutation({
      mutationFn: ({ id, data }) => mediaAPI.updateEventArchive(id, data),
      onSuccess: () => {
        toast.success("Event updated successfully!");
        queryClient.invalidateQueries(["media-events"]);
        handleCloseModal();
      },
    }),
    magazines: useMutation({
      mutationFn: ({ id, data }) => mediaAPI.updateMagazine(id, data),
      onSuccess: () => {
        toast.success("Magazine updated successfully!");
        queryClient.invalidateQueries(["media-magazines"]);
        handleCloseModal();
      },
    }),
    research: useMutation({
      mutationFn: ({ id, data }) => mediaAPI.updateResearch(id, data),
      onSuccess: () => {
        toast.success("Research paper updated successfully!");
        queryClient.invalidateQueries(["media-research"]);
        handleCloseModal();
      },
    }),
    webinars: useMutation({
      mutationFn: ({ id, data }) => mediaAPI.updateWebinar(id, data),
      onSuccess: () => {
        toast.success("Webinar updated successfully!");
        queryClient.invalidateQueries(["media-webinars"]);
        handleCloseModal();
      },
    }),
  };

  const deleteMutations = {
    news: useMutation({
      mutationFn: (id) => mediaAPI.deleteNews(id),
      onSuccess: () => {
        toast.success("News article deleted successfully!");
        queryClient.invalidateQueries(["media-news"]);
      },
    }),
    events: useMutation({
      mutationFn: (id) => mediaAPI.deleteEventArchive(id),
      onSuccess: () => {
        toast.success("Event deleted successfully!");
        queryClient.invalidateQueries(["media-events"]);
      },
    }),
    magazines: useMutation({
      mutationFn: (id) => mediaAPI.deleteMagazine(id),
      onSuccess: () => {
        toast.success("Magazine deleted successfully!");
        queryClient.invalidateQueries(["media-magazines"]);
      },
    }),
    research: useMutation({
      mutationFn: (id) => mediaAPI.deleteResearch(id),
      onSuccess: () => {
        toast.success("Research paper deleted successfully!");
        queryClient.invalidateQueries(["media-research"]);
      },
    }),
    webinars: useMutation({
      mutationFn: (id) => mediaAPI.deleteWebinar(id),
      onSuccess: () => {
        toast.success("Webinar deleted successfully!");
        queryClient.invalidateQueries(["media-webinars"]);
      },
    }),
  };

  const getCurrentData = () => {
    let data;
    switch (activeTab) {
      case "news":
        data = newsData?.data?.data?.articles || newsData?.data || [];
        break;
      case "events":
        data = eventsData?.data?.data?.events || eventsData?.data || [];
        break;
      case "magazines":
        data =
          magazinesData?.data?.data?.magazines || magazinesData?.data || [];
        break;
      case "research":
        data = researchData?.data?.data?.papers || researchData?.data || [];
        break;
      case "webinars":
        data = webinarsData?.data?.data?.webinars || webinarsData?.data || [];
        break;
      default:
        data = [];
    }

    // Ensure we always return an array
    return Array.isArray(data) ? data : [];
  };

  const getCurrentLoading = () => {
    switch (activeTab) {
      case "news":
        return newsLoading;
      case "events":
        return eventsLoading;
      case "magazines":
        return magazinesLoading;
      case "research":
        return researchLoading;
      case "webinars":
        return webinarsLoading;
      default:
        return false;
    }
  };

  const onSubmit = (data) => {
    // Format dates to ISO8601 format
    const formattedData = { ...data };

    if (data.date) {
      formattedData.date = new Date(data.date).toISOString();
    }

    if (data.publishDate) {
      formattedData.publishDate = new Date(data.publishDate).toISOString();
    }

    if (editingItem) {
      updateMutations[activeTab].mutate({ id: editingItem.id, data: formattedData });
    } else {
      createMutations[activeTab].mutate(formattedData);
    }
  };

  const handleEdit = (item) => {
    setEditingItem(item);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (
      confirm(`Are you sure you want to delete this ${activeTab.slice(0, -1)}?`)
    ) {
      deleteMutations[activeTab].mutate(id);
    }
  };

  const handleAdd = () => {
    setEditingItem(null);
    form.reset(getDefaultValues());
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingItem(null);
    form.reset(getDefaultValues());
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Media Management</h1>
        <p className="text-gray-600">
          Manage news, events, magazines, research, and webinars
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
              <tab.icon className="h-4 w-4" />
              <span>{tab.name}</span>
            </button>
          ))}
        </nav>
      </div>

      {/* Content */}
      <div className="space-y-6">
        <div className="flex justify-between items-center">
          <h3 className="text-lg font-semibold capitalize">{activeTab}</h3>
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4 mr-2" />
            Add {activeTab.slice(0, -1)}
          </Button>
        </div>

        {getCurrentLoading() ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(6)].map((_, i) => (
              <div key={i} className="animate-pulse">
                <div className="bg-gray-200 h-48 rounded-lg mb-4"></div>
                <div className="h-4 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded mb-2"></div>
                <div className="h-3 bg-gray-200 rounded w-3/4"></div>
              </div>
            ))}
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {getCurrentData().map((item) => (
              <Card key={item.id}>
                <Card.Content className="p-4">
                  <div className="space-y-3">
                    {/* Display images for news and events */}
                    {(activeTab === 'news' || activeTab === 'events') && item.imageUrl && (
                      <div className="w-full h-32 bg-gray-200 rounded overflow-hidden">
                        <img
                          src={getImageUrl(item.imageUrl)}
                          alt={item.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            e.target.style.display = 'none';
                          }}
                        />
                      </div>
                    )}

                    {/* Display PDF preview for magazines and research */}
                    {(activeTab === 'magazines' || activeTab === 'research') && item.pdfUrl && (
                      <div className="w-full h-32 bg-gray-100 rounded overflow-hidden border-2 border-dashed border-gray-300 flex items-center justify-center">
                        <div className="text-center">
                          <FileText className="h-8 w-8 text-gray-400 mx-auto mb-2" />
                          <p className="text-xs text-gray-500">PDF Document</p>
                          <a
                            href={getImageUrl(item.pdfUrl)}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-700 text-xs underline"
                          >
                            View PDF
                          </a>
                        </div>
                      </div>
                    )}

                    {/* Display link for webinars */}
                    {activeTab === 'webinars' && item.linkUrl && (
                      <div className="w-full p-3 bg-blue-50 rounded border border-blue-200">
                        <div className="flex items-center space-x-2">
                          <ExternalLink className="h-4 w-4 text-blue-600" />
                          <a
                            href={item.linkUrl}
                            target="_blank"
                            rel="noopener noreferrer"
                            className="text-blue-600 hover:text-blue-700 text-sm underline truncate"
                          >
                            {item.linkUrl}
                          </a>
                        </div>
                      </div>
                    )}

                    <h4 className="font-semibold text-gray-900 line-clamp-2">
                      {item.title}
                    </h4>
                    {item.excerpt && (
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {item.excerpt}
                      </p>
                    )}
                    {item.description && (
                      <p className="text-sm text-gray-600 line-clamp-2">
                        {item.description}
                      </p>
                    )}
                    {item.authors && (
                      <p className="text-sm text-gray-600">
                        <strong>Authors:</strong> {item.authors}
                      </p>
                    )}
                    {(item.date || item.publishDate) && (
                      <p className="text-xs text-gray-500">
                        {formatDate(item.date || item.publishDate)}
                      </p>
                    )}
                    <div className="flex justify-between items-center pt-2">
                      <div className="flex space-x-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleEdit(item)}
                        >
                          <Edit className="h-3 w-3" />
                        </Button>
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => handleDelete(item.id)}
                          className="text-red-600 hover:text-red-700"
                        >
                          <Trash2 className="h-3 w-3" />
                        </Button>
                      </div>
                      {item.isPublished !== undefined && (
                        <span
                          className={`text-xs px-2 py-1 rounded ${
                            item.isPublished
                              ? "bg-green-100 text-green-800"
                              : "bg-gray-100 text-gray-800"
                          }`}
                        >
                          {item.isPublished ? "Published" : "Draft"}
                        </span>
                      )}
                    </div>
                  </div>
                </Card.Content>
              </Card>
            ))}
          </div>
        )}
      </div>

      {/* Modal for Add/Edit */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={`${editingItem ? "Edit" : "Add"} ${activeTab.slice(0, -1)}`}
        size="lg"
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          {/* Common fields */}
          <Input
            label="Title"
            placeholder="Enter title..."
            {...form.register("title")}
            error={form.formState.errors.title?.message}
          />

          {/* Tab-specific fields */}
          {activeTab === "news" && (
            <>
              <Textarea
                label="Excerpt"
                placeholder="Brief summary..."
                rows={2}
                {...form.register("excerpt")}
                error={form.formState.errors.excerpt?.message}
              />
              <Textarea
                label="Content"
                placeholder="Full article content..."
                rows={6}
                {...form.register("content")}
                error={form.formState.errors.content?.message}
              />
              <Input
                label="Source"
                placeholder="Source publication or organization..."
                {...form.register("source")}
                error={form.formState.errors.source?.message}
              />
              <Input
                label="Citation (Optional)"
                placeholder="Proper citation format..."
                {...form.register("citation")}
                error={form.formState.errors.citation?.message}
              />
              <Input
                label="Author"
                placeholder="Author name..."
                {...form.register("author")}
                error={form.formState.errors.author?.message}
              />
              <ImageUploadField
                label="Article Image (Optional)"
                description="Upload an image for the news article (JPG, PNG, or WebP)"
                value={form.watch('imageUrl')}
                onChange={handleImageUpload}
              />

              {/* Hidden input for imageUrl */}
              <input type="hidden" {...form.register("imageUrl")} />
              <div className="flex items-center space-x-2">
                <input
                  type="checkbox"
                  id="isPublished"
                  {...form.register("isPublished")}
                  className="rounded border-gray-300"
                />
                <label
                  htmlFor="isPublished"
                  className="text-sm font-medium text-gray-700"
                >
                  Published
                </label>
              </div>
            </>
          )}

          {activeTab === "events" && (
            <>
              <Textarea
                label="Description"
                placeholder="Event description..."
                rows={3}
                {...form.register("description")}
                error={form.formState.errors.description?.message}
              />
              <Input
                label="Date"
                type="datetime-local"
                {...form.register("date")}
                error={form.formState.errors.date?.message}
              />
              {activeTab === "events" && (
                <Input
                  label="Location (Optional)"
                  placeholder="Event location..."
                  {...form.register("location")}
                  error={form.formState.errors.location?.message}
                />
              )}
              <ImageUploadField
                label="Event Image (Optional)"
                description="Upload an image for the event (JPG, PNG, or WebP)"
                value={form.watch('imageUrl')}
                onChange={handleImageUpload}
              />

              {/* Hidden input for imageUrl */}
              <input type="hidden" {...form.register("imageUrl")} />
            </>
          )}

          {activeTab === "magazines" && (
            <>
              <Textarea
                label="Description (Optional)"
                placeholder="Magazine description..."
                rows={2}
                {...form.register("description")}
                error={form.formState.errors.description?.message}
              />
              <Input
                label="Publish Date"
                type="date"
                {...form.register("publishDate")}
                error={form.formState.errors.publishDate?.message}
              />
              <FileUpload
                label="Magazine PDF"
                accept="application/pdf"
                type="document"
                onUpload={(uploadedFile) => {
                  if (uploadedFile && uploadedFile.url) {
                    form.setValue('pdfUrl', uploadedFile.url);
                  }
                }}
                description="Upload the magazine PDF file"
              />

              {/* Hidden input for pdfUrl */}
              <input type="hidden" {...form.register("pdfUrl")} />
            </>
          )}

          {activeTab === "research" && (
            <>
              <Input
                label="Authors"
                placeholder="Author names..."
                {...form.register("authors")}
                error={form.formState.errors.authors?.message}
              />
              <Textarea
                label="Abstract"
                placeholder="Research abstract..."
                rows={4}
                {...form.register("abstract")}
                error={form.formState.errors.abstract?.message}
              />
              <Input
                label="Source"
                placeholder="Journal or publication..."
                {...form.register("source")}
                error={form.formState.errors.source?.message}
              />
              <Textarea
                label="Citation"
                placeholder="Proper academic citation..."
                rows={2}
                {...form.register("citation")}
                error={form.formState.errors.citation?.message}
              />
              <Input
                label="Publish Date"
                type="date"
                {...form.register("publishDate")}
                error={form.formState.errors.publishDate?.message}
              />
              <FileUpload
                label="Research PDF (Optional)"
                accept="application/pdf"
                type="document"
                onUpload={(uploadedFile) => {
                  if (uploadedFile && uploadedFile.url) {
                    form.setValue('pdfUrl', uploadedFile.url);
                  }
                }}
                description="Upload the research paper PDF file"
              />

              {/* Hidden input for pdfUrl */}
              <input type="hidden" {...form.register("pdfUrl")} />
              <Input
                label="Link URL (Optional)"
                placeholder="https://journal.com/article"
                {...form.register("linkUrl")}
                error={form.formState.errors.linkUrl?.message}
              />
              <Input
                label="Keywords (Optional)"
                placeholder="keyword1, keyword2, keyword3"
                {...form.register("keywords")}
                error={form.formState.errors.keywords?.message}
              />
              <Input
                label="DOI (Optional)"
                placeholder="10.1234/example.doi"
                {...form.register("doi")}
                error={form.formState.errors.doi?.message}
              />
            </>
          )}

          {activeTab === "webinars" && (
            <>
              <Textarea
                label="Description"
                placeholder="Webinar description..."
                rows={3}
                {...form.register("description")}
                error={form.formState.errors.description?.message}
              />
              <Input
                label="Date"
                type="datetime-local"
                {...form.register("date")}
                error={form.formState.errors.date?.message}
              />
              <Input
                label="Link URL"
                placeholder="https://zoom.us/webinar/..."
                {...form.register("linkUrl")}
                error={form.formState.errors.linkUrl?.message}
              />
            </>
          )}

          <div className="flex justify-end space-x-3 pt-4">
            <Button type="button" variant="outline" onClick={handleCloseModal}>
              Cancel
            </Button>
            <Button
              type="submit"
              loading={
                createMutations[activeTab]?.isPending ||
                updateMutations[activeTab]?.isPending
              }
            >
              {editingItem ? "Update" : "Create"}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
