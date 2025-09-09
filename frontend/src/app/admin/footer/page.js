"use client";

import React, { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { useForm, useFieldArray } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { footerAPI } from "@/lib/api";
import { Save, Plus, Trash2, ExternalLink, Globe } from "lucide-react";
import Button from "@/components/ui/Button";
import Input from "@/components/ui/Input";
import Card from "@/components/ui/Card";
import toast from "react-hot-toast";

// Validation schema
const footerSchema = z.object({
  companyName: z
    .string()
    .min(1, "Company name is required")
    .max(200, "Company name too long"),
  companyDescription: z
    .string()
    .min(1, "Description is required")
    .max(1000, "Description too long"),
  quickLinks: z.array(
    z.object({
      name: z.string().min(1, "Link name is required"),
      href: z.string().min(1, "Link URL is required"),
    })
  ),
  socialLinks: z.array(
    z.object({
      platform: z.string().min(1, "Platform name is required"),
      url: z.string().min(1, "URL is required"),
    })
  ),
  copyrightText: z
    .string()
    .min(1, "Copyright text is required")
    .max(200, "Copyright text too long"),
  privacyPolicyUrl: z.string().min(1, "Privacy policy URL is required"),
  termsOfServiceUrl: z.string().min(1, "Terms of service URL is required"),
});

export default function FooterManagementPage() {
  const [loading, setLoading] = useState(false);
  const queryClient = useQueryClient();

  // Fetch current footer content
  const { data: footerData, isLoading } = useQuery({
    queryKey: ["footer-content"],
    queryFn: () => footerAPI.getContent(),
  });

  const footerContent = footerData?.data?.data || {};

  // Form setup
  const form = useForm({
    resolver: zodResolver(footerSchema),
    defaultValues: {
      companyName: "",
      companyDescription: "",
      quickLinks: [{ name: "", href: "" }],
      socialLinks: [{ platform: "", url: "" }],
      copyrightText: "",
      privacyPolicyUrl: "",
      termsOfServiceUrl: "",
    },
  });

  const {
    fields: quickLinkFields,
    append: appendQuickLink,
    remove: removeQuickLink,
  } = useFieldArray({
    control: form.control,
    name: "quickLinks",
  });

  const {
    fields: socialLinkFields,
    append: appendSocialLink,
    remove: removeSocialLink,
  } = useFieldArray({
    control: form.control,
    name: "socialLinks",
  });

  // Update form when data loads
  React.useEffect(() => {
    if (footerContent && Object.keys(footerContent).length > 0) {
      form.reset({
        companyName: footerContent.companyName || "",
        companyDescription: footerContent.companyDescription || "",
        quickLinks: footerContent.quickLinks || [{ name: "", href: "" }],
        socialLinks: Array.isArray(footerContent.socialLinks)
          ? footerContent.socialLinks
          : footerContent.socialLinks &&
            typeof footerContent.socialLinks === "object"
          ? Object.entries(footerContent.socialLinks).map(
              ([platform, url]) => ({ platform, url })
            )
          : [{ platform: "", url: "" }],
        copyrightText: footerContent.copyrightText || "",
        privacyPolicyUrl: footerContent.privacyPolicyUrl || "",
        termsOfServiceUrl: footerContent.termsOfServiceUrl || "",
      });
    }
  }, [footerContent, form]);

  // Update mutation
  const updateMutation = useMutation({
    mutationFn: (data) => footerAPI.updateContent(data),
    onSuccess: () => {
      toast.success("Footer content updated successfully!");
      queryClient.invalidateQueries(["footer-content"]);
      setLoading(false);
    },
    onError: (error) => {
      toast.error(
        error.response?.data?.error || "Failed to update footer content"
      );
      setLoading(false);
    },
  });

  const onSubmit = (data) => {
    setLoading(true);
    updateMutation.mutate(data);
  };

  const addQuickLink = () => {
    appendQuickLink({ name: "", href: "" });
  };

  const handleRemoveQuickLink = (index) => {
    if (quickLinkFields.length > 1) {
      removeQuickLink(index);
    }
  };

  const addSocialLink = () => {
    appendSocialLink({ platform: "", url: "" });
  };

  const handleRemoveSocialLink = (index) => {
    if (socialLinkFields.length > 1) {
      removeSocialLink(index);
    }
  };

  if (isLoading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">
            Footer Management
          </h1>
          <p className="text-gray-600 mt-1">
            Manage footer content that appears on all pages of the website
          </p>
        </div>
        <div className="flex items-center space-x-2">
          <ExternalLink className="h-5 w-5 text-gray-400" />
          <span className="text-sm text-gray-500">
            Changes apply to all pages
          </span>
        </div>
      </div>

      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        {/* Company Information */}
        <Card>
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center">
              <Globe className="h-5 w-5 mr-2" />
              Company Information
            </h2>

            <div className="space-y-4">
              <Input
                label="Company Name"
                {...form.register("companyName")}
                error={form.formState.errors.companyName?.message}
                placeholder="Ethiopian EBIMS Society"
              />

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Company Description
                </label>
                <textarea
                  {...form.register("companyDescription")}
                  rows={3}
                  className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-blue-500 focus:border-blue-500"
                  placeholder="Brief description of your company..."
                />
                {form.formState.errors.companyDescription && (
                  <p className="mt-1 text-sm text-red-600">
                    {form.formState.errors.companyDescription.message}
                  </p>
                )}
              </div>
            </div>
          </div>
        </Card>

        {/* Quick Links */}
        <Card>
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Quick Links
              </h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addQuickLink}
                className="flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Add Link</span>
              </Button>
            </div>

            <div className="space-y-3">
              {quickLinkFields.map((field, index) => (
                <div key={field.id} className="flex items-center space-x-3">
                  <div className="flex-1">
                    <Input
                      {...form.register(`quickLinks.${index}.name`)}
                      placeholder="Link name (e.g., About Us)"
                      error={
                        form.formState.errors.quickLinks?.[index]?.name?.message
                      }
                    />
                  </div>
                  <div className="flex-1">
                    <Input
                      {...form.register(`quickLinks.${index}.href`)}
                      placeholder="Link URL (e.g., /about)"
                      error={
                        form.formState.errors.quickLinks?.[index]?.href?.message
                      }
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemoveQuickLink(index)}
                    disabled={quickLinkFields.length === 1}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Social Media Links */}
        <Card>
          <div className="p-6">
            <div className="flex items-center justify-between mb-4">
              <h2 className="text-lg font-semibold text-gray-900">
                Social Media Links
              </h2>
              <Button
                type="button"
                variant="outline"
                size="sm"
                onClick={addSocialLink}
                className="flex items-center space-x-2"
              >
                <Plus className="h-4 w-4" />
                <span>Add Social Link</span>
              </Button>
            </div>

            <div className="space-y-3">
              {socialLinkFields.map((field, index) => (
                <div key={field.id} className="flex items-center space-x-3">
                  <div className="flex-1">
                    <Input
                      {...form.register(`socialLinks.${index}.platform`)}
                      placeholder="Platform (e.g., Facebook, X, LinkedIn, Instagram)"
                      error={
                        form.formState.errors.socialLinks?.[index]?.platform
                          ?.message
                      }
                    />
                  </div>
                  <div className="flex-1">
                    <Input
                      {...form.register(`socialLinks.${index}.url`)}
                      placeholder="URL (e.g., https://facebook.com/yourpage)"
                      error={
                        form.formState.errors.socialLinks?.[index]?.url?.message
                      }
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => handleRemoveSocialLink(index)}
                    disabled={socialLinkFields.length === 1}
                    className="text-red-600 hover:text-red-700"
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              ))}
            </div>

            <div className="mt-4 p-3 bg-blue-50 border border-blue-200 rounded-md">
              <div className="text-sm text-blue-800">
                <p className="font-semibold mb-2">
                  Platform Name & Icon Mapping:
                </p>
                <div className="grid grid-cols-2 gap-2 text-xs">
                  <div>
                    <strong>Facebook</strong> → Facebook icon
                  </div>
                  <div>
                    <strong>Twitter</strong> → Twitter icon
                  </div>
                  <div>
                    <strong>X</strong> → X icon
                  </div>
                  <div>
                    <strong>LinkedIn</strong> → LinkedIn icon
                  </div>
                  <div>
                    <strong>Instagram</strong> → Instagram icon
                  </div>
                  <div>
                    <strong>Telegram</strong> → Send icon
                  </div>
                  <div>
                    <strong>YouTube</strong> → Mail icon
                  </div>
                  <div>
                    <strong>TikTok</strong> → Mail icon
                  </div>
                  <div>
                    <strong>WhatsApp</strong> → Phone icon
                  </div>
                  <div>
                    <strong>Other platforms</strong> → Mail icon
                  </div>
                </div>
                <p className="mt-2 text-xs">
                  <strong>Tip:</strong> Platform names are case-insensitive.
                  "facebook", "Facebook", or "FB" all work.
                </p>
              </div>
            </div>
          </div>
        </Card>

        {/* Footer Text & Links */}
        <Card>
          <div className="p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4">
              Footer Text & Legal Links
            </h2>

            <div className="space-y-4">
              <Input
                label="Copyright Text"
                {...form.register("copyrightText")}
                error={form.formState.errors.copyrightText?.message}
                placeholder="© 2024 Ethiopian EBIMS Society. All rights reserved."
              />

              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input
                  label="Privacy Policy URL"
                  {...form.register("privacyPolicyUrl")}
                  error={form.formState.errors.privacyPolicyUrl?.message}
                  placeholder="/privacy"
                />
                <Input
                  label="Terms of Service URL"
                  {...form.register("termsOfServiceUrl")}
                  error={form.formState.errors.termsOfServiceUrl?.message}
                  placeholder="/terms"
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Save Button */}
        <div className="flex justify-end">
          <Button
            type="submit"
            loading={loading}
            className="flex items-center space-x-2"
          >
            <Save className="h-4 w-4" />
            <span>Save Footer Content</span>
          </Button>
        </div>
      </form>
    </div>
  );
}
