#!/bin/bash

# Frontend Build and Deploy Script
# Usage: ./build-and-deploy.sh

set -e

echo "Building Next.js frontend for static export..."

cd ../../frontend

# Install dependencies
echo "Installing dependencies..."
pnpm install

# Build static files
echo "Building static files for static export..."
pnpm run build:static

# Verify build output
if [ ! -d "out" ]; then
  echo "Error: Build output directory 'out' not found!"
  exit 1
fi

echo "Build completed successfully!"
echo "Static files are in the 'out' directory"
echo "Ready for S3 deployment via CDK"

