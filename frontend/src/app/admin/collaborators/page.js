'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { collaboratorsAPI } from '@/lib/api';
import { Plus, Edit, Trash2, Building, ExternalLink, Star } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Card from '@/components/ui/Card';
import Modal from '@/components/ui/Modal';

import ImageUploadField from '@/components/ui/ImageUploadField';
import toast from 'react-hot-toast';
import { getImageUrl } from '@/lib/imageUtils';

const collaboratorSchema = z.object({
  name: z.string().min(1, 'Name is required'),
  description: z.string().min(1, 'Description is required'),
  logoUrl: z.string().optional(),
  websiteUrl: z.string().url('Please enter a valid URL').optional().or(z.literal('')),
  tier: z.string().optional(),
  tierId: z.string().optional(),
  isActive: z.boolean().default(true),
});

export default function CollaboratorsAdminPage() {
  const [activeTab, setActiveTab] = useState('partners');
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingCollaborator, setEditingCollaborator] = useState(null);
  const queryClient = useQueryClient();

  const tabs = [
    { id: 'partners', name: 'Partners' },
    { id: 'affiliates', name: 'Affiliates' },
  ];

  // Fetch data
  const { data: partnersData, isLoading: partnersLoading } = useQuery({
    queryKey: ['partners'],
    queryFn: () => collaboratorsAPI.getPartners(),
    enabled: activeTab === 'partners',
  });

  const { data: affiliatesData, isLoading: affiliatesLoading } = useQuery({
    queryKey: ['affiliates'],
    queryFn: () => collaboratorsAPI.getAffiliates(),
    enabled: activeTab === 'affiliates',
  });

  // Fetch tiers
  const { data: partnershipTiersData } = useQuery({
    queryKey: ['partnership-tiers'],
    queryFn: () => collaboratorsAPI.getPartnershipTiers(),
  });

  const { data: affiliatingTiersData } = useQuery({
    queryKey: ['affiliating-tiers'],
    queryFn: () => collaboratorsAPI.getAffiliatingTiers(),
  });

  // Extract tiers
  const partnershipTiers = Array.isArray(partnershipTiersData?.data) ? partnershipTiersData.data : [];
  const affiliatingTiers = Array.isArray(affiliatingTiersData?.data) ? affiliatingTiersData.data : [];
  const currentTiers = activeTab === 'partners' ? partnershipTiers : affiliatingTiers;

  // Using centralized image URL utility

  // Logo upload handler
  const handleLogoUpload = (logoUrl) => {
    form.setValue('logoUrl', logoUrl);
  };

  // Form
  const form = useForm({
    resolver: zodResolver(collaboratorSchema),
    defaultValues: {
      name: '',
      description: '',
      logoUrl: '',
      websiteUrl: '',
      tier: '',
      tierId: '',
      isActive: true,
    },
  });

  // Mutations
  const createMutations = {
    partners: useMutation({
      mutationFn: (data) => collaboratorsAPI.createPartner(data),
      onSuccess: () => {
        toast.success('Partner created successfully!');
        queryClient.invalidateQueries(['partners']);
        handleCloseModal();
      },
    }),
    affiliates: useMutation({
      mutationFn: (data) => collaboratorsAPI.createAffiliate(data),
      onSuccess: () => {
        toast.success('Affiliate created successfully!');
        queryClient.invalidateQueries(['affiliates']);
        handleCloseModal();
      },
    }),
  };

  const updateMutations = {
    partners: useMutation({
      mutationFn: ({ id, data }) => collaboratorsAPI.updatePartner(id, data),
      onSuccess: () => {
        toast.success('Partner updated successfully!');
        queryClient.invalidateQueries(['partners']);
        handleCloseModal();
      },
    }),
    affiliates: useMutation({
      mutationFn: ({ id, data }) => collaboratorsAPI.updateAffiliate(id, data),
      onSuccess: () => {
        toast.success('Affiliate updated successfully!');
        queryClient.invalidateQueries(['affiliates']);
        handleCloseModal();
      },
    }),
  };

  const deleteMutations = {
    partners: useMutation({
      mutationFn: (id) => collaboratorsAPI.deletePartner(id),
      onSuccess: () => {
        toast.success('Partner deleted successfully!');
        queryClient.invalidateQueries(['partners']);
      },
    }),
    affiliates: useMutation({
      mutationFn: (id) => collaboratorsAPI.deleteAffiliate(id),
      onSuccess: () => {
        toast.success('Affiliate deleted successfully!');
        queryClient.invalidateQueries(['affiliates']);
      },
    }),
  };

  // Set form values when editing
  React.useEffect(() => {
    if (editingCollaborator) {
      form.reset({
        name: editingCollaborator.name || '',
        description: editingCollaborator.description || '',
        logoUrl: editingCollaborator.logoUrl || '',
        websiteUrl: editingCollaborator.websiteUrl || '',
        tier: editingCollaborator.tier?.name || '',
        tierId: editingCollaborator.tier?.id || '',
        isActive: editingCollaborator.isActive !== undefined ? editingCollaborator.isActive : true,
      });
    }
  }, [editingCollaborator, form]);

  const getCurrentData = () => {
    if (activeTab === 'partners') {
      return partnersData?.data?.data || [];
    }
    return affiliatesData?.data?.data || [];
  };

  const getCurrentLoading = () => {
    return activeTab === 'partners' ? partnersLoading : affiliatesLoading;
  };

  const onSubmit = (data) => {
    if (editingCollaborator) {
      updateMutations[activeTab].mutate({ id: editingCollaborator.id, data });
    } else {
      createMutations[activeTab].mutate(data);
    }
  };

  const handleEdit = (collaborator) => {
    setEditingCollaborator(collaborator);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (confirm(`Are you sure you want to delete this ${activeTab.slice(0, -1)}?`)) {
      deleteMutations[activeTab].mutate(id);
    }
  };

  const handleAdd = () => {
    setEditingCollaborator(null);
    form.reset({
      name: '',
      description: '',
      logoUrl: '',
      websiteUrl: '',
      tier: '',
      tierId: '',
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    setEditingCollaborator(null);
    form.reset();
  };

  const getTierConfig = (tierName) => {
    // Find the tier object from current tiers (ensure currentTiers is an array)
    const tierObj = Array.isArray(currentTiers) ? currentTiers.find(t => t.name === tierName) : null;

    // Color mapping based on tier name or display style
    const getColorByName = (name) => {
      const lowerName = name?.toLowerCase() || '';
      if (lowerName.includes('platinum') || lowerName.includes('strategic')) {
        return {
          color: 'from-purple-600 to-purple-800',
          textColor: 'text-purple-600',
          bgColor: 'bg-purple-100',
        };
      } else if (lowerName.includes('gold') || lowerName.includes('academic')) {
        return {
          color: 'from-yellow-500 to-yellow-700',
          textColor: 'text-yellow-600',
          bgColor: 'bg-yellow-100',
        };
      } else {
        return {
          color: 'from-gray-500 to-gray-700',
          textColor: 'text-gray-600',
          bgColor: 'bg-gray-100',
        };
      }
    };

    const colorConfig = getColorByName(tierName);

    return {
      name: tierName || 'Unknown',
      ...colorConfig,
    };
  };

  const groupByTier = (data) => {
    const grouped = data.reduce((acc, item) => {
      const tierName = item.tier?.name || 'Unknown';
      if (!acc[tierName]) acc[tierName] = [];
      acc[tierName].push(item);
      return acc;
    }, {});

    // Sort tiers by displayOrder from the tier data
    return Object.entries(grouped).sort(([a], [b]) => {
      if (!Array.isArray(currentTiers)) return 0;
      const tierA = currentTiers.find(t => t.name === a);
      const tierB = currentTiers.find(t => t.name === b);
      const orderA = tierA?.displayOrder || 999;
      const orderB = tierB?.displayOrder || 999;
      return orderA - orderB;
    });
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Collaborators Management</h1>
        <p className="text-gray-600">Manage partners and affiliate organizations</p>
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
                  ? 'border-blue-500 text-blue-600'
                  : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
              }`}
            >
              {tab.name}
            </button>
          ))}
        </nav>
      </div>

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
        <div className="space-y-8">
          {groupByTier(getCurrentData()).map(([tier, tierData]) => {
            const tierConfig = getTierConfig(tier);
            return (
              <div key={tier}>
                <div className="flex items-center mb-6">
                  <div className={`inline-flex items-center px-4 py-2 bg-gradient-to-r ${tierConfig.color} text-white rounded-full`}>
                    <Star className="h-4 w-4 mr-2" />
                    <span className="font-semibold">{tierConfig.name} {activeTab}</span>
                  </div>
                  <span className="ml-3 text-gray-500">({tierData.length})</span>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                  {tierData.map((collaborator) => (
                    <Card key={collaborator.id}>
                      <Card.Content className="p-6">
                        <div className="space-y-4">
                          <div className="flex items-center justify-center h-24">
                            {collaborator.logoUrl ? (
                              <img
                                src={getImageUrl(collaborator.logoUrl)}
                                alt={collaborator.name}
                                className="max-w-full max-h-full object-contain"
                                onError={(e) => {
                                  e.target.style.display = 'none';
                                }}
                              />
                            ) : (
                              <div className={`w-full h-full ${tierConfig.bgColor} rounded-lg flex items-center justify-center`}>
                                <Building className={`h-8 w-8 ${tierConfig.textColor}`} />
                              </div>
                            )}
                          </div>

                          <div className="text-center">
                            <h4 className="text-lg font-bold text-gray-900 mb-2">
                              {collaborator.name}
                            </h4>
                            <p className="text-sm text-gray-600 mb-3">
                              {collaborator.description}
                            </p>

                            <div className="flex justify-center items-center space-x-2 mb-4">
                              <span className={`inline-flex items-center px-2 py-1 rounded text-xs font-medium ${tierConfig.bgColor} ${tierConfig.textColor}`}>
                                {tierConfig.name}
                              </span>
                              <span className={`text-xs px-2 py-1 rounded ${
                                collaborator.isActive 
                                  ? 'bg-green-100 text-green-800' 
                                  : 'bg-gray-100 text-gray-800'
                              }`}>
                                {collaborator.isActive ? 'Active' : 'Inactive'}
                              </span>
                            </div>

                            {collaborator.websiteUrl && (
                              <a
                                href={collaborator.websiteUrl}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="inline-flex items-center text-blue-600 hover:text-blue-700 text-sm mb-4"
                              >
                                Visit Website
                                <ExternalLink className="ml-1 h-3 w-3" />
                              </a>
                            )}

                            <div className="flex justify-center space-x-2">
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleEdit(collaborator)}
                              >
                                <Edit className="h-3 w-3" />
                              </Button>
                              <Button
                                size="sm"
                                variant="outline"
                                onClick={() => handleDelete(collaborator.id)}
                                className="text-red-600 hover:text-red-700"
                              >
                                <Trash2 className="h-3 w-3" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </Card.Content>
                    </Card>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={`${editingCollaborator ? 'Edit' : 'Add'} ${activeTab.slice(0, -1)}`}
      >
        <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-4">
          <Input
            label="Name"
            placeholder="Organization name"
            {...form.register('name')}
            error={form.formState.errors.name?.message}
          />

          <Textarea
            label="Description"
            placeholder="Brief description of the organization..."
            rows={3}
            {...form.register('description')}
            error={form.formState.errors.description?.message}
          />

          <ImageUploadField
            label="Organization Logo (Optional)"
            description="Upload the organization's logo (JPG, PNG, or WebP)"
            value={form.watch('logoUrl')}
            onChange={handleLogoUpload}
            previewSize="h-16 w-16"
          />

          {/* Hidden input for logoUrl */}
          <input type="hidden" {...form.register('logoUrl')} />

          <Input
            label="Website URL (Optional)"
            placeholder="https://example.com"
            {...form.register('websiteUrl')}
            error={form.formState.errors.websiteUrl?.message}
          />

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2">
              {activeTab === 'partners' ? 'Partnership Tier' : 'Affiliating Tier'}
            </label>
            <select
              {...form.register('tier')}
              className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value="">Select a tier</option>
              {currentTiers.map((tier) => (
                <option key={tier.id} value={tier.name}>
                  {tier.name}
                </option>
              ))}
            </select>
          </div>

          <div className="flex items-center space-x-2">
            <input
              type="checkbox"
              id="isActive"
              {...form.register('isActive')}
              className="rounded border-gray-300"
            />
            <label htmlFor="isActive" className="text-sm font-medium text-gray-700">
              Active
            </label>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={handleCloseModal}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={
                createMutations[activeTab]?.isPending || 
                updateMutations[activeTab]?.isPending
              }
            >
              {editingCollaborator ? 'Update' : 'Create'}
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
