# Password Management System

## Overview

The password management system allows administrators and super administrators to manage passwords with appropriate security controls and permissions.

## Features Implemented

### 1. Self Password Change ✅

- **Who**: All admin users (ADMIN and SUPER_ADMIN)
- **Where**: Admin Settings → User Management → Password button (for own account)
- **Requirements**: Must provide current password + new password
- **Validation**: Minimum 6 characters, password confirmation

### 2. Admin Password Management ✅

- **Who**: SUPER_ADMIN only
- **Target**: Can change passwords for ADMIN and USER accounts
- **Where**: Admin Settings → User Management → Password button
- **Requirements**: Only new password (no current password needed)
- **Restrictions**: Cannot change other SUPER_ADMIN passwords

## Security Rules

### Super Admin Permissions:

- ✅ Can change their own password (requires current password)
- ✅ Can change any ADMIN user password (no current password needed)
- ✅ Can change any USER password (no current password needed)
- ❌ Cannot change other SUPER_ADMIN passwords

### Admin Permissions:

- ✅ Can change their own password (requires current password)
- ❌ Cannot change other users' passwords

### User Permissions:

- ✅ Can change their own password (requires current password)
- ❌ Cannot access admin interface

## API Endpoints

### Self Password Change

```
PUT /api/auth/updatepassword
Authorization: Bearer <token>
Body: {
  "currentPassword": "current123",
  "newPassword": "newpassword123"
}
```

### Admin Password Change

```
PUT /api/admin/users/:userId/password
Authorization: Bearer <super_admin_token>
Body: {
  "newPassword": "newpassword123"
}
```

## Frontend Components

### 1. PasswordChangeModal

- **Location**: `frontend/src/components/admin/PasswordChangeModal.js`
- **Features**:
  - Dual mode (self vs admin change)
  - Password visibility toggles
  - Form validation
  - Security warnings

### 2. Admin Settings Integration

- **Location**: `frontend/src/app/admin/settings/page.js`
- **Features**:
  - Password button for each user
  - Permission-based visibility
  - Modal integration

## Usage Instructions

### For Super Admins:

1. **Change Your Own Password (Quick Access):**

   - Click "Change Password" button in admin header (top right)
   - Enter current password and new password
   - Confirm new password and save

2. **Change Your Own Password (Settings Page):**

   - Go to Admin → Settings → User Management
   - Find your account and click "Password"
   - Enter current password and new password
   - Confirm new password and save

3. **Change Admin/User Passwords:**
   - Go to Admin → Settings → User Management
   - Find the user and click "Password"
   - Enter new password (no current password needed)
   - Confirm new password and save
   - User will need to use the new password for next login

### For Admins:

1. **Change Your Own Password (Quick Access):**

   - Click "Change Password" button in admin header (top right)
   - Enter current password and new password
   - Confirm new password and save

2. **Change Your Own Password (Settings Page):**
   - Go to Admin → Settings → User Management
   - Find your account and click "Password"
   - Enter current password and new password
   - Confirm new password and save

## Security Considerations

### Password Requirements:

- Minimum 6 characters
- No maximum length limit
- No complexity requirements (can be enhanced)

### Security Features:

- Passwords are hashed with bcrypt (10 rounds)
- Current password verification for self-changes
- Permission checks prevent unauthorized changes
- Super admin protection (cannot modify each other)

### Audit Trail:

- Password changes are logged in database `updatedAt` field
- Consider adding dedicated audit log for password changes

## Default Credentials Reminder

⚠️ **Important**: Change these default passwords immediately:

- **Super Admin**: admin@ethiopianEBIMS.org / admin123
- **Admin**: editor@ethiopianEBIMS.org / editor123

## Troubleshooting

### Common Issues:

1. **"Current password is incorrect"**

   - Verify you're entering the right current password
   - Check caps lock and keyboard layout

2. **"Cannot change other super admin passwords"**

   - This is by design for security
   - Super admins must change their own passwords

3. **"Not authorized for admin access"**

   - User doesn't have ADMIN or SUPER_ADMIN role
   - Check user permissions in database

4. **Password button not visible**
   - Check user role permissions
   - Super admins can see all password buttons except other super admins
   - Regular admins only see their own password button

## Future Enhancements

### Potential Improvements:

- Password complexity requirements
- Password history (prevent reuse)
- Password expiration policies
- Two-factor authentication
- Audit logging for password changes
- Email notifications for password changes
- Temporary passwords for new users

## Testing

### Test Scenarios:

1. Super admin changes own password
2. Super admin changes admin password
3. Super admin changes user password
4. Admin changes own password
5. Verify super admin cannot change other super admin passwords
6. Verify admin cannot change other users' passwords
