# Production Deployment Guide

This guide covers deploying the Escrow AI Platform to production using AWS services.

## Architecture

- **Backend**: NestJS API running on ECS Fargate
- **Frontend**: Next.js static site on S3 + CloudFront
- **Database**: PostgreSQL (RDS or external)
- **Storage**: S3 for documents
- **Queue**: SQS for AI processing
- **Compute**: Lambda for document processing
- **Configuration**: SSM Parameter Store

## Prerequisites

1. AWS CLI configured with appropriate credentials
2. Docker installed and running
3. Node.js 18+ and pnpm installed
4. AWS CDK CLI installed: `npm install -g aws-cdk@latest`
5. PostgreSQL database (RDS or external)

## Deployment Steps

### 1. Set Up SSM Parameters

First, update the SSM parameters with your actual values:

```bash
aws ssm put-parameter \
  --name "/escrow/database-url" \
  --value "postgresql://user:password@host:5432/escrow_db" \
  --type "SecureString" \
  --overwrite

aws ssm put-parameter \
  --name "/escrow/jwt-secret" \
  --value "your-secure-random-jwt-secret" \
  --type "SecureString" \
  --overwrite

# ... repeat for other parameters
```

Or use the CDK stack:

```bash
cd infrastructure
pnpm install
pnpm cdk deploy SsmParametersStack
```

Then update the parameter values in AWS Console.

### 2. Build and Push Docker Image

```bash
cd infrastructure/docker
chmod +x build-and-push.sh
./build-and-push.sh us-east-1 escrow-backend latest
```

This will:
- Build the Docker image
- Create ECR repository if needed
- Tag and push to ECR

### 3. Build Frontend Static Files

```bash
cd infrastructure/frontend
chmod +x build-and-deploy.sh
./build-and-deploy.sh
```

This builds the Next.js app for static export.

### 4. Deploy Infrastructure

```bash
cd infrastructure

# Bootstrap CDK (first time only)
pnpm cdk bootstrap

# Deploy all stacks
pnpm cdk deploy --all

# Or deploy individually
pnpm cdk deploy SsmParametersStack
pnpm cdk deploy EcsStack
pnpm cdk deploy FrontendStack
pnpm cdk deploy EscrowInfrastructureStack
```

### 5. Update Environment Variables

After deployment, update SSM parameters with production values:

- Database URL
- JWT Secret (use a strong random string)
- AWS credentials
- SQS queue URL
- Frontend URL (CloudFront domain)

## Configuration

### Backend Environment Variables (via SSM)

- `/escrow/database-url` - PostgreSQL connection string
- `/escrow/jwt-secret` - JWT signing secret
- `/escrow/aws-region` - AWS region
- `/escrow/s3-bucket` - S3 bucket name
- `/escrow/aws-access-key-id` - AWS access key
- `/escrow/aws-secret-access-key` - AWS secret key
- `/escrow/sqs-queue-url` - SQS queue URL
- `/escrow/frontend-url` - Frontend URL for CORS

### Frontend Environment Variables

Create `.env.production` in the frontend directory:

```env
NEXT_PUBLIC_API_URL=https://your-alb-dns-name.us-east-1.elb.amazonaws.com
NODE_ENV=production
```

## Monitoring

### CloudWatch Logs

- Backend logs: `/ecs/escrow-backend`
- Lambda logs: `/aws/lambda/document-processor`

### Health Checks

- Backend: `GET /health` endpoint
- ALB health check configured on `/health`

## Auto Scaling

ECS service auto-scales based on:
- CPU utilization (target: 70%)
- Memory utilization (target: 80%)
- Min: 2 tasks, Max: 10 tasks

## Cost Optimization

- Use Fargate Spot for non-production
- Configure CloudFront caching
- Use S3 lifecycle policies for old documents
- Monitor and adjust auto-scaling thresholds

## Troubleshooting

### ECS Tasks Not Starting

1. Check CloudWatch logs
2. Verify SSM parameters are accessible
3. Check task execution role permissions
4. Verify ECR image exists

### Frontend Not Loading

1. Check S3 bucket deployment
2. Verify CloudFront distribution status
3. Check CloudFront cache invalidation
4. Verify CORS settings on backend

### Database Connection Issues

1. Verify security group allows ECS tasks
2. Check database URL in SSM
3. Verify database is accessible from VPC

## Cleanup

To destroy all resources:

```bash
cd infrastructure
pnpm cdk destroy --all
```

**Warning**: This will delete all resources including S3 buckets and databases.

