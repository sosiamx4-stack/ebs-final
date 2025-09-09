'use client';

import React, { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm, useFieldArray } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { membershipAPI } from '@/lib/api';
import { Plus, Edit, Trash2, X } from 'lucide-react';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Textarea from '@/components/ui/Textarea';
import Card from '@/components/ui/Card';
import Modal from '@/components/ui/Modal';
import toast from 'react-hot-toast';

const membershipSchema = z.object({
  title: z.string().min(1, 'Title is required'),
  description: z.string().min(1, 'Description is required'),
  price: z.string().min(1, 'Price is required'),
  color: z.string().min(1, 'Color is required'),
  benefits: z.array(z.string().min(1, 'Benefit cannot be empty')).min(1, 'At least one benefit is required'),
  steps: z.array(z.string().min(1, 'Step cannot be empty')).min(1, 'At least one step is required'),
  formUrl: z.string().url('Please enter a valid URL').min(1, 'Form URL is required'),
  note: z.string().optional(),
  featured: z.boolean().default(false),
  isActive: z.boolean().default(true),
});

export default function MembershipAdminPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingMembership, setEditingMembership] = useState(null);
  const queryClient = useQueryClient();

  // Fetch membership types
  const { data: membershipTypes, isLoading } = useQuery({
    queryKey: ['membership-types'],
    queryFn: () => membershipAPI.getTypes(),
  });

  // Form
  const form = useForm({
    resolver: zodResolver(membershipSchema),
    defaultValues: {
      title: '',
      description: '',
      price: '',
      color: 'blue',
      benefits: [], // Start with empty array instead of array with empty string
      steps: [], // Start with empty array instead of array with empty string
      formUrl: '',
      note: '',
      featured: false,
      isActive: true,
    },
  });

  const { fields: benefitFields, append: appendBenefit, remove: removeBenefit } = useFieldArray({
    control: form.control,
    name: 'benefits',
  });

  const { fields: stepFields, append: appendStep, remove: removeStep } = useFieldArray({
    control: form.control,
    name: 'steps',
  });

  // Mutations
  const createMutation = useMutation({
    mutationFn: (data) => membershipAPI.createType(data),
    onSuccess: () => {
      toast.success('Membership type created successfully!');
      queryClient.invalidateQueries(['membership-types']);
      handleCloseModal();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to create membership type');
    },
  });

  const updateMutation = useMutation({
    mutationFn: ({ id, data }) => membershipAPI.updateType(id, data),
    onSuccess: () => {
      toast.success('Membership type updated successfully!');
      queryClient.invalidateQueries(['membership-types']);
      handleCloseModal();
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to update membership type');
    },
  });

  const deleteMutation = useMutation({
    mutationFn: (id) => membershipAPI.deleteType(id),
    onSuccess: () => {
      toast.success('Membership type deleted successfully!');
      queryClient.invalidateQueries(['membership-types']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.message || 'Failed to delete membership type');
    },
  });

  // Set form values when editing
  React.useEffect(() => {
    if (editingMembership) {
      // Handle benefits - ensure it's always an array
      let benefits = editingMembership.benefits || [''];
      if (typeof benefits === 'string') {
        try {
          benefits = JSON.parse(benefits);
        } catch (e) {
          benefits = [benefits];
        }
      }
      if (!Array.isArray(benefits)) {
        benefits = [''];
      }
      if (benefits.length === 0) {
        benefits = [''];
      }

      // Handle steps - ensure it's always an array
      let steps = editingMembership.steps || [''];
      if (typeof steps === 'string') {
        steps = steps.split('\n').filter(step => step.trim());
        if (steps.length === 0) {
          steps = [''];
        }
      }
      if (!Array.isArray(steps)) {
        steps = [''];
      }

      // Use setTimeout to ensure form is ready and avoid race conditions
      setTimeout(() => {
        form.reset({
          title: editingMembership.title || '',
          description: editingMembership.description || '',
          price: editingMembership.price || '',
          color: editingMembership.color || 'blue',
          benefits,
          steps,
          formUrl: editingMembership.formUrl || '',
          note: editingMembership.note || '',
          featured: editingMembership.featured || false,
          isActive: editingMembership.isActive !== undefined ? editingMembership.isActive : true,
        });
      }, 0);
    } else {
      // Reset to default values when not editing
      form.reset({
        title: '',
        description: '',
        price: '',
        color: 'blue',
        benefits: [''],
        steps: [''],
        formUrl: '',
        note: '',
        featured: false,
        isActive: true,
      });
    }
  }, [editingMembership, form]);

  const onSubmit = (data) => {
    // Filter out empty benefits and steps
    const cleanData = {
      ...data,
      benefits: data.benefits.filter(benefit => benefit.trim() !== ''),
      steps: data.steps.filter(step => step.trim() !== ''),
    };

    if (editingMembership) {
      updateMutation.mutate({ id: editingMembership.id, data: cleanData });
    } else {
      createMutation.mutate(cleanData);
    }
  };

  const handleEdit = (membership) => {
    // First clear any existing form state
    form.reset();
    // Then set the editing membership
    setEditingMembership(membership);
    setIsModalOpen(true);
  };

  const handleDelete = (id) => {
    if (confirm('Are you sure you want to delete this membership type?')) {
      deleteMutation.mutate(id);
    }
  };

  const handleAdd = () => {
    // Clear editing state first
    setEditingMembership(null);
    // Reset form to clean state
    form.reset({
      title: '',
      description: '',
      price: '',
      color: 'blue',
      benefits: [''], // Keep one empty string for UI
      steps: [''], // Keep one empty string for UI
      formUrl: '',
      note: '',
      featured: false,
      isActive: true,
    });
    setIsModalOpen(true);
  };

  const handleCloseModal = () => {
    setIsModalOpen(false);
    // Clear editing state
    setEditingMembership(null);
    // Reset form completely
    form.reset({
      title: '',
      description: '',
      price: '',
      color: 'blue',
      benefits: [''], // Reset with one empty string for UI
      steps: [''], // Reset with one empty string for UI
      formUrl: '',
      note: '',
      featured: false,
      isActive: true,
    });
    // Clear any form errors
    form.clearErrors();
  };

  const colorOptions = [
    { value: 'blue', label: 'Blue', class: 'bg-blue-500' },
    { value: 'green', label: 'Green', class: 'bg-green-500' },
    { value: 'purple', label: 'Purple', class: 'bg-purple-500' },
    { value: 'red', label: 'Red', class: 'bg-red-500' },
    { value: 'yellow', label: 'Yellow', class: 'bg-yellow-500' },
    { value: 'indigo', label: 'Indigo', class: 'bg-indigo-500' },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Membership Management</h1>
        <p className="text-gray-600">Manage membership types, benefits, and registration forms</p>
      </div>

      <div className="flex justify-between items-center">
        <h3 className="text-lg font-semibold">Membership Types</h3>
        <Button onClick={handleAdd}>
          <Plus className="h-4 w-4 mr-2" />
          Add Membership Type
        </Button>
      </div>

      {isLoading ? (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {[...Array(4)].map((_, i) => (
            <div key={i} className="animate-pulse">
              <div className="bg-gray-200 h-64 rounded-lg"></div>
            </div>
          ))}
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {membershipTypes?.data?.data?.map((membership) => (
            <Card key={membership.id}>
              <Card.Content className="p-6">
                <div className="space-y-4">
                  <div className="flex justify-between items-start">
                    <div>
                      <h4 className="text-xl font-bold text-gray-900">{membership.title}</h4>
                      <p className="text-gray-600">{membership.description}</p>
                      <p className="text-2xl font-bold text-blue-600 mt-2">{membership.price}</p>
                    </div>
                    <div className="flex space-x-2">
                      {membership.featured && (
                        <span className="bg-yellow-100 text-yellow-800 text-xs px-2 py-1 rounded">
                          Featured
                        </span>
                      )}
                      <span className={`text-xs px-2 py-1 rounded ${
                        membership.isActive 
                          ? 'bg-green-100 text-green-800' 
                          : 'bg-gray-100 text-gray-800'
                      }`}>
                        {membership.isActive ? 'Active' : 'Inactive'}
                      </span>
                    </div>
                  </div>

                  {membership.note && (
                    <p className="text-sm text-orange-600 bg-orange-50 p-2 rounded">
                      {membership.note}
                    </p>
                  )}

                  <div>
                    <h5 className="font-semibold text-gray-900 mb-2">Benefits:</h5>
                    <ul className="text-sm text-gray-600 space-y-1">
                      {(() => {
                        // Handle both array and string formats for backward compatibility
                        let benefits = membership.benefits;
                        if (typeof benefits === 'string') {
                          try {
                            benefits = JSON.parse(benefits);
                          } catch (e) {
                            benefits = [benefits];
                          }
                        }
                        if (!Array.isArray(benefits)) {
                          benefits = [];
                        }

                        return benefits.slice(0, 3).map((benefit, index) => (
                          <li key={index} className="flex items-start">
                            <span className="text-green-500 mr-2">✓</span>
                            {benefit}
                          </li>
                        ));
                      })()}
                      {(() => {
                        let benefits = membership.benefits;
                        if (typeof benefits === 'string') {
                          try {
                            benefits = JSON.parse(benefits);
                          } catch (e) {
                            benefits = [benefits];
                          }
                        }
                        if (!Array.isArray(benefits)) {
                          benefits = [];
                        }

                        return benefits.length > 3 && (
                          <li className="text-gray-500 italic">
                            +{benefits.length - 3} more benefits
                          </li>
                        );
                      })()}
                    </ul>
                  </div>

                  <div>
                    <h5 className="font-semibold text-gray-900 mb-2">Registration Steps:</h5>
                    <ol className="text-sm text-gray-600 space-y-1">
                      {membership.steps?.slice(0, 2).map((step, index) => (
                        <li key={index} className="flex items-start">
                          <span className="text-blue-500 mr-2 font-medium">{index + 1}.</span>
                          {step}
                        </li>
                      ))}
                      {membership.steps?.length > 2 && (
                        <li className="text-gray-500 italic">
                          +{membership.steps.length - 2} more steps
                        </li>
                      )}
                    </ol>
                  </div>

                  <div className="flex justify-between items-center pt-4 border-t">
                    <a
                      href={membership.formUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:text-blue-700 text-sm"
                    >
                      View Registration Form →
                    </a>
                    <div className="flex space-x-2">
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleEdit(membership)}
                      >
                        <Edit className="h-3 w-3" />
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => handleDelete(membership.id)}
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
      )}

      {/* Add/Edit Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={handleCloseModal}
        title={`${editingMembership ? 'Edit' : 'Add'} Membership Type`}
        size="lg"
      >
        <form
          key={editingMembership?.id || 'new'}
          onSubmit={form.handleSubmit(onSubmit)}
          className="space-y-6"
        >
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input
              label="Title"
              placeholder="Regular Membership"
              {...form.register('title')}
              error={form.formState.errors.title?.message}
            />

            <Input
              label="Price"
              placeholder="ETB 1,200/year"
              {...form.register('price')}
              error={form.formState.errors.price?.message}
            />
          </div>

          <Textarea
            label="Description"
            placeholder="Brief description of this membership type..."
            rows={2}
            {...form.register('description')}
            error={form.formState.errors.description?.message}
          />

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-2">
                Color Theme
              </label>
              <select
                {...form.register('color')}
                className="w-full px-3 py-2 border border-gray-300 rounded-md text-gray-700 focus:outline-none focus:ring-2 focus:ring-blue-500"
              >
                {colorOptions.map((color) => (
                  <option key={color.value} value={color.value}>
                    {color.label}
                  </option>
                ))}
              </select>
            </div>

            <Input
              label="Registration Form URL"
              placeholder="https://forms.google.com/..."
              {...form.register('formUrl')}
              error={form.formState.errors.formUrl?.message}
            />
          </div>

          <Textarea
            label="Special Note (Optional)"
            placeholder="e.g., Available to full-time students only..."
            rows={2}
            {...form.register('note')}
            error={form.formState.errors.note?.message}
          />

          {/* Benefits */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Benefits
              </label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => appendBenefit('')}
              >
                <Plus className="h-3 w-3 mr-1" />
                Add Benefit
              </Button>
            </div>
            <div className="space-y-2">
              {benefitFields.map((field, index) => (
                <div key={field.id} className="flex items-center space-x-2">
                  <Input
                    placeholder={`Benefit ${index + 1}`}
                    {...form.register(`benefits.${index}`)}
                    error={form.formState.errors.benefits?.[index]?.message}
                  />
                  {benefitFields.length > 1 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => removeBenefit(index)}
                      className="text-red-600"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Steps */}
          <div>
            <div className="flex justify-between items-center mb-3">
              <label className="block text-sm font-medium text-gray-700">
                Registration Steps
              </label>
              <Button
                type="button"
                size="sm"
                variant="outline"
                onClick={() => appendStep('')}
              >
                <Plus className="h-3 w-3 mr-1" />
                Add Step
              </Button>
            </div>
            <div className="space-y-2">
              {stepFields.map((field, index) => (
                <div key={field.id} className="flex items-center space-x-2">
                  <span className="text-sm font-medium text-gray-500 w-6">
                    {index + 1}.
                  </span>
                  <Input
                    placeholder={`Step ${index + 1}`}
                    {...form.register(`steps.${index}`)}
                    error={form.formState.errors.steps?.[index]?.message}
                  />
                  {stepFields.length > 1 && (
                    <Button
                      type="button"
                      size="sm"
                      variant="outline"
                      onClick={() => removeStep(index)}
                      className="text-red-600"
                    >
                      <X className="h-3 w-3" />
                    </Button>
                  )}
                </div>
              ))}
            </div>
          </div>

          {/* Checkboxes */}
          <div className="flex items-center space-x-6">
            <div className="flex items-center space-x-2">
              <input
                type="checkbox"
                id="featured"
                {...form.register('featured')}
                className="rounded border-gray-300"
              />
              <label htmlFor="featured" className="text-sm font-medium text-gray-700">
                Featured Membership
              </label>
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
              loading={createMutation.isPending || updateMutation.isPending}
            >
              {editingMembership ? 'Update' : 'Create'} Membership
            </Button>
          </div>
        </form>
      </Modal>
    </div>
  );
}
