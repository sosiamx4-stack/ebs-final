# Ethiopian EBIMS Society API Documentation

## Overview

This is the complete API documentation for the Ethiopian EBIMS Society backend. The API provides endpoints for managing all website content including home page, about us, media, membership, collaborators, and contact information.

## Base URL

- **Development**: `http://localhost:3001/api`
- **Production**: `https://api.ethiopianEBIMS.org/api`

## Authentication

The API uses JWT (JSON Web Tokens) for authentication. Include the token in the Authorization header:

```
Authorization: Bearer <your-jwt-token>
```

### User Roles

- **USER**: Regular user (default)
- **ADMIN**: Administrator with content management permissions
- **SUPER_ADMIN**: Super administrator with full system access

## API Endpoints

### Authentication (`/api/auth`)

#### Register User

```http
POST /api/auth/register
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123",
  "firstName": "John",
  "lastName": "Doe"
}
```

#### Login

```http
POST /api/auth/login
Content-Type: application/json

{
  "email": "user@example.com",
  "password": "password123"
}
```

#### Get Current User

```http
GET /api/auth/me
Authorization: Bearer <token>
```

### Home Page (`/api/home`)

#### Get Home Content

```http
GET /api/home
```

**Response:**

```json
{
  "success": true,
  "data": {
    "content": {
      "bannerHeadline": "Welcome to Ethiopian EBIMS Society",
      "bannerIntro": "We bring building information modeling to Ethiopia...",
      "introVideoUrl": "https://youtube.com/watch?v=...",
      "EBIMSVideoUrl": "https://youtube.com/watch?v=..."
    },
    "upcomingEvents": [...],
    "quickLinks": [...],
    "contactInfo": {...}
  }
}
```

#### Update Home Content (Admin)

```http
PUT /api/home/content
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "bannerHeadline": "Welcome to Ethiopian EBIMS Society",
  "bannerIntro": "We bring building information modeling to Ethiopia...",
  "introVideoUrl": "https://youtube.com/watch?v=example1",
  "introVideoCaption": "Learn about our mission",
  "EBIMSVideoUrl": "https://youtube.com/watch?v=example2",
  "EBIMSVideoCaption": "Understand EBIMS in 1 minute"
}
```

#### Events Management

```http
# Get upcoming events
GET /api/home/events?limit=3

# Create event (Admin)
POST /api/home/events
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "title": "EBIMS Workshop",
  "description": "Learn EBIMS fundamentals",
  "date": "2024-09-15T09:00:00Z",
  "imageUrl": "https://example.com/image.jpg"
}

# Update event (Admin)
PUT /api/home/events/{id}
Authorization: Bearer <admin-token>

# Delete event (Admin)
DELETE /api/home/events/{id}
Authorization: Bearer <admin-token>
```

### About Us (`/api/about`)

#### Get About Content

```http
GET /api/about
```

#### Update About Content (Admin)

```http
PUT /api/about/content
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "storyHeadline": "Our Story",
  "storyContent": "The Ethiopian EBIMS Society was founded...",
  "visionContent": "To be the leading organization...",
  "missionContent": "To advance the Ethiopian construction industry...",
  "EBIMSDescription": "Building Information Modeling (EBIMS) is...",
  "EBIMSLearnMoreUrl": "https://youtube.com/watch?v=learn-more"
}
```

#### Governing Body Management

```http
# Get governing body members
GET /api/about/governing-body

# Create member (Admin)
POST /api/about/governing-body
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "name": "Dr. John Smith",
  "role": "President",
  "bio": "Dr. Smith has over 20 years of experience...",
  "photoUrl": "https://example.com/photo.jpg",
  "displayOrder": 1
}

# Update member (Admin)
PUT /api/about/governing-body/{id}
Authorization: Bearer <admin-token>

# Delete member (Admin)
DELETE /api/about/governing-body/{id}
Authorization: Bearer <admin-token>

# Reorder members (Admin)
PUT /api/about/governing-body/reorder
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "memberIds": ["id1", "id2", "id3"]
}
```

### Media (`/api/media`)

#### Get All Media Content

```http
GET /api/media?type=news&page=1&limit=10
```

#### News Articles

```http
# Get news articles
GET /api/media/news?page=1&limit=10&search=EBIMS

# Get single article
GET /api/media/news/{id}

# Create article (Admin)
POST /api/media/news
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "title": "New EBIMS Standards Released",
  "excerpt": "The latest EBIMS standards have been published...",
  "content": "Full article content here...",
  "imageUrl": "https://example.com/image.jpg",
  "source": "Ethiopian Construction Authority",
  "citation": "ECA, 2024",
  "publishDate": "2024-08-26T10:00:00Z",
  "isPublished": true
}

# Update article (Admin)
PUT /api/media/news/{id}
Authorization: Bearer <admin-token>

# Delete article (Admin)
DELETE /api/media/news/{id}
Authorization: Bearer <admin-token>
```

#### Event Archives

```http
# Get event archives
GET /api/media/events

# Create event archive (Admin)
POST /api/media/events
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "title": "EBIMS Conference 2024",
  "description": "Annual EBIMS conference with industry leaders",
  "date": "2024-06-15T08:00:00Z",
  "imageUrl": "https://example.com/event.jpg"
}
```

#### Magazine Issues

```http
# Get magazines
GET /api/media/magazines

# Create magazine (Admin)
POST /api/media/magazines
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "title": "EBIMS Quarterly - Issue 1",
  "publishDate": "2024-03-01T00:00:00Z",
  "pdfUrl": "https://example.com/magazine.pdf",
  "coverImageUrl": "https://example.com/cover.jpg"
}
```

#### Research Papers

```http
# Get research papers
GET /api/media/research

# Create research paper (Admin)
POST /api/media/research
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "title": "EBIMS Implementation in Ethiopian Construction",
  "authors": "Dr. Jane Doe, Prof. John Smith",
  "publishDate": "2024-05-01T00:00:00Z",
  "pdfUrl": "https://example.com/research.pdf",
  "source": "Ethiopian Journal of Construction",
  "citation": "Doe, J., Smith, J. (2024). EBIMS Implementation..."
}
```

#### Webinar Records

```http
# Get webinars
GET /api/media/webinars

# Create webinar (Admin)
POST /api/media/webinars
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "title": "Introduction to EBIMS for Architects",
  "description": "A comprehensive introduction to EBIMS concepts",
  "webinarUrl": "https://zoom.us/rec/play/...",
  "date": "2024-07-10T14:00:00Z"
}
```

### Membership (`/api/membership`)

#### Get Membership Types

```http
GET /api/membership
```

#### Get Specific Membership Type

```http
GET /api/membership/type/regular
GET /api/membership/type/student
```

#### Membership Management (Admin)

```http
# Create membership type
POST /api/membership
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "name": "Professional Membership",
  "description": "For practicing professionals",
  "benefits": [
    "Access to all events",
    "Monthly newsletter",
    "Networking opportunities",
    "Professional development resources"
  ],
  "instructions": "1. Fill out the form\n2. Pay the fee\n3. Wait for approval",
  "formUrl": "https://forms.google.com/professional",
  "displayOrder": 1
}

# Update membership type
PUT /api/membership/{id}
Authorization: Bearer <admin-token>

# Delete membership type
DELETE /api/membership/{id}
Authorization: Bearer <admin-token>
```

### Collaborators (`/api/collaborators`)

#### Get All Collaborators

```http
GET /api/collaborators
```

#### Partnership Tiers

```http
# Get partnership tiers
GET /api/collaborators/partnership-tiers

# Create tier (Admin)
POST /api/collaborators/partnership-tiers
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "name": "Platinum",
  "description": "Premium partnership with maximum visibility",
  "displayStyle": "large",
  "displayOrder": 1
}
```

#### Partners

```http
# Get partners
GET /api/collaborators/partners?tierId=tier-id

# Create partner (Admin)
POST /api/collaborators/partners
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "name": "Autodesk",
  "description": "Leading EBIMS software provider",
  "logoUrl": "https://example.com/autodesk-logo.png",
  "websiteUrl": "https://autodesk.com",
  "tierId": "platinum-tier-id"
}
```

### Contact (`/api/contact`)

#### Get Contact Information

```http
GET /api/contact
```

#### Submit Contact Form

```http
POST /api/contact/submit
Content-Type: application/json

{
  "name": "John Doe",
  "email": "john@example.com",
  "organization": "ABC Construction",
  "message": "I would like to learn more about EBIMS training programs."
}
```

#### Contact Management (Admin)

```http
# Update contact info
PUT /api/contact/info
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "email": "info@ethiopianEBIMS.org",
  "phone": "+251-11-123-4567",
  "address": "Addis Ababa, Ethiopia",
  "mapEmbedCode": "<iframe src='...'></iframe>",
  "socialLinks": {
    "facebook": "https://facebook.com/ethiopianEBIMS",
    "twitter": "https://twitter.com/ethiopianEBIMS",
    "linkedin": "https://linkedin.com/company/ethiopianEBIMS"
  }
}

# Get contact messages
GET /api/contact/messages?page=1&limit=10&isRead=false

# Mark message as read
PUT /api/contact/messages/{id}/read
Authorization: Bearer <admin-token>
Content-Type: application/json

{
  "isRead": true
}

# Get contact statistics
GET /api/contact/stats
Authorization: Bearer <admin-token>
```

### File Upload (`/api/upload`)

#### Upload Single File (Admin)

```http
POST /api/upload/single
Authorization: Bearer <admin-token>
Content-Type: multipart/form-data

file: [binary data]
```

#### Upload Multiple Files (Admin)

```http
POST /api/upload/multiple
Authorization: Bearer <admin-token>
Content-Type: multipart/form-data

files: [binary data array]
```

#### File Management (Admin)

```http
# List files
GET /api/upload/list?type=images&page=1&limit=20

# Get file info
GET /api/upload/info/{filename}

# Delete file
DELETE /api/upload/{filename}

# Get upload statistics
GET /api/upload/stats
```

### Admin (`/api/admin`)

#### Dashboard Statistics (Super Admin)

```http
GET /api/admin/dashboard
Authorization: Bearer <super-admin-token>
```

#### System Health (Super Admin)

```http
GET /api/admin/health
Authorization: Bearer <super-admin-token>
```

## Error Responses

All endpoints return errors in the following format:

```json
{
  "success": false,
  "error": "Error message",
  "details": [] // Optional validation details
}
```

### Common HTTP Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request (validation errors)
- `401` - Unauthorized (authentication required)
- `403` - Forbidden (insufficient permissions)
- `404` - Not Found
- `500` - Internal Server Error

## Rate Limiting

The API implements rate limiting:

- **Development**: 100 requests per 15 minutes per IP
- **Production**: Configurable via environment variables

## File Upload Limits

- **Maximum file size**: 10MB
- **Supported formats**:
  - Images: JPEG, PNG, GIF, WebP, SVG
  - Documents: PDF, DOC, DOCX
- **Image processing**: Automatic generation of thumbnails and multiple sizes

## Pagination

List endpoints support pagination with the following query parameters:

- `page` - Page number (default: 1)
- `limit` - Items per page (default: 10, max: 100)

Response includes pagination metadata:

```json
{
  "success": true,
  "data": {
    "items": [...],
    "pagination": {
      "page": 1,
      "limit": 10,
      "total": 50,
      "pages": 5
    }
  }
}
```

## Interactive Documentation

When running in development mode, interactive API documentation is available at:

- `http://localhost:3001/api-docs`
