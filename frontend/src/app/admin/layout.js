'use client';

import { usePathname } from 'next/navigation';
import { useAuth } from '@/contexts/AuthContext';
import ProtectedRoute from '@/components/auth/ProtectedRoute';
import AdminLayout from '@/components/admin/AdminLayout';
import { AlertTriangle } from 'lucide-react';

export default function AdminLayoutWrapper({ children }) {
  const pathname = usePathname();
  const { user } = useAuth();

  // Check if trying to access settings page without super admin role
  const isSettingsPage = pathname === '/admin/settings';
  const isSuperAdmin = user?.role === 'SUPER_ADMIN';

  if (isSettingsPage && !isSuperAdmin) {
    return (
      <ProtectedRoute requireAdmin={true}>
        <AdminLayout>
          <div className="flex items-center justify-center min-h-[400px]">
            <div className="text-center">
              <AlertTriangle className="h-16 w-16 text-red-500 mx-auto mb-4" />
              <h2 className="text-xl font-semibold text-gray-900 mb-2">Access Denied</h2>
              <p className="text-gray-600">Only Super Administrators can access this page.</p>
            </div>
          </div>
        </AdminLayout>
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute requireAdmin={true}>
      <AdminLayout>
        {children}
      </AdminLayout>
    </ProtectedRoute>
  );
}
