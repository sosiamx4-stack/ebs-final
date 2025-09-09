#!/bin/bash

# Ethiopian EBIMS Society API - Production Test Script
# This script tests the production deployment locally before cloud deployment

set -e

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m' # No Color

echo -e "${GREEN}🧪 Testing Ethiopian EBIMS Society API Production Build${NC}"
echo ""

# Check if Docker is running
if ! docker info &> /dev/null; then
    echo -e "${RED}❌ Docker is not running. Please start Docker first.${NC}"
    exit 1
fi

# Check if .env exists
if [ ! -f .env ]; then
    echo -e "${YELLOW}⚠️  No .env file found. Creating from .env.production...${NC}"
    cp .env.production .env
    echo -e "${YELLOW}📝 Please edit .env with your configuration before continuing.${NC}"
    echo "Press Enter when ready..."
    read
fi

echo -e "${BLUE}🏗️  Building production containers...${NC}"
docker-compose -f docker-compose.prod.yml build --no-cache

echo -e "${BLUE}🚀 Starting production containers...${NC}"
docker-compose -f docker-compose.prod.yml up -d

echo -e "${BLUE}⏳ Waiting for services to start...${NC}"
sleep 10

# Wait for database to be ready
echo -e "${BLUE}🗄️  Waiting for database...${NC}"
until docker exec ethiopian-EBIMS-postgres-prod pg_isready -U postgres; do
    echo "Waiting for database..."
    sleep 2
done

echo -e "${BLUE}📊 Running database migrations...${NC}"
docker exec ethiopian-EBIMS-api-prod npx prisma db push

echo -e "${BLUE}🌱 Seeding database with realistic data...${NC}"
docker exec ethiopian-EBIMS-api-prod npx prisma db seed

echo -e "${GREEN}🧪 Running API tests...${NC}"
echo ""

# Test 1: Health Check
echo -e "${YELLOW}Test 1: Health Check${NC}"
HEALTH_RESPONSE=$(curl -s http://localhost:3001/health)
if echo "$HEALTH_RESPONSE" | grep -q '"status":"OK"'; then
    echo -e "${GREEN}✅ Health check passed${NC}"
else
    echo -e "${RED}❌ Health check failed${NC}"
    echo "Response: $HEALTH_RESPONSE"
fi

# Test 2: Home Page Content
echo -e "${YELLOW}Test 2: Home Page Content${NC}"
HOME_RESPONSE=$(curl -s http://localhost:3001/api/home)
if echo "$HOME_RESPONSE" | grep -q '"success":true'; then
    echo -e "${GREEN}✅ Home page API working${NC}"
else
    echo -e "${RED}❌ Home page API failed${NC}"
fi

# Test 3: Authentication
echo -e "${YELLOW}Test 3: Authentication${NC}"
AUTH_RESPONSE=$(curl -s -X POST http://localhost:3001/api/auth/login \
    -H "Content-Type: application/json" \
    -d '{"email":"admin@ethiopianEBIMS.org","password":"admin123"}')

if echo "$AUTH_RESPONSE" | grep -q '"token"'; then
    echo -e "${GREEN}✅ Authentication working${NC}"
    TOKEN=$(echo "$AUTH_RESPONSE" | grep -o '"token":"[^"]*"' | cut -d'"' -f4)
else
    echo -e "${RED}❌ Authentication failed${NC}"
    echo "Response: $AUTH_RESPONSE"
    TOKEN=""
fi

# Test 4: Protected Endpoint (if token available)
if [ ! -z "$TOKEN" ]; then
    echo -e "${YELLOW}Test 4: Protected Endpoint${NC}"
    ADMIN_RESPONSE=$(curl -s -H "Authorization: Bearer $TOKEN" \
        http://localhost:3001/api/admin/dashboard)
    
    if echo "$ADMIN_RESPONSE" | grep -q '"success":true'; then
        echo -e "${GREEN}✅ Protected endpoints working${NC}"
    else
        echo -e "${RED}❌ Protected endpoints failed${NC}"
    fi
fi

# Test 5: Media Endpoints
echo -e "${YELLOW}Test 5: Media Endpoints${NC}"
MEDIA_RESPONSE=$(curl -s http://localhost:3001/api/media/news)
if echo "$MEDIA_RESPONSE" | grep -q '"success":true'; then
    echo -e "${GREEN}✅ Media endpoints working${NC}"
else
    echo -e "${RED}❌ Media endpoints failed${NC}"
fi

# Test 6: Membership Endpoints
echo -e "${YELLOW}Test 6: Membership Endpoints${NC}"
MEMBERSHIP_RESPONSE=$(curl -s http://localhost:3001/api/membership)
if echo "$MEMBERSHIP_RESPONSE" | grep -q '"success":true'; then
    echo -e "${GREEN}✅ Membership endpoints working${NC}"
else
    echo -e "${RED}❌ Membership endpoints failed${NC}"
fi

# Test 7: Contact Endpoints
echo -e "${YELLOW}Test 7: Contact Endpoints${NC}"
CONTACT_RESPONSE=$(curl -s http://localhost:3001/api/contact)
if echo "$CONTACT_RESPONSE" | grep -q '"success":true'; then
    echo -e "${GREEN}✅ Contact endpoints working${NC}"
else
    echo -e "${RED}❌ Contact endpoints failed${NC}"
fi

echo ""
echo -e "${GREEN}📊 Test Summary${NC}"
echo "=================================="

# Show container status
echo -e "${BLUE}🐳 Container Status:${NC}"
docker-compose -f docker-compose.prod.yml ps

echo ""
echo -e "${BLUE}📈 Resource Usage:${NC}"
docker stats --no-stream --format "table {{.Container}}\t{{.CPUPerc}}\t{{.MemUsage}}"

echo ""
echo -e "${BLUE}📝 Database Statistics:${NC}"
docker exec ethiopian-EBIMS-api-prod npx prisma db seed 2>/dev/null | grep "Created:" || echo "Database already seeded"

echo ""
echo -e "${GREEN}🎉 Production test completed!${NC}"
echo ""
echo -e "${YELLOW}📋 Next Steps:${NC}"
echo "1. Review test results above"
echo "2. Check logs: docker-compose -f docker-compose.prod.yml logs"
echo "3. Access API documentation: http://localhost:3001/api-docs"
echo "4. Test file uploads and other features manually"
echo "5. When satisfied, deploy to your cloud provider"
echo ""
echo -e "${YELLOW}🛑 To stop the test environment:${NC}"
echo "docker-compose -f docker-compose.prod.yml down"
echo ""
echo -e "${YELLOW}🚀 To deploy to AWS:${NC}"
echo "./deploy/deploy-aws.sh"
