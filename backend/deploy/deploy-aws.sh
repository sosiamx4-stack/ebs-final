#!/bin/bash

# Ethiopian EBIMS Society API - AWS Deployment Script
# This script deploys the API to AWS ECS using Fargate

set -e

# Configuration
AWS_REGION="us-east-1"
ECR_REPOSITORY="ethiopian-EBIMS-api"
ECS_CLUSTER="ethiopian-EBIMS-cluster"
ECS_SERVICE="ethiopian-EBIMS-api-service"
TASK_DEFINITION_FAMILY="ethiopian-EBIMS-api"

# Colors for output
RED='\033[0;31m'
GREEN='\033[0;32m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

echo -e "${GREEN}🚀 Starting deployment of Ethiopian EBIMS Society API to AWS...${NC}"

# Check if AWS CLI is installed
if ! command -v aws &> /dev/null; then
    echo -e "${RED}❌ AWS CLI is not installed. Please install it first.${NC}"
    exit 1
fi

# Check if Docker is running
if ! docker info &> /dev/null; then
    echo -e "${RED}❌ Docker is not running. Please start Docker first.${NC}"
    exit 1
fi

# Get AWS account ID
AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)
ECR_URI="${AWS_ACCOUNT_ID}.dkr.ecr.${AWS_REGION}.amazonaws.com/${ECR_REPOSITORY}"

echo -e "${YELLOW}📋 Deployment Configuration:${NC}"
echo "  AWS Account ID: ${AWS_ACCOUNT_ID}"
echo "  Region: ${AWS_REGION}"
echo "  ECR Repository: ${ECR_URI}"
echo "  ECS Cluster: ${ECS_CLUSTER}"
echo "  ECS Service: ${ECS_SERVICE}"
echo ""

# Step 1: Build Docker image
echo -e "${GREEN}🔨 Building Docker image...${NC}"
docker build -f Dockerfile.prod -t ${ECR_REPOSITORY}:latest .

# Step 2: Tag image for ECR
echo -e "${GREEN}🏷️  Tagging image for ECR...${NC}"
docker tag ${ECR_REPOSITORY}:latest ${ECR_URI}:latest

# Step 3: Login to ECR
echo -e "${GREEN}🔐 Logging in to ECR...${NC}"
aws ecr get-login-password --region ${AWS_REGION} | docker login --username AWS --password-stdin ${ECR_URI}

# Step 4: Create ECR repository if it doesn't exist
echo -e "${GREEN}📦 Ensuring ECR repository exists...${NC}"
aws ecr describe-repositories --repository-names ${ECR_REPOSITORY} --region ${AWS_REGION} 2>/dev/null || \
aws ecr create-repository --repository-name ${ECR_REPOSITORY} --region ${AWS_REGION}

# Step 5: Push image to ECR
echo -e "${GREEN}⬆️  Pushing image to ECR...${NC}"
docker push ${ECR_URI}:latest

# Step 6: Update task definition
echo -e "${GREEN}📝 Updating ECS task definition...${NC}"
# Replace placeholder in task definition
sed "s|YOUR_ECR_REPOSITORY_URI|${ECR_URI}|g; s|YOUR_ACCOUNT_ID|${AWS_ACCOUNT_ID}|g" \
    deploy/aws-ecs-task-definition.json > /tmp/task-definition.json

# Register new task definition
TASK_DEFINITION_ARN=$(aws ecs register-task-definition \
    --cli-input-json file:///tmp/task-definition.json \
    --region ${AWS_REGION} \
    --query 'taskDefinition.taskDefinitionArn' \
    --output text)

echo "  New task definition: ${TASK_DEFINITION_ARN}"

# Step 7: Update ECS service
echo -e "${GREEN}🔄 Updating ECS service...${NC}"
aws ecs update-service \
    --cluster ${ECS_CLUSTER} \
    --service ${ECS_SERVICE} \
    --task-definition ${TASK_DEFINITION_ARN} \
    --region ${AWS_REGION} > /dev/null

# Step 8: Wait for deployment to complete
echo -e "${GREEN}⏳ Waiting for deployment to complete...${NC}"
aws ecs wait services-stable \
    --cluster ${ECS_CLUSTER} \
    --services ${ECS_SERVICE} \
    --region ${AWS_REGION}

# Step 9: Get service status
echo -e "${GREEN}📊 Checking service status...${NC}"
SERVICE_STATUS=$(aws ecs describe-services \
    --cluster ${ECS_CLUSTER} \
    --services ${ECS_SERVICE} \
    --region ${AWS_REGION} \
    --query 'services[0].status' \
    --output text)

RUNNING_COUNT=$(aws ecs describe-services \
    --cluster ${ECS_CLUSTER} \
    --services ${ECS_SERVICE} \
    --region ${AWS_REGION} \
    --query 'services[0].runningCount' \
    --output text)

DESIRED_COUNT=$(aws ecs describe-services \
    --cluster ${ECS_CLUSTER} \
    --services ${ECS_SERVICE} \
    --region ${AWS_REGION} \
    --query 'services[0].desiredCount' \
    --output text)

echo "  Service Status: ${SERVICE_STATUS}"
echo "  Running Tasks: ${RUNNING_COUNT}/${DESIRED_COUNT}"

if [ "${SERVICE_STATUS}" = "ACTIVE" ] && [ "${RUNNING_COUNT}" = "${DESIRED_COUNT}" ]; then
    echo -e "${GREEN}✅ Deployment completed successfully!${NC}"
    echo ""
    echo -e "${GREEN}🌐 Your API is now running on AWS ECS${NC}"
    echo "  You can access it through your load balancer or API Gateway"
    echo ""
    echo -e "${YELLOW}📝 Next steps:${NC}"
    echo "  1. Update your DNS records to point to the load balancer"
    echo "  2. Configure SSL certificates"
    echo "  3. Set up monitoring and alerts"
    echo "  4. Run database migrations if needed"
else
    echo -e "${RED}❌ Deployment may have issues. Please check the ECS console.${NC}"
    exit 1
fi

# Cleanup
rm -f /tmp/task-definition.json

echo -e "${GREEN}🎉 Deployment script completed!${NC}"
