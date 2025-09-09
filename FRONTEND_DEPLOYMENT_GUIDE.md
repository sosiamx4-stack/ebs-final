# Frontend Deployment Guide

## Quick Fix for Current Issues

### 1. Prisma Validation Error (FIXED)

The backend has been updated to handle `socialLinks` as both object and string formats.

### 2. Frontend Connection Issues (FIXED)

Environment configuration updated for flexible deployment.

### 3. Login Authentication (UPDATED)

Login page now includes proper email/password authentication for both dev and production.

#### For Local Development:

```bash
# In frontend directory
cp .env.example .env.local
# Edit .env.local and set:
NEXT_PUBLIC_API_URL="http://localhost:5000/api"
```

#### For Production Deployment:

```bash
# In frontend directory
cp .env.example .env.local
# Edit .env.local and set your backend URL:
NEXT_PUBLIC_API_URL="https://your-backend-domain.com/api"
```

## Environment Configuration

### Available Environment Files:

- `.env` - Default configuration (localhost backend)
- `.env.example` - Template with all options
- `.env.production` - Railway production configuration
- `.env.local` - Your specific deployment (create this)

### Priority Order (Next.js loads in this order):

1. `.env.local` (highest priority - use this for your deployment)
2. `.env.production` (if NODE_ENV=production)
3. `.env` (default)

## Common Deployment Scenarios

### 1. Vercel Deployment

```bash
# Set environment variables in Vercel dashboard:
NEXT_PUBLIC_API_URL=https://your-backend-url.com/api
NEXT_PUBLIC_USE_MOCK_DATA=false
```

### 2. Netlify Deployment

```bash
# Set environment variables in Netlify dashboard:
NEXT_PUBLIC_API_URL=https://your-backend-url.com/api
NEXT_PUBLIC_USE_MOCK_DATA=false
```

### 3. Railway Deployment

```bash
# Set environment variables in Railway dashboard:
NEXT_PUBLIC_API_URL=https://your-backend-railway-url.up.railway.app/api
NEXT_PUBLIC_USE_MOCK_DATA=false
```

### 4. Custom Server/VPS

```bash
# Create .env.local file:
NEXT_PUBLIC_API_URL=https://api.yourdomain.com/api
NEXT_PUBLIC_USE_MOCK_DATA=false
```

## Backend CORS Configuration

The backend is already configured with open CORS policy:

```javascript
app.use(
  cors({
    origin: true, // Allows all origins
    credentials: true,
  })
);
```

This allows your frontend to connect from any domain.

## Testing the Connection

1. **Check backend health:**

   ```bash
   curl https://your-backend-url.com/health
   ```

2. **Test API endpoint:**

   ```bash
   curl https://your-backend-url.com/api/contact
   ```

3. **Check frontend environment:**
   - Open browser developer tools
   - Go to Network tab
   - Look for API calls to verify the correct URL is being used

## Troubleshooting

### Frontend can't connect to backend:

1. Verify `NEXT_PUBLIC_API_URL` is correct
2. Check if backend is running and accessible
3. Verify CORS is properly configured
4. Check browser console for error messages

### Build errors:

1. Make sure all environment variables are set
2. Check that the API URL doesn't have trailing slash
3. Verify the backend is accessible during build time

### Font loading issues:

1. **Fonts not loading**: Check browser console for font loading errors
2. **Slow font loading**: The app uses Google Fonts (Geist) with proper fallbacks
3. **Font display issues**: Clear browser cache and hard refresh
4. **Production font problems**: Ensure your hosting platform allows Google Fonts
5. **Fallback fonts**: System fonts (Arial, system-ui) are used as fallbacks

### Font optimization features:

- **Font display: swap** - Shows fallback fonts immediately while loading
- **Proper fallbacks** - Uses system fonts if Google Fonts fail
- **Font preloading** - Next.js automatically optimizes font loading
- **Variable fonts** - Geist supports multiple weights in one file

## Next Steps

1. **Create your environment file:**

   ```bash
   cd frontend
   cp .env.example .env.local
   # Edit .env.local with your backend URL
   ```

2. **Test locally:**

   ```bash
   npm run dev
   ```

3. **Deploy:**
   - Set environment variables in your hosting platform
   - Deploy frontend
   - Test the connection

## Admin Authentication

### Default Credentials (Development):

- **Super Admin**: admin@ethiopianEBIMS.org / admin123
- **Admin**: editor@ethiopianEBIMS.org / editor123

### Login Process:

1. Navigate to `/auth/login`
2. Enter email and password
3. Click "Sign in to Admin Dashboard"
4. You'll be redirected to `/admin` on successful login

### Security Features:

- JWT token-based authentication
- Role-based access control
- Account activation checking
- Password hashing with bcrypt

⚠️ **Production Security**: Change default passwords immediately in production!

## Support

If you continue having issues:

1. Check the browser console for error messages
2. Verify the backend URL is accessible
3. Ensure environment variables are properly set
4. Test the API endpoints directly with curl or Postman
5. Check `ADMIN_CREDENTIALS.md` for login troubleshooting
