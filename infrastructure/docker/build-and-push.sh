#!/bin/bash

# ECR Build and Push Script
# Usage: ./build-and-push.sh <aws-region> <ecr-repo-name> <image-tag>

set -e

REGION=${1:-us-east-1}
REPO_NAME=${2:-escrow-backend}
IMAGE_TAG=${3:-latest}

# Get AWS account ID
AWS_ACCOUNT_ID=$(aws sts get-caller-identity --query Account --output text)

# ECR repository URL
ECR_REPO="${AWS_ACCOUNT_ID}.dkr.ecr.${REGION}.amazonaws.com/${REPO_NAME}"

echo "Building Docker image..."
docker build -t ${REPO_NAME}:${IMAGE_TAG} -f ../../backend/Dockerfile ../../backend

echo "Tagging image for ECR..."
docker tag ${REPO_NAME}:${IMAGE_TAG} ${ECR_REPO}:${IMAGE_TAG}
docker tag ${REPO_NAME}:${IMAGE_TAG} ${ECR_REPO}:latest

echo "Logging in to ECR..."
aws ecr get-login-password --region ${REGION} | docker login --username AWS --password-stdin ${ECR_REPO}

echo "Creating ECR repository if it doesn't exist..."
aws ecr describe-repositories --repository-names ${REPO_NAME} --region ${REGION} || \
  aws ecr create-repository --repository-name ${REPO_NAME} --region ${REGION} --image-scanning-configuration scanOnPush=true

echo "Pushing image to ECR..."
docker push ${ECR_REPO}:${IMAGE_TAG}
docker push ${ECR_REPO}:latest

echo "Image pushed successfully!"
echo "ECR Repository: ${ECR_REPO}"
echo "Image Tag: ${IMAGE_TAG}"

