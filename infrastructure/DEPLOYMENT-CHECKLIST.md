# Production Deployment Checklist

## Pre-Deployment

- [ ] Update all SSM parameters with production values
- [ ] Generate secure JWT secret (use `openssl rand -base64 32`)
- [ ] Set up PostgreSQL database (RDS or external)
- [ ] Configure AWS credentials with appropriate permissions
- [ ] Review and update security groups
- [ ] Set up domain name and SSL certificate
- [ ] Configure DNS records

## Backend Deployment

- [ ] Build Docker image: `cd infrastructure/docker && ./build-and-push.sh`
- [ ] Verify ECR repository exists
- [ ] Deploy ECS stack: `cdk deploy EcsStack`
- [ ] Verify ECS service is running
- [ ] Check CloudWatch logs for errors
- [ ] Test health endpoint: `GET /health`
- [ ] Verify auto-scaling configuration

## Frontend Deployment

- [ ] Build static files: `cd infrastructure/frontend && ./build-and-deploy.sh`
- [ ] Verify `out` directory exists with files
- [ ] Deploy frontend stack: `cdk deploy FrontendStack`
- [ ] Wait for CloudFront distribution to deploy
- [ ] Test frontend URL
- [ ] Verify API calls work from frontend

## Infrastructure

- [ ] Deploy SSM parameters: `cdk deploy SsmParametersStack`
- [ ] Update parameter values in AWS Console
- [ ] Deploy infrastructure stack: `cdk deploy EscrowInfrastructureStack`
- [ ] Verify S3 bucket, Lambda, and SQS queue

## Post-Deployment

- [ ] Test login functionality
- [ ] Test document upload
- [ ] Verify S3 document storage
- [ ] Test Lambda document processing
- [ ] Check SQS message processing
- [ ] Monitor CloudWatch metrics
- [ ] Set up CloudWatch alarms
- [ ] Configure backup strategy
- [ ] Document production URLs and endpoints

## Security

- [ ] Enable WAF on CloudFront
- [ ] Configure security groups properly
- [ ] Review IAM roles and policies
- [ ] Enable CloudTrail logging
- [ ] Set up VPC flow logs
- [ ] Enable S3 bucket encryption
- [ ] Enable RDS encryption (if using RDS)

## Monitoring

- [ ] Set up CloudWatch dashboards
- [ ] Configure alarms for:
  - ECS service health
  - Lambda errors
  - SQS queue depth
  - API response times
  - Error rates

## Rollback Plan

- [ ] Document rollback procedure
- [ ] Keep previous Docker image tags
- [ ] Test rollback process in staging

