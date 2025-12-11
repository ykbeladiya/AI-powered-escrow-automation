#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { EscrowInfrastructureStack } from './cdk-stack';
import { EcsStack } from './ecs/ecs-stack';
import { FrontendStack } from './frontend/s3-cloudfront-stack';
import { SsmParametersStack } from './ssm/parameters';

const app = new cdk.App();

const env = {
  account: process.env.CDK_DEFAULT_ACCOUNT,
  region: process.env.CDK_DEFAULT_REGION || 'us-east-1',
};

// SSM Parameters Stack (deploy first)
new SsmParametersStack(app, 'SsmParametersStack', {
  env,
  description: 'SSM Parameter Store for Escrow AI Platform configuration',
});

// ECS Stack for Backend
new EcsStack(app, 'EcsStack', {
  env,
  description: 'ECS Fargate service for Escrow AI Platform backend',
});

// Frontend Stack (S3 + CloudFront)
new FrontendStack(app, 'FrontendStack', {
  env,
  description: 'S3 and CloudFront for Escrow AI Platform frontend',
});

// Original Infrastructure Stack (S3, Lambda, SQS)
new EscrowInfrastructureStack(app, 'EscrowInfrastructureStack', {
  env,
  description: 'Infrastructure for Escrow AI Platform - S3, Lambda, SQS',
});

