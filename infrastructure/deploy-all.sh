#!/bin/bash

# Complete Deployment Script
# Usage: ./deploy-all.sh <aws-region>

set -e

REGION=${1:-us-east-1}

echo "🚀 Starting complete deployment process..."

# Step 1: Build and push Docker image
echo "📦 Step 1: Building and pushing Docker image to ECR..."
cd docker
chmod +x build-and-push.sh
./build-and-push.sh ${REGION} escrow-backend latest
cd ..

# Step 2: Build frontend static files
echo "🏗️  Step 2: Building frontend static files..."
cd frontend
chmod +x build-and-deploy.sh
./build-and-deploy.sh
cd ..

# Step 3: Deploy SSM Parameters
echo "🔐 Step 3: Deploying SSM Parameters..."
cdk deploy SsmParametersStack --region ${REGION}

# Step 4: Deploy ECS Stack
echo "🐳 Step 4: Deploying ECS Fargate Service..."
cdk deploy EcsStack --region ${REGION}

# Step 5: Deploy Frontend Stack
echo "🌐 Step 5: Deploying Frontend (S3 + CloudFront)..."
cdk deploy FrontendStack --region ${REGION}

echo "✅ Deployment completed successfully!"
echo ""
echo "Next steps:"
echo "1. Update SSM parameters with actual values"
echo "2. Verify ECS service is running"
echo "3. Check CloudFront distribution status"
echo "4. Update DNS records to point to CloudFront"

