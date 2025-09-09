# Footer Management System

## Overview

The footer management system allows administrators to edit footer content from one central location in the admin panel, and the changes automatically apply to all pages across the website.

## Features ✅

### 1. Centralized Footer Management

- **Admin Interface**: Edit footer content from `/admin/footer`
- **Real-time Updates**: Changes apply immediately to all pages
- **Consistent Branding**: Ensures uniform footer across the entire website

### 2. Manageable Content Sections

#### Company Information:

- Company name
- Company description
- Logo (uses company name initials)

#### Quick Links:

- Dynamic navigation links
- Add/remove links as needed
- Custom link names and URLs

#### Social Media Links:

- Dynamic platform support (Facebook, Twitter, X, LinkedIn, Instagram, Telegram, YouTube, TikTok, etc.)
- Add/remove social links as needed
- Custom platform names and URLs
- Automatic icon display for supported platforms

#### Footer Text & Legal:

- Copyright text
- Privacy policy URL
- Terms of service URL

## Database Schema

### FooterContent Model:

```sql
CREATE TABLE "footer_content" (
  "id" TEXT NOT NULL,
  "companyName" TEXT NOT NULL DEFAULT 'Ethiopian EBIMS Society',
  "companyDescription" TEXT NOT NULL DEFAULT '...',
  "quickLinks" TEXT NOT NULL DEFAULT '[]', -- JSON array
  "socialLinks" TEXT NOT NULL DEFAULT '[]', -- JSON array
  "copyrightText" TEXT NOT NULL DEFAULT '© 2024 Ethiopian EBIMS Society...',
  "privacyPolicyUrl" TEXT NOT NULL DEFAULT '/privacy',
  "termsOfServiceUrl" TEXT NOT NULL DEFAULT '/terms',
  "isActive" BOOLEAN NOT NULL DEFAULT true,
  "createdAt" TIMESTAMP(3) NOT NULL DEFAULT CURRENT_TIMESTAMP,
  "updatedAt" TIMESTAMP(3) NOT NULL,
  CONSTRAINT "footer_content_pkey" PRIMARY KEY ("id")
);
```

## API Endpoints

### Get Footer Content

```
GET /api/footer
Access: Public
Response: {
  "success": true,
  "data": {
    "companyName": "Ethiopian EBIMS Society",
    "companyDescription": "...",
    "quickLinks": [
      {"name": "About Us", "href": "/about"},
      {"name": "Contact", "href": "/contact"}
    ],
    "socialLinks": [
      {"platform": "Facebook", "url": "https://facebook.com/..."},
      {"platform": "Twitter", "url": "https://twitter.com/..."},
      {"platform": "X", "url": "https://x.com/..."}
    ],
    "copyrightText": "© 2024 Ethiopian EBIMS Society...",
    "privacyPolicyUrl": "/privacy",
    "termsOfServiceUrl": "/terms"
  }
}
```

### Update Footer Content

```
PUT /api/footer
Access: Private (Admin and Super Admin)
Body: {
  "companyName": "New Company Name",
  "companyDescription": "New description...",
  "quickLinks": [
    {"name": "About", "href": "/about"},
    {"name": "Services", "href": "/services"}
  ],
  "socialLinks": [
    {"platform": "Facebook", "url": "https://facebook.com/newpage"},
    {"platform": "X", "url": "https://x.com/newhandle"},
    {"platform": "LinkedIn", "url": "https://linkedin.com/company/new"},
    {"platform": "YouTube", "url": "https://youtube.com/channel/new"}
  ],
  "copyrightText": "© 2024 New Company. All rights reserved.",
  "privacyPolicyUrl": "/privacy-policy",
  "termsOfServiceUrl": "/terms-conditions"
}
```

## Admin Interface Usage

### Accessing Footer Management:

1. Log in to admin panel
2. Navigate to "Footer" in the sidebar
3. Edit content in the form
4. Click "Save Footer Content"

### Content Sections:

#### Company Information:

- **Company Name**: Displayed in footer header
- **Description**: Brief company description below the name

#### Quick Links:

- **Add Links**: Click "Add Link" button
- **Remove Links**: Click trash icon (minimum 1 link required)
- **Link Format**: Name (display text) and href (URL path)

#### Social Media:

- **Add Links**: Click "Add Social Link" button
- **Remove Links**: Click trash icon (minimum 1 link required)
- **Smart Icon Mapping**: Platform names automatically get appropriate icons
- **URL Format**: Full URLs (https://...)
- **Flexible Support**: Not limited to specific platforms

#### Platform Name & Icon Mapping:

- **Facebook** (facebook, fb) → Facebook icon
- **Twitter** (twitter) → Twitter icon
- **X** (x, x.com) → X icon
- **LinkedIn** (linkedin, linked in) → LinkedIn icon
- **Instagram** (instagram, insta) → Instagram icon
- **Telegram** (telegram, tg) → Send icon
- **YouTube** (youtube, yt) → Mail icon
- **TikTok** (tiktok, tik tok) → Mail icon
- **WhatsApp** (whatsapp, whats app) → Phone icon
- **Other platforms** → Mail icon (fallback)

#### Footer Text:

- **Copyright**: Bottom footer text
- **Legal Links**: Privacy policy and terms of service URLs

## Frontend Integration

### Automatic Updates:

- Footer component fetches content from API
- Uses React Query for caching and real-time updates
- Fallback to default content if API fails

### Responsive Design:

- Mobile-friendly layout
- Adaptive grid system
- Touch-friendly social icons

## Permission System

### Access Levels:

- **ADMIN**: Can edit footer content
- **SUPER_ADMIN**: Can edit footer content
- **USER**: Cannot access admin interface

### Security Features:

- Input validation and sanitization
- JSON format validation for links
- XSS protection
- CSRF protection

## Default Content

### Initial Setup:

When no footer content exists, the system creates default content:

```json
{
  "companyName": "Ethiopian EBIMS Society",
  "companyDescription": "Advancing the Ethiopian construction industry through Building Information Modeling. We bring innovation, collaboration, and excellence to every project.",
  "quickLinks": [
    { "name": "About Us", "href": "/about" },
    { "name": "Media", "href": "/media" },
    { "name": "Membership", "href": "/membership" },
    { "name": "Collaborators", "href": "/collaborators" },
    { "name": "Contact", "href": "/contact" }
  ],
  "socialLinks": [
    { "platform": "Facebook", "url": "#" },
    { "platform": "Twitter", "url": "#" },
    { "platform": "X", "url": "#" },
    { "platform": "LinkedIn", "url": "#" },
    { "platform": "Instagram", "url": "#" },
    { "platform": "Telegram", "url": "#" }
  ],
  "copyrightText": "© 2024 Ethiopian EBIMS Society. All rights reserved.",
  "privacyPolicyUrl": "/privacy",
  "termsOfServiceUrl": "/terms"
}
```

## Troubleshooting

### Common Issues:

1. **Footer not updating**:

   - Check browser cache (hard refresh)
   - Verify admin permissions
   - Check API connectivity

2. **Social links not working**:

   - Ensure full URLs (https://...)
   - Check for typos in URLs
   - Verify social platform URLs are valid

3. **Quick links broken**:

   - Check href format (should start with /)
   - Verify target pages exist
   - Ensure proper JSON format

4. **Permission errors**:
   - Verify user has ADMIN or SUPER_ADMIN role
   - Check authentication token
   - Confirm API endpoint permissions

## Best Practices

### Content Guidelines:

- Keep company description under 200 characters
- Use relative URLs for internal links (/about)
- Use absolute URLs for external links (https://...)
- Test all links after updating

### Performance:

- Footer content is cached for 10 minutes
- Minimal API calls with React Query
- Optimized for fast loading

### SEO Considerations:

- Include relevant internal links
- Use descriptive link text
- Maintain consistent branding
- Include contact information

## Migration

### Database Migration:

```bash
cd backend
npx prisma db push
```

### Existing Sites:

- Footer content will use defaults initially
- Admin can update content through interface
- No manual database changes needed
