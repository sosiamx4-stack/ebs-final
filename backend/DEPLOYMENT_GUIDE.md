# Ethiopian EBIMS Society API - Production Deployment Guide

This guide covers deploying the Ethiopian EBIMS Society API to various cloud providers including AWS, Google Cloud, Azure, and DigitalOcean.

## 🚀 Quick Start - Local Production Test

Before deploying to the cloud, test the production build locally:

```bash
# 1. Copy production environment file
cp .env.production .env

# 2. Update .env with your values
# Edit DATABASE_URL, JWT_SECRET, SMTP settings, etc.

# 3. Start production containers
docker-compose -f docker-compose.prod.yml up -d

# 4. Run database migrations and seeding
docker exec ethiopian-EBIMS-api-prod npx prisma db push
docker exec ethiopian-EBIMS-api-prod npx prisma db seed

# 5. Test the API
curl http://localhost:3001/health
```

## ☁️ Cloud Deployment Options

### 1. AWS Deployment (Recommended)

#### Prerequisites

- AWS CLI installed and configured
- Docker installed
- AWS account with appropriate permissions

#### Option A: AWS ECS with Fargate (Serverless)

```bash
# 1. Create required AWS resources
aws cloudformation create-stack \
  --stack-name ethiopian-EBIMS-infrastructure \
  --template-body file://deploy/aws-cloudformation.yml \
  --capabilities CAPABILITY_IAM

# 2. Deploy using the provided script
./deploy/deploy-aws.sh
```

#### Option B: AWS EC2 with Docker

```bash
# 1. Launch EC2 instance (t3.medium or larger)
# 2. Install Docker and Docker Compose
sudo yum update -y
sudo yum install -y docker
sudo systemctl start docker
sudo usermod -a -G docker ec2-user

# 3. Clone repository and deploy
git clone <your-repo-url>
cd backend
cp .env.production .env
# Edit .env with production values
docker-compose -f docker-compose.prod.yml up -d
```

#### AWS RDS Database Setup

```bash
# Create PostgreSQL RDS instance
aws rds create-db-instance \
  --db-instance-identifier ethiopian-EBIMS-db \
  --db-instance-class db.t3.micro \
  --engine postgres \
  --engine-version 15.4 \
  --master-username postgres \
  --master-user-password YOUR_SECURE_PASSWORD \
  --allocated-storage 20 \
  --vpc-security-group-ids sg-xxxxxxxxx \
  --db-subnet-group-name your-subnet-group
```

### 2. Google Cloud Platform (GCP)

#### Cloud Run Deployment

```bash
# 1. Build and push to Google Container Registry
gcloud builds submit --tag gcr.io/YOUR_PROJECT_ID/ethiopian-EBIMS-api

# 2. Deploy to Cloud Run
gcloud run deploy ethiopian-EBIMS-api \
  --image gcr.io/YOUR_PROJECT_ID/ethiopian-EBIMS-api \
  --platform managed \
  --region us-central1 \
  --allow-unauthenticated \
  --set-env-vars NODE_ENV=production \
  --set-env-vars PORT=3001
```

#### Cloud SQL Database

```bash
# Create PostgreSQL instance
gcloud sql instances create ethiopian-EBIMS-db \
  --database-version=POSTGRES_15 \
  --tier=db-f1-micro \
  --region=us-central1
```

### 3. Microsoft Azure

#### Azure Container Instances

```bash
# 1. Create resource group
az group create --name ethiopian-EBIMS-rg --location eastus

# 2. Create container registry
az acr create --resource-group ethiopian-EBIMS-rg \
  --name ethiopianEBIMSsociety --sku Basic

# 3. Build and push image
az acr build --registry ethiopianEBIMSsociety \
  --image ethiopian-EBIMS-api:latest .

# 4. Deploy container
az container create \
  --resource-group ethiopian-EBIMS-rg \
  --name ethiopian-EBIMS-api \
  --image ethiopianEBIMSsociety.azurecr.io/ethiopian-EBIMS-api:latest \
  --cpu 1 --memory 2 \
  --ports 3001 \
  --environment-variables NODE_ENV=production
```

### 4. DigitalOcean

#### App Platform Deployment

```yaml
# .do/app.yaml
name: ethiopian-EBIMS-api
services:
  - name: api
    source_dir: /
    github:
      repo: your-username/ethiopian-EBIMS-society
      branch: main
    run_command: npm start
    environment_slug: node-js
    instance_count: 1
    instance_size_slug: basic-xxs
    env:
      - key: NODE_ENV
        value: production
      - key: DATABASE_URL
        value: ${db.DATABASE_URL}
databases:
  - name: db
    engine: PG
    version: "15"
    size: db-s-dev-database
```

```bash
# Deploy using doctl
doctl apps create --spec .do/app.yaml
```

## 🗄️ Database Setup

### PostgreSQL Configuration

For production, ensure your PostgreSQL instance has:

```sql
-- Create database
CREATE DATABASE ethiopian_EBIMS_society;

-- Create user with limited privileges
CREATE USER ethiopian_EBIMS_user WITH PASSWORD 'secure_password';
GRANT CONNECT ON DATABASE ethiopian_EBIMS_society TO ethiopian_EBIMS_user;
GRANT USAGE ON SCHEMA public TO ethiopian_EBIMS_user;
GRANT CREATE ON SCHEMA public TO ethiopian_EBIMS_user;

-- Performance optimizations
ALTER SYSTEM SET shared_buffers = '256MB';
ALTER SYSTEM SET effective_cache_size = '1GB';
ALTER SYSTEM SET maintenance_work_mem = '64MB';
SELECT pg_reload_conf();
```

### Database Migration

```bash
# Run migrations
npx prisma db push

# Seed with realistic data
npx prisma db seed

# Verify data
npx prisma studio
```

## 🔒 Security Configuration

### Environment Variables

**Required Production Variables:**

```bash
# Database
DATABASE_URL="postgresql://user:pass@host:5432/db"

# JWT (Use strong, unique secret)
JWT_SECRET="your-super-secure-jwt-secret-min-32-characters"

# Email (Configure with your SMTP provider)
SMTP_HOST="smtp.gmail.com"
SMTP_USER="your-email@gmail.com"
SMTP_PASS="your-app-password"
ADMIN_EMAIL="admin@ethiopianEBIMS.org"

# CORS
FRONTEND_URL="https://www.ethiopianEBIMS.org"
```

### SSL/TLS Configuration

#### Let's Encrypt with Certbot

```bash
# Install certbot
sudo apt-get install certbot python3-certbot-nginx

# Get certificate
sudo certbot --nginx -d api.ethiopianEBIMS.org

# Auto-renewal
sudo crontab -e
# Add: 0 12 * * * /usr/bin/certbot renew --quiet
```

### Firewall Configuration

```bash
# UFW (Ubuntu)
sudo ufw allow 22/tcp    # SSH
sudo ufw allow 80/tcp    # HTTP
sudo ufw allow 443/tcp   # HTTPS
sudo ufw enable

# AWS Security Groups
# Allow inbound: 22 (SSH), 80 (HTTP), 443 (HTTPS)
# Allow outbound: All traffic
```

## 📊 Monitoring and Logging

### Health Checks

The API includes built-in health checks:

```bash
# Health endpoint
curl https://api.ethiopianEBIMS.org/health

# Response
{
  "status": "OK",
  "timestamp": "2024-08-26T10:00:00.000Z",
  "uptime": 3600,
  "memory": {...},
  "version": "v18.17.0"
}
```

### Logging Setup

```bash
# Create log directory
mkdir -p /var/log/ethiopian-EBIMS

# Configure log rotation
sudo tee /etc/logrotate.d/ethiopian-EBIMS << EOF
/var/log/ethiopian-EBIMS/*.log {
    daily
    missingok
    rotate 52
    compress
    delaycompress
    notifempty
    create 644 nodejs nodejs
}
EOF
```

### Monitoring with PM2 (Alternative to Docker)

```bash
# Install PM2
npm install -g pm2

# Create ecosystem file
cat > ecosystem.config.js << EOF
module.exports = {
  apps: [{
    name: 'ethiopian-EBIMS-api',
    script: 'src/server.js',
    instances: 'max',
    exec_mode: 'cluster',
    env: {
      NODE_ENV: 'production',
      PORT: 3001
    },
    error_file: '/var/log/ethiopian-EBIMS/error.log',
    out_file: '/var/log/ethiopian-EBIMS/out.log',
    log_file: '/var/log/ethiopian-EBIMS/combined.log'
  }]
};
EOF

# Start application
pm2 start ecosystem.config.js
pm2 save
pm2 startup
```

## 🔄 CI/CD Pipeline

### GitHub Actions

```yaml
# .github/workflows/deploy.yml
name: Deploy to Production

on:
  push:
    branches: [main]

jobs:
  deploy:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v3

      - name: Configure AWS credentials
        uses: aws-actions/configure-aws-credentials@v2
        with:
          aws-access-key-id: ${{ secrets.AWS_ACCESS_KEY_ID }}
          aws-secret-access-key: ${{ secrets.AWS_SECRET_ACCESS_KEY }}
          aws-region: us-east-1

      - name: Deploy to AWS
        run: ./deploy/deploy-aws.sh
```

## 🧪 Testing Production Deployment

### API Testing

```bash
# Test authentication
curl -X POST https://api.ethiopianEBIMS.org/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"admin@ethiopianEBIMS.org","password":"admin123"}'

# Test protected endpoint
curl -H "Authorization: Bearer YOUR_TOKEN" \
  https://api.ethiopianEBIMS.org/api/admin/dashboard

# Test file upload
curl -X POST https://api.ethiopianEBIMS.org/api/upload/single \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -F "file=@test-image.jpg"
```

### Load Testing

```bash
# Install artillery
npm install -g artillery

# Create load test
cat > load-test.yml << EOF
config:
  target: 'https://api.ethiopianEBIMS.org'
  phases:
    - duration: 60
      arrivalRate: 10
scenarios:
  - name: "API Health Check"
    requests:
      - get:
          url: "/health"
EOF

# Run load test
artillery run load-test.yml
```

## 🔧 Troubleshooting

### Common Issues

1. **Database Connection Issues**

   ```bash
   # Check database connectivity
   npx prisma db pull

   # Verify environment variables
   echo $DATABASE_URL
   ```

2. **Memory Issues**

   ```bash
   # Monitor memory usage
   docker stats

   # Increase container memory
   # Update docker-compose.prod.yml memory limits
   ```

3. **SSL Certificate Issues**

   ```bash
   # Check certificate status
   sudo certbot certificates

   # Renew certificate
   sudo certbot renew
   ```

### Performance Optimization

```bash
# Enable Node.js production optimizations
export NODE_ENV=production
export NODE_OPTIONS="--max-old-space-size=1024"

# Database connection pooling
# Update DATABASE_URL with connection pool settings
DATABASE_URL="postgresql://user:pass@host:5432/db?connection_limit=10&pool_timeout=20"
```

## 📞 Support

For deployment support:

- Email: admin@ethiopianEBIMS.org
- Documentation: Check API_DOCUMENTATION.md
- Issues: Create GitHub issue with deployment logs

---

**🎉 Your Ethiopian EBIMS Society API is now production-ready and can be deployed to any cloud provider!**
