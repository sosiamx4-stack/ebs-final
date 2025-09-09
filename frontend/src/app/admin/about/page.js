"use client";

import React, { useState, useEffect } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { aboutAPI } from "@/lib/api";
import { Plus, Edit, Trash2, Save, Upload, Move, User } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Textarea from "@/components/ui/Textarea";
import Card from "@/components/ui/Card";
import Modal from "@/components/ui/Modal";
import FileUpload from "@/components/ui/FileUpload";
import toast from "react-hot-toast";
import { getImageUrl } from "@/lib/imageUtils";

const aboutContentSchema = z.object({
  storyHeadline: z.string().min(1, "Story headline is required"),
  storyContent: z.string().min(1, "Story content is required"),
  visionContent: z.string().min(1, "Vision content is required"),
  missionContent: z.string().min(1, "Mission content is required"),
  EBIMSDescription: z.string().min(1, "EBIMS description is required"),
  EBIMSLearnMoreUrl: z
    .string()
    .url("Please enter a valid URL")
    .optional()
    .or(z.literal("")),
});

const teamMemberSchema = z.object({
  name: z.string().min(1, "Name is required"),
  role: z.string().min(1, "Role is required"),
  bio: z.string().min(1, "Bio is required"),
  photoUrl: z.string().optional(),
});

// Component to handle member photo display with proper error handling
const MemberPhotoDisplay = ({ photoUrl, name, getImageUrl }) => {
  const [imageError, setImageError] = useState(false);
  const [isLoading, setIsLoading] = useState(true);

  // Reset error state when photoUrl changes
  useEffect(() => {
    setImageError(false);
    setIsLoading(true);
  }, [photoUrl]);

  const handleImageError = (e) => {
    setImageError(true);
    setIsLoading(false);
    console.error("Failed to load member photo:", {
      photoUrl,
      src: e.target.src,
      error: e,
    });
  };

  const handleImageLoad = (e) => {
    setIsLoading(false);
    console.log("Successfully loaded member photo:", {
      photoUrl,
      src: e.target.src,
    });
  };

  // Don't try to load placeholder/example URLs

  if (!photoUrl || photoUrl.includes("example.com") || imageError) {
    console.log("Showing placeholder for:", { photoUrl, imageError });
    return (
      <div className="w-full h-full bg-gray-200 flex items-center justify-center">
        <User className="h-8 w-8 text-gray-400" />
      </div>
    );
  }

  const imageUrl = getImageUrl(photoUrl);
  console.log("Rendering image with URL:", imageUrl);

  return (
    <>
      {isLoading && (
        <div className="w-full h-full bg-gray-100 flex items-center justify-center">
          <div className="animate-pulse bg-gray-300 w-full h-full"></div>
        </div>
      )}
      <img
        src={imageUrl}
        alt={name}
        className={`w-full h-full object-cover ${isLoading ? "hidden" : ""}`}
        onError={handleImageError}
        onLoad={handleImageLoad}
      />
    </>
  );
};

export default function AboutAdminPage() {
  const [activeTab, setActiveTab] = useState("content");
  const [isMemberModalOpen, setIsMemberModalOpen] = useState(false);
  const [editingMember, setEditingMember] = useState(null);
  const queryClient = useQueryClient();

  // Using centralized image URL utility

  const tabs = [
    { id: "content", name: "Page Content" },
    { id: "team", name: "Governing Body" },
  ];

  // Fetch about content
  const { data: aboutContent, isLoading: contentLoading } = useQuery({
    queryKey: ["about-content"],
    queryFn: () => aboutAPI.getContent(),
  });

  // Fetch team members
  const { data: teamMembers, isLoading: teamLoading } = useQuery({
    queryKey: ["governing-body"],
    queryFn: () => aboutAPI.getGoverningBody(),
  });

  // Content form
  const contentForm = useForm({
    resolver: zodResolver(aboutContentSchema),
    defaultValues: {
      storyHeadline: "",
      storyContent: "",
      visionContent: "",
      missionContent: "",
      EBIMSDescription: "",
      EBIMSLearnMoreUrl: "",
    },
  });

  // Team member form
  const memberForm = useForm({
    resolver: zodResolver(teamMemberSchema),
    defaultValues: {
      name: "",
      role: "",
      bio: "",

      photoUrl: "",
    },
  });

  // Mutations
  const updateContentMutation = useMutation({
    mutationFn: (data) => aboutAPI.updateContent(data),
    onSuccess: () => {
      toast.success("Content updated successfully!");
      queryClient.invalidateQueries(["about-content"]);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to update content");
    },
  });

  const createMemberMutation = useMutation({
    mutationFn: (data) => aboutAPI.createGoverningBodyMember(data),
    onSuccess: () => {
      toast.success("Team member added successfully!");
      queryClient.invalidateQueries(["governing-body"]);
      setIsMemberModalOpen(false);
      memberForm.reset();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || "Failed to add team member");
    },
  });

  const updateMemberMutation = useMutation({
    mutationFn: ({ id, data }) => aboutAPI.updateGoverningBodyMember(id, data),
    onSuccess: () => {
      toast.success("Team member updated successfully!");
      queryClient.invalidateQueries(["governing-body"]);
      setIsMemberModalOpen(false);
      setEditingMember(null);
      memberForm.reset();
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.message || "Failed to update team member"
      );
    },
  });

  const deleteMemberMutation = useMutation({
    mutationFn: (id) => aboutAPI.deleteGoverningBodyMember(id),
    onSuccess: () => {
      toast.success("Team member deleted successfully!");
      queryClient.invalidateQueries(["governing-body"]);
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.message || "Failed to delete team member"
      );
    },
  });

  // Set form values when content loads
  React.useEffect(() => {
    if (aboutContent?.data?.data) {
      const backendData = aboutContent.data.data;
      const content = backendData.content || backendData; // Handle both structures
      contentForm.reset({
        storyHeadline: content.storyHeadline || "",
        storyContent: content.storyContent || content.story || "",
        visionContent: content.visionContent || content.vision || "",
        missionContent: content.missionContent || content.mission || "",
        EBIMSDescription: content.EBIMSDescription || "",
        EBIMSLearnMoreUrl: content.EBIMSLearnMoreUrl || "",
      });
    }
  }, [aboutContent, contentForm]);

  // Set member form values when editing
  React.useEffect(() => {
    if (editingMember) {
      memberForm.reset({
        name: editingMember.name || "",
        role: editingMember.role || "",
        bio: editingMember.bio || "",

        photoUrl: editingMember.photoUrl || "",
      });
    }
  }, [editingMember, memberForm]);

  const onContentSubmit = (data) => {
    updateContentMutation.mutate(data);
  };

  const onMemberSubmit = (data) => {
    console.log("Form submission data:", data);
    // Clean up the data - remove empty photoUrl
    const cleanData = {
      ...data,
      photoUrl: data.photoUrl || null,
    };
    console.log("Cleaned data for submission:", cleanData);

    if (editingMember) {
      updateMemberMutation.mutate({ id: editingMember.id, data: cleanData });
    } else {
      createMemberMutation.mutate(cleanData);
    }
  };

  const handleEditMember = (member) => {
    setEditingMember(member);
    setIsMemberModalOpen(true);
  };

  const handleDeleteMember = (id) => {
    if (confirm("Are you sure you want to delete this team member?")) {
      deleteMemberMutation.mutate(id);
    }
  };

  const handlePhotoUpload = (uploadedFile) => {
    console.log("Upload result:", uploadedFile);
    if (uploadedFile && uploadedFile.url) {
      console.log("Setting photoUrl to:", uploadedFile.url);
      memberForm.setValue("photoUrl", uploadedFile.url);
      toast.success("Photo uploaded successfully!");
    } else {
      console.error("Upload failed:", uploadedFile);
      toast.error("Failed to upload photo. Please try again.");
    }
  };

  const handleAddMember = () => {
    setEditingMember(null);
    memberForm.reset();
    setIsMemberModalOpen(true);
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">
          About Us Management
        </h1>
        <p className="text-gray-600">
          Manage your about page content and team members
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
            <h3 className="text-lg font-semibold">About Us Content</h3>
          </Card.Header>
          <Card.Content>
            {contentLoading ? (
              <div className="animate-pulse space-y-4">
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-32 bg-gray-200 rounded"></div>
                <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                <div className="h-32 bg-gray-200 rounded"></div>
              </div>
            ) : (
              <form
                onSubmit={contentForm.handleSubmit(onContentSubmit)}
                className="space-y-6"
              >
                <Input
                  label="Story Headline"
                  placeholder="Transforming Ethiopia's Construction Industry"
                  {...contentForm.register("storyHeadline")}
                  error={contentForm.formState.errors.storyHeadline?.message}
                />

                <Textarea
                  label="Our Story Content"
                  placeholder="Tell the story of your organization..."
                  rows={4}
                  {...contentForm.register("storyContent")}
                  error={contentForm.formState.errors.storyContent?.message}
                />

                <Textarea
                  label="Our Vision"
                  placeholder="Describe your vision for the future..."
                  rows={3}
                  {...contentForm.register("visionContent")}
                  error={contentForm.formState.errors.visionContent?.message}
                />

                <Textarea
                  label="Our Mission"
                  placeholder="Explain your mission and goals..."
                  rows={3}
                  {...contentForm.register("missionContent")}
                  error={contentForm.formState.errors.missionContent?.message}
                />

                <Textarea
                  label="About EBIMS Description"
                  placeholder="Explain what EBIMS is and its importance..."
                  rows={4}
                  {...contentForm.register("EBIMSDescription")}
                  error={contentForm.formState.errors.EBIMSDescription?.message}
                />

                <Input
                  label="EBIMS Learn More URL"
                  placeholder="https://example.com/learn-more-about-EBIMS"
                  {...contentForm.register("EBIMSLearnMoreUrl")}
                  error={
                    contentForm.formState.errors.EBIMSLearnMoreUrl?.message
                  }
                />

                <Button
                  type="submit"
                  loading={updateContentMutation.isPending}
                  className="w-full"
                >
                  <Save className="h-4 w-4 mr-2" />
                  Save Content
                </Button>
              </form>
            )}
          </Card.Content>
        </Card>
      )}

      {/* Team Tab */}
      {activeTab === "team" && (
        <div className="space-y-6">
          <div className="flex justify-between items-center">
            <h3 className="text-lg font-semibold">Governing Body Members</h3>
            <Button onClick={handleAddMember}>
              <Plus className="h-4 w-4 mr-2" />
              Add Member
            </Button>
          </div>

          {teamLoading ? (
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
              {teamMembers?.data?.data?.map((member) => {
                console.log(
                  "Rendering member:",
                  member.name,
                  "photoUrl:",
                  member.photoUrl
                );
                return (
                  <Card key={member.id}>
                    <Card.Content className="p-4">
                      <div className="text-center">
                        <div className="w-24 h-24 mx-auto mb-4 bg-gray-200 rounded-full overflow-hidden">
                          <MemberPhotoDisplay
                            photoUrl={member.photoUrl}
                            name={member.name}
                            getImageUrl={getImageUrl}
                          />
                        </div>
                        <h4 className="font-semibold text-gray-900 mb-1">
                          {member.name}
                        </h4>
                        <p className="text-sm text-blue-600 mb-2">
                          {member.role}
                        </p>
                        <p className="text-xs text-gray-600 mb-4">
                          {member.bio}
                        </p>
                        <div className="flex justify-center space-x-2">
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleEditMember(member)}
                          >
                            <Edit className="h-3 w-3" />
                          </Button>
                          <Button
                            size="sm"
                            variant="outline"
                            onClick={() => handleDeleteMember(member.id)}
                            className="text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-3 w-3" />
                          </Button>
                        </div>
                      </div>
                    </Card.Content>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* Team Member Modal */}
      <Modal
        isOpen={isMemberModalOpen}
        onClose={() => {
          setIsMemberModalOpen(false);
          setEditingMember(null);
          memberForm.reset();
        }}
        title={editingMember ? "Edit Team Member" : "Add Team Member"}
      >
        <form
          onSubmit={memberForm.handleSubmit(onMemberSubmit)}
          className="space-y-4"
        >
          <Input
            label="Name"
            placeholder="Full name"
            {...memberForm.register("name")}
            error={memberForm.formState.errors.name?.message}
          />

          <Input
            label="Role"
            placeholder="Position or title"
            {...memberForm.register("role")}
            error={memberForm.formState.errors.role?.message}
          />

          <Textarea
            label="Bio"
            placeholder="Brief biography..."
            rows={3}
            {...memberForm.register("bio")}
            error={memberForm.formState.errors.bio?.message}
          />

          <div className="space-y-3">
            <FileUpload
              label="Member Photo (Optional)"
              accept="image/*"
              type="image"
              onUpload={handlePhotoUpload}
              description="Upload a professional photo of the member (JPG, PNG, or WebP)"
            />

            {/* Hidden input for photoUrl */}
            <input type="hidden" {...memberForm.register("photoUrl")} />

            {/* Photo preview - only show if photo was uploaded */}
            {memberForm.watch("photoUrl") && (
              <div className="mt-3">
                <label className="block text-sm font-medium text-gray-700 mb-2">
                  Uploaded Photo: {memberForm.watch("photoUrl")}
                </label>
                <div className="flex items-center space-x-3">
                  <img
                    src={getImageUrl(memberForm.watch("photoUrl"))}
                    alt="Member preview"
                    className="h-20 w-20 object-cover rounded-lg border border-gray-200"
                    onLoad={(e) => {
                      console.log("Image loaded successfully:", e.target.src);
                    }}
                    onError={(e) => {
                      console.error("Image failed to load:", e.target.src);
                      console.error("Error event:", e);
                      e.target.style.display = "none";
                    }}
                  />
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => memberForm.setValue("photoUrl", "")}
                    className="text-red-600 hover:text-red-700"
                  >
                    Remove Photo
                  </Button>
                </div>
              </div>
            )}
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsMemberModalOpen(false);
                setEditingMember(null);
                memberForm.reset();
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={
                createMemberMutation.isPending || updateMemberMutation.isPending
              }
            >
              {editingMember ? "Update" : "Add"} Member
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
