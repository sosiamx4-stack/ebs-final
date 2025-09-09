# Ethiopian EBIMS Society Backend API

A comprehensive backend API for the Ethiopian EBIMS Society website built with Node.js, Express, Prisma, and PostgreSQL.

## Features

- **Authentication & Authorization**: JWT-based auth with role-based access control
- **Content Management**: Full CRUD operations for all website content
- **File Upload**: Image processing and document management
- **Database**: PostgreSQL with Prisma ORM
- **API Documentation**: Swagger/OpenAPI documentation
- **Docker Support**: Containerized development environment
- **Security**: Rate limiting, CORS, helmet, input validation

## Tech Stack

- **Runtime**: Node.js 18+
- **Framework**: Express.js
- **Database**: PostgreSQL
- **ORM**: Prisma
- **Authentication**: JWT
- **File Upload**: Multer + Sharp
- **Documentation**: Swagger
- **Containerization**: Docker & Docker Compose

## Quick Start

### Prerequisites

- Node.js 18+
- Docker & Docker Compose
- Git

### Installation

1. **Clone the repository**

   ```bash
   git clone <repository-url>
   cd backend
   ```

2. **Install dependencies**

   ```bash
   npm install
   ```

3. **Environment setup**

   ```bash
   cp .env.example .env
   # Edit .env with your configuration
   ```

4. **Start with Docker (Recommended)**

   ```bash
   docker-compose up -d
   ```

   This will start:

   - PostgreSQL database on port 5432
   - Backend API on port 3001
   - pgAdmin on port 5050

5. **Or start manually**
   ```bash
   # Start PostgreSQL separately
   npm run db:generate
   npm run db:push
   npm run db:seed
   npm run dev
   ```

## API Endpoints

### Authentication

- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - Login user
- `GET /api/auth/me` - Get current user
- `PUT /api/auth/updatedetails` - Update user details
- `PUT /api/auth/updatepassword` - Update password

### Home Page

- `GET /api/home` - Get home page content
- `PUT /api/home/content` - Update home content (Admin)
- `GET /api/home/events` - Get upcoming events
- `POST /api/home/events` - Create event (Admin)
- `PUT /api/home/events/:id` - Update event (Admin)
- `DELETE /api/home/events/:id` - Delete event (Admin)

### Quick Links

- `GET /api/home/quick-links` - Get quick links
- `POST /api/home/quick-links` - Create quick link (Admin)
- `PUT /api/home/quick-links/:id` - Update quick link (Admin)
- `DELETE /api/home/quick-links/:id` - Delete quick link (Admin)

## Database Schema

The database includes the following main entities:

- **Users**: Authentication and user management
- **HomePageContent**: Banner, videos, and intro content
- **Events**: Event management with upcoming/past status
- **NewsArticles**: News posts with rich content
- **EventArchives**: Historical events
- **MagazineIssues**: PDF magazine publications
- **ResearchPapers**: Academic research with citations
- **WebinarRecords**: Webinar links and information
- **MembershipTypes**: Different membership tiers
- **Partners**: Partnership organizations with tiers
- **AffiliatingOrganizations**: Affiliated organizations
- **ContactInfo**: Contact details and social links
- **ContactMessages**: Contact form submissions
- **QuickLinks**: Navigation quick links

## Development

### Database Operations

```bash
# Generate Prisma client
npm run db:generate

# Push schema changes to database
npm run db:push

# Run migrations
npm run db:migrate

# Seed database with sample data
npm run db:seed

# Open Prisma Studio
npm run db:studio
```

### Running Tests

```bash
npm test
npm run test:watch
```

### API Documentation

When running in development mode, API documentation is available at:

- http://localhost:3001/api-docs

### Database Management

pgAdmin is available at:

- http://localhost:5050
- Email: admin@ethiopianEBIMS.org
- Password: admin123

## Environment Variables

Key environment variables (see `.env.example`):

```env
DATABASE_URL="postgresql://username:password@localhost:5432/ethiopian_EBIMS_society"
JWT_SECRET="your-secret-key"
JWT_EXPIRES_IN="7d"
PORT=3001
NODE_ENV="development"
FRONTEND_URL="http://localhost:3000"
```

## File Upload

The API supports file uploads for:

- Images (JPEG, PNG, GIF, WebP, SVG)
- Documents (PDF, DOC, DOCX)

Images are automatically processed into multiple sizes:

- Thumbnail (150x150)
- Small (300x300)
- Medium (600x600)

## Security Features

- JWT authentication
- Role-based authorization
- Rate limiting
- CORS protection
- Helmet security headers
- Input validation
- File upload restrictions

## Default Admin Accounts

After seeding the database with realistic data:

**Super Admin:**

- Email: admin@ethiopianEBIMS.org
- Password: admin123
- Role: SUPER_ADMIN

**Admin Editor:**

- Email: editor@ethiopianEBIMS.org
- Password: editor123
- Role: ADMIN

**⚠️ Change these passwords in production!**

## Realistic Seed Data

The database is seeded with comprehensive, realistic data including:

### Content

- ✅ **3 News Articles** - Real Ethiopian EBIMS industry news
- ✅ **4 Upcoming Events** - EBIMS workshops and conferences
- ✅ **5 Governing Body Members** - Realistic Ethiopian names and roles
- ✅ **3 Membership Types** - Professional, Student, and Corporate
- ✅ **2 Research Papers** - Academic EBIMS research
- ✅ **2 Magazine Issues** - Quarterly publications
- ✅ **3 Webinar Records** - Training sessions

### Organizations

- ✅ **5 Partners** - Including Autodesk, Bentley, Trimble
- ✅ **3 Partnership Tiers** - Platinum, Gold, Silver
- ✅ **3 Affiliating Organizations** - Government and academic institutions
- ✅ **3 Affiliating Tiers** - Strategic, Academic, Industry

### Configuration

- ✅ **Realistic Contact Info** - Ethiopian address and social media
- ✅ **Professional Content** - Industry-appropriate descriptions
- ✅ **Working URLs** - Real YouTube videos and form links

## Production Deployment

The API is **production-ready** and can be deployed to any cloud provider:

### Quick Deploy Options

- ✅ **AWS ECS/Fargate** - Use `./deploy/deploy-aws.sh`
- ✅ **Google Cloud Run** - Container-ready
- ✅ **Azure Container Instances** - Docker support
- ✅ **DigitalOcean App Platform** - One-click deploy
- ✅ **Any VPS** - Docker Compose production config

### Production Features

- ✅ **Multi-stage Docker builds** - Optimized production images
- ✅ **Nginx reverse proxy** - SSL termination and caching
- ✅ **Health checks** - Container and application monitoring
- ✅ **Security hardening** - Non-root user, minimal attack surface
- ✅ **Environment-based config** - Secure secrets management
- ✅ **Database migrations** - Automated schema management

### Deployment Guide

See `DEPLOYMENT_GUIDE.md` for detailed instructions on:

- Cloud provider setup (AWS, GCP, Azure, DigitalOcean)
- SSL certificate configuration
- Database setup and optimization
- Monitoring and logging
- CI/CD pipeline setup

## Contributing

1. Fork the repository
2. Create a feature branch
3. Make your changes
4. Add tests
5. Submit a pull request

## License

MIT License - see LICENSE file for details.
