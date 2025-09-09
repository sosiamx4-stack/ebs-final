# Admin Login Credentials

## Default Admin Accounts

After running the database seed (`npx prisma db seed`), the following admin accounts are available:

### Super Admin Account

- **Email**: `admin@ethiopianEBIMS.org`
- **Password**: `admin123`
- **Role**: SUPER_ADMIN
- **Name**: Dawit Tekle

### Admin Account

- **Email**: `editor@ethiopianEBIMS.org`
- **Password**: `editor123`
- **Role**: ADMIN
- **Name**: Meron Haile

## Login Instructions

1. **Frontend Login Page**: Navigate to `/auth/login`
2. **Enter Credentials**: Use one of the admin accounts above
3. **Access Dashboard**: After successful login, you'll be redirected to `/admin`

## Security Notes

⚠️ **Important**: These are default credentials for development and testing purposes.

### For Production Deployment:

1. **Change default passwords** immediately after first login
2. **Create new admin accounts** with strong passwords
3. **Disable or delete** the default accounts
4. **Use environment variables** for any default credentials

### Password Requirements:

- Minimum 6 characters (enforced by backend validation)
- Recommended: Use strong passwords with mixed case, numbers, and symbols

## Backend Authentication

The backend uses:

- **JWT tokens** for session management (7-day expiry)
- **bcrypt** for password hashing
- **Role-based access control** (SUPER_ADMIN, ADMIN, USER)
- **Account activation** status checking

## API Endpoints

- `POST /api/auth/login` - User login
- `POST /api/auth/register` - User registration
- `GET /api/auth/me` - Get current user info
- `PUT /api/auth/updatedetails` - Update user profile
- `PUT /api/auth/updatepassword` - Change password

## Troubleshooting

### Login Issues:

1. **Invalid credentials**: Check email and password spelling
2. **Account deactivated**: Ensure user account is active in database
3. **Backend connection**: Verify API URL in frontend environment
4. **CORS errors**: Check backend CORS configuration

### Database Issues:

1. **No admin users**: Run `npx prisma db seed` to create default accounts
2. **Database not found**: Run `npx prisma db push` to create database schema
3. **Connection errors**: Check DATABASE_URL in backend environment

## Development vs Production

### Development:

- Use default credentials for quick testing
- Backend typically runs on `http://localhost:5000`
- Frontend typically runs on `http://localhost:3000`

### Production:

- Change all default passwords
- Use HTTPS for all connections
- Set strong JWT secrets
- Configure proper CORS origins
- Use environment variables for sensitive data
