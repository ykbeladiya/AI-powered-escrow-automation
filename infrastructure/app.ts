#!/usr/bin/env node
import 'source-map-support/register';
import * as cdk from 'aws-cdk-lib';
import { EscrowInfrastructureStack } from './cdk-stack';

const app = new cdk.App();

new EscrowInfrastructureStack(app, 'EscrowInfrastructureStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || 'us-east-1',
  },
  description: 'Infrastructure for Escrow AI Platform - S3, Lambda, SQS',
});

