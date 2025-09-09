'use client';

import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useAuth } from '@/contexts/AuthContext';
import Card from '@/components/ui/Card';
import Button from '@/components/ui/Button';
import Input from '@/components/ui/Input';
import Select from '@/components/ui/Select';
import Modal from '@/components/ui/Modal';
import { adminAPI } from '@/lib/api';
import {
  Users,
  Settings,
  UserPlus,
  Edit,
  Trash2,
  Shield,
  ShieldCheck,
  AlertTriangle,
  Key
} from 'lucide-react';
import PasswordChangeModal from '@/components/admin/PasswordChangeModal';
import toast from 'react-hot-toast';

// Validation schemas
const createUserSchema = z.object({
  email: z.string().email('Invalid email address'),
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  password: z.string().min(6, 'Password must be at least 6 characters'),
  role: z.literal('ADMIN'), // Only allow creating ADMIN users
});

const updateUserSchema = z.object({
  firstName: z.string().min(1, 'First name is required'),
  lastName: z.string().min(1, 'Last name is required'),
  role: z.enum(['USER', 'ADMIN'], 'Role is required'),
  isActive: z.boolean(),
});

export default function SettingsPage() {
  const { user } = useAuth();
  const [activeTab, setActiveTab] = useState('users');
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [isEditModalOpen, setIsEditModalOpen] = useState(false);
  const [editingUser, setEditingUser] = useState(null);
  const [isPasswordModalOpen, setIsPasswordModalOpen] = useState(false);
  const [passwordChangeUser, setPasswordChangeUser] = useState(null);
  const queryClient = useQueryClient();

  // Check if user is super admin
  if (user?.role !== 'SUPER_ADMIN') {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="text-center">
          <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-4" />
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h2>
          <p className="text-gray-600">Only Super Administrators can access this page.</p>
        </div>
      </div>
    );
  }

  const tabs = [
    { id: 'users', name: 'User Management', icon: Users },
    { id: 'system', name: 'System Settings', icon: Settings },
  ];

  // Fetch users
  const { data: usersData, isLoading: usersLoading } = useQuery({
    queryKey: ['admin-users'],
    queryFn: () => adminAPI.getUsers(),
    enabled: activeTab === 'users',
  });

  const users = usersData?.data?.data || [];

  // Create user form
  const createForm = useForm({
    resolver: zodResolver(createUserSchema),
    defaultValues: {
      email: '',
      firstName: '',
      lastName: '',
      password: '',
      role: 'ADMIN', // Default to ADMIN since that's the only option
    },
  });

  // Edit user form
  const editForm = useForm({
    resolver: zodResolver(updateUserSchema),
    defaultValues: {
      firstName: '',
      lastName: '',
      role: 'USER',
      isActive: true,
    },
  });

  // Create user mutation
  const createUserMutation = useMutation({
    mutationFn: (data) => adminAPI.createUser(data),
    onSuccess: () => {
      toast.success('User created successfully');
      queryClient.invalidateQueries(['admin-users']);
      setIsCreateModalOpen(false);
      createForm.reset();
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to create user');
    },
  });

  // Update user mutation
  const updateUserMutation = useMutation({
    mutationFn: ({ id, data }) => adminAPI.updateUser(id, data),
    onSuccess: () => {
      toast.success('User updated successfully');
      queryClient.invalidateQueries(['admin-users']);
      setIsEditModalOpen(false);
      setEditingUser(null);
      editForm.reset();
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to update user');
    },
  });

  // Delete user mutation
  const deleteUserMutation = useMutation({
    mutationFn: (id) => adminAPI.deleteUser(id),
    onSuccess: () => {
      toast.success('User deleted successfully');
      queryClient.invalidateQueries(['admin-users']);
    },
    onError: (error) => {
      toast.error(error.response?.data?.error || 'Failed to delete user');
    },
  });

  const handleCreateUser = (data) => {
    createUserMutation.mutate(data);
  };

  const handleEditUser = (userData) => {
    setEditingUser(userData);
    editForm.reset({
      firstName: userData.firstName || '',
      lastName: userData.lastName || '',
      role: userData.role,
      isActive: userData.isActive,
    });
    setIsEditModalOpen(true);
  };

  const handleUpdateUser = (data) => {
    if (editingUser) {
      updateUserMutation.mutate({ id: editingUser.id, data });
    }
  };

  const handleDeleteUser = (userId, userEmail) => {
    if (userId === user.id) {
      toast.error('You cannot delete your own account');
      return;
    }

    if (confirm(`Are you sure you want to delete user: ${userEmail}?`)) {
      deleteUserMutation.mutate(userId);
    }
  };

  const handleChangePassword = (userData) => {
    setPasswordChangeUser(userData);
    setIsPasswordModalOpen(true);
  };

  const handleClosePasswordModal = () => {
    setIsPasswordModalOpen(false);
    setPasswordChangeUser(null);
  };

  const getRoleIcon = (role) => {
    switch (role) {
      case 'SUPER_ADMIN':
        return <ShieldCheck className="h-4 w-4 text-red-500" />;
      case 'ADMIN':
        return <Shield className="h-4 w-4 text-blue-500" />;
      default:
        return <Users className="h-4 w-4 text-gray-500" />;
    }
  };

  const getRoleBadge = (role) => {
    const colors = {
      SUPER_ADMIN: 'bg-red-100 text-red-800',
      ADMIN: 'bg-blue-100 text-blue-800',
      USER: 'bg-gray-100 text-gray-800',
    };

    return (
      <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${colors[role]}`}>
        {getRoleIcon(role)}
        <span className="ml-1">{role.replace('_', ' ')}</span>
      </span>
    );
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div>
        <h1 className="text-2xl font-bold text-gray-900">Settings</h1>
        <p className="text-gray-600">Manage system settings and user accounts</p>
      </div>

      {/* Tabs */}
      <div className="border-b border-gray-200">
        <nav className="-mb-px flex space-x-8">
          {tabs.map((tab) => {
            const Icon = tab.icon;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`py-2 px-1 border-b-2 font-medium text-sm flex items-center space-x-2 ${
                  activeTab === tab.id
                    ? 'border-blue-500 text-blue-600'
                    : 'border-transparent text-gray-500 hover:text-gray-700 hover:border-gray-300'
                }`}
              >
                <Icon className="h-4 w-4" />
                <span>{tab.name}</span>
              </button>
            );
          })}
        </nav>
      </div>

      {/* Tab Content */}
      {activeTab === 'users' && (
        <div className="space-y-6">
          {/* Users Header */}
          <div className="flex justify-between items-center">
            <div>
              <h2 className="text-lg font-semibold text-gray-900">User Management</h2>
              <p className="text-gray-600">Manage user accounts and permissions</p>
            </div>
            <Button
              onClick={() => setIsCreateModalOpen(true)}
              className="flex items-center space-x-2"
            >
              <UserPlus className="h-4 w-4" />
              <span>Create Admin User</span>
            </Button>
          </div>

          {/* Users List */}
          <Card>
            <Card.Content>
              {usersLoading ? (
                <div className="space-y-4">
                  {[...Array(3)].map((_, i) => (
                    <div key={i} className="animate-pulse flex items-center space-x-4">
                      <div className="h-10 w-10 bg-gray-200 rounded-full"></div>
                      <div className="flex-1 space-y-2">
                        <div className="h-4 bg-gray-200 rounded w-1/4"></div>
                        <div className="h-3 bg-gray-200 rounded w-1/2"></div>
                      </div>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="space-y-4">
                  {users.map((userData) => (
                    <div
                      key={userData.id}
                      className="flex items-center justify-between p-4 border border-gray-200 rounded-lg"
                    >
                      <div className="flex items-center space-x-4">
                        <div className="h-10 w-10 bg-gray-100 rounded-full flex items-center justify-center">
                          <Users className="h-5 w-5 text-gray-600" />
                        </div>
                        <div>
                          <div className="flex items-center space-x-2">
                            <h3 className="font-medium text-gray-900">
                              {userData.firstName} {userData.lastName}
                            </h3>
                            {getRoleBadge(userData.role)}
                            {!userData.isActive && (
                              <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-100 text-red-800">
                                Inactive
                              </span>
                            )}
                          </div>
                          <p className="text-sm text-gray-600">{userData.email}</p>
                          <p className="text-xs text-gray-500">
                            Created: {new Date(userData.createdAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => handleEditUser(userData)}
                          className="flex items-center space-x-1"
                        >
                          <Edit className="h-3 w-3" />
                          <span>Edit</span>
                        </Button>

                        {/* Password change button - show for all users except other super admins */}
                        {!(userData.role === 'SUPER_ADMIN' && userData.id !== user.id) && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleChangePassword(userData)}
                            className="flex items-center space-x-1 text-blue-600 hover:text-blue-700"
                          >
                            <Key className="h-3 w-3" />
                            <span>Password</span>
                          </Button>
                        )}

                        {userData.id !== user.id && userData.role !== 'SUPER_ADMIN' && (
                          <Button
                            variant="outline"
                            size="sm"
                            onClick={() => handleDeleteUser(userData.id, userData.email)}
                            className="flex items-center space-x-1 text-red-600 hover:text-red-700"
                          >
                            <Trash2 className="h-3 w-3" />
                            <span>Delete</span>
                          </Button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card.Content>
          </Card>
        </div>
      )}

      {activeTab === 'system' && (
        <div className="space-y-6">
          <Card>
            <Card.Header>
              <h3 className="text-lg font-semibold text-gray-900">System Information</h3>
            </Card.Header>
            <Card.Content>
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Application Version</label>
                    <p className="text-sm text-gray-900">1.0.0</p>
                  </div>
                  <div>
                    <label className="block text-sm font-medium text-gray-700">Environment</label>
                    <p className="text-sm text-gray-900">Development</p>
                  </div>
                </div>
                <div className="pt-4 border-t border-gray-200">
                  <p className="text-sm text-gray-600">
                    More system settings will be available in future updates.
                  </p>
                </div>
              </div>
            </Card.Content>
          </Card>
        </div>
      )}

      {/* Create User Modal */}
      <Modal
        isOpen={isCreateModalOpen}
        onClose={() => {
          setIsCreateModalOpen(false);
          createForm.reset();
        }}
        title="Create New Admin User"
      >
        <form onSubmit={createForm.handleSubmit(handleCreateUser)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              placeholder="Enter first name"
              {...createForm.register('firstName')}
              error={createForm.formState.errors.firstName?.message}
            />
            <Input
              label="Last Name"
              placeholder="Enter last name"
              {...createForm.register('lastName')}
              error={createForm.formState.errors.lastName?.message}
            />
          </div>
          
          <Input
            label="Email"
            type="email"
            placeholder="Enter email address"
            {...createForm.register('email')}
            error={createForm.formState.errors.email?.message}
          />
          
          <Input
            label="Password"
            type="password"
            placeholder="Enter password"
            {...createForm.register('password')}
            error={createForm.formState.errors.password?.message}
          />

          {/* Hidden role field - always ADMIN */}
          <input type="hidden" {...createForm.register('role')} value="ADMIN" />

          <div className="bg-blue-50 border border-blue-200 rounded-md p-3">
            <p className="text-sm text-blue-800">
              <strong>Note:</strong> New users will be created with Admin role and can manage website content.
            </p>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsCreateModalOpen(false);
                createForm.reset();
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={createUserMutation.isPending}
            >
              Create User
            </Button>
          </div>
        </form>
      </Modal>

      {/* Edit User Modal */}
      <Modal
        isOpen={isEditModalOpen}
        onClose={() => {
          setIsEditModalOpen(false);
          setEditingUser(null);
          editForm.reset();
        }}
        title="Edit User"
      >
        <form onSubmit={editForm.handleSubmit(handleUpdateUser)} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <Input
              label="First Name"
              placeholder="Enter first name"
              {...editForm.register('firstName')}
              error={editForm.formState.errors.firstName?.message}
            />
            <Input
              label="Last Name"
              placeholder="Enter last name"
              {...editForm.register('lastName')}
              error={editForm.formState.errors.lastName?.message}
            />
          </div>
          
          {/* Only show role selector for non-SUPER_ADMIN users */}
          {editingUser?.role !== 'SUPER_ADMIN' && (
            <Select
              label="Role"
              {...editForm.register('role')}
              error={editForm.formState.errors.role?.message}
            >
              <option value="USER">User</option>
              <option value="ADMIN">Admin</option>
            </Select>
          )}

          {editingUser?.role === 'SUPER_ADMIN' && (
            <div className="bg-red-50 border border-red-200 rounded-md p-3">
              <p className="text-sm text-red-800">
                <strong>Super Admin:</strong> Role cannot be changed for security reasons.
              </p>
            </div>
          )}

          <div className="flex items-center">
            <input
              type="checkbox"
              id="isActive"
              {...editForm.register('isActive')}
              className="h-4 w-4 text-blue-600 focus:ring-blue-500 border-gray-300 rounded"
              disabled={editingUser?.id === user.id}
            />
            <label htmlFor="isActive" className="ml-2 block text-sm text-gray-900">
              Active Account
            </label>
          </div>

          <div className="flex justify-end space-x-3 pt-4">
            <Button
              type="button"
              variant="outline"
              onClick={() => {
                setIsEditModalOpen(false);
                setEditingUser(null);
                editForm.reset();
              }}
            >
              Cancel
            </Button>
            <Button
              type="submit"
              loading={updateUserMutation.isPending}
            >
              Update User
            </Button>
          </div>
        </form>
      </Modal>

      {/* Password Change Modal */}
      <PasswordChangeModal
        isOpen={isPasswordModalOpen}
        onClose={handleClosePasswordModal}
        user={passwordChangeUser}
        isCurrentUser={passwordChangeUser?.id === user?.id}
      />
    </div>
  );
}
