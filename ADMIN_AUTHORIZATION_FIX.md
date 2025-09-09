# Admin Authorization Fix

## Issue

Admin users with role `ADMIN` were getting 403 errors when trying to access the admin dashboard because the backend was only allowing `SUPER_ADMIN` access to all admin routes.

## Root Cause

The admin routes were using a blanket authorization middleware:

```javascript
router.use(authorize("SUPER_ADMIN")); // Only allowed super admins
```

This prevented regular `ADMIN` users from accessing any admin functionality, including the dashboard.

## Solution ✅

### Backend Changes

Restructured the authorization to be route-specific:

#### Routes Available to Both ADMIN and SUPER_ADMIN:

- `GET /api/admin/dashboard` - Admin dashboard stats
- `GET /api/admin/health` - System health check
- `GET /api/admin/test` - Test route

#### Routes Restricted to SUPER_ADMIN Only:

- `GET /api/admin/users` - List all users
- `POST /api/admin/users` - Create new user
- `PUT /api/admin/users/:id` - Update user
- `DELETE /api/admin/users/:id` - Delete user
- `PUT /api/admin/users/:id/password` - Change user password

### Frontend Behavior (Already Correct)

The frontend was already properly handling role-based access:

#### For ADMIN Users:

- ✅ Can access admin dashboard
- ✅ Can manage content (home, about, media, membership)
- ✅ Can change their own password
- ❌ Cannot access Settings (user management)
- ❌ Cannot see Settings menu item

#### For SUPER_ADMIN Users:

- ✅ Can access everything ADMIN can access
- ✅ Can access Settings (user management)
- ✅ Can create, edit, delete users
- ✅ Can change other users' passwords
- ✅ Can see Settings menu item

## Authorization Matrix

| Feature                  | ADMIN | SUPER_ADMIN |
| ------------------------ | ----- | ----------- |
| Dashboard                | ✅    | ✅          |
| Content Management       | ✅    | ✅          |
| Change Own Password      | ✅    | ✅          |
| User Management          | ❌    | ✅          |
| Change Others' Passwords | ❌    | ✅          |
| Settings Menu            | ❌    | ✅          |

## Code Changes

### Backend Route Structure:

```javascript
// Apply authentication to all routes
router.use(protect);

// Dashboard - accessible by both roles
router.get(
  "/dashboard",
  authorize("ADMIN", "SUPER_ADMIN"),
  async (req, res, next) => {
    // Dashboard logic
  }
);

// User management - super admin only
router.get("/users", authorize("SUPER_ADMIN"), async (req, res, next) => {
  // User management logic
});
```

### Frontend Navigation Logic:

```javascript
const getNavigation = (userRole) => {
  const baseNavigation = [
    { name: "Dashboard", href: "/admin", icon: BarChart3 },
    { name: "Home Page", href: "/admin/home", icon: Home },
    // ... other content management routes
  ];

  // Only show Settings for Super Admins
  if (userRole === "SUPER_ADMIN") {
    baseNavigation.push({
      name: "Settings",
      href: "/admin/settings",
      icon: Settings,
    });
  }

  return baseNavigation;
};
```

## Testing

### Test Scenarios:

1. ✅ ADMIN user can access `/admin` dashboard
2. ✅ ADMIN user can access content management pages
3. ✅ ADMIN user cannot access `/admin/settings`
4. ✅ ADMIN user cannot see Settings menu item
5. ✅ SUPER_ADMIN user can access all pages
6. ✅ SUPER_ADMIN user can see Settings menu item

### API Testing:

```bash
# Test with ADMIN token
curl -H "Authorization: Bearer <admin_token>" http://localhost:5000/api/admin/dashboard
# Should return 200 OK

curl -H "Authorization: Bearer <admin_token>" http://localhost:5000/api/admin/users
# Should return 403 Forbidden

# Test with SUPER_ADMIN token
curl -H "Authorization: Bearer <super_admin_token>" http://localhost:5000/api/admin/dashboard
# Should return 200 OK

curl -H "Authorization: Bearer <super_admin_token>" http://localhost:5000/api/admin/users
# Should return 200 OK
```

## Security Benefits

1. **Principle of Least Privilege**: ADMIN users only get access to what they need
2. **Clear Separation**: User management is restricted to super admins
3. **Flexible Authorization**: Easy to add new routes with appropriate permissions
4. **Consistent Frontend**: UI automatically adapts based on user role

## Default User Roles

- **admin@ethiopianEBIMS.org** - SUPER_ADMIN (full access)
- **editor@ethiopianEBIMS.org** - ADMIN (limited access)

Regular ADMIN users can now successfully log in and access the admin dashboard while being appropriately restricted from user management functions.
