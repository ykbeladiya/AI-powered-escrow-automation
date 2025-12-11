# Deployment Guide

## Prerequisites

1. **AWS CLI** configured with credentials
2. **Node.js 18+** and **pnpm** installed
3. **AWS CDK CLI**: `npm install -g aws-cdk@latest`

## Step 1: Install Dependencies

```bash
# Install infrastructure dependencies
cd infrastructure
pnpm install

# Install Lambda function dependencies
cd lambda/document-processor
pnpm install
cd ../..
```

## Step 2: Build Lambda Function

```bash
cd lambda/document-processor
pnpm run build
cd ../..
```

This compiles the TypeScript Lambda code to JavaScript.

## Step 3: Bootstrap CDK (First Time Only)

If this is your first time using CDK in this AWS account/region:

```bash
pnpm cdk bootstrap
```

## Step 4: Synthesize CloudFormation Template

To see what will be created:

```bash
pnpm synth
```

## Step 5: Deploy Infrastructure

```bash
pnpm deploy
```

This will create:
- S3 bucket for documents
- Lambda function (document-processor)
- SQS queue (ai-extraction-queue)
- CloudWatch log group
- IAM roles and permissions
- S3 event notification

## Step 6: Update Backend Configuration

After deployment, update your backend `.env` file with the S3 bucket name:

```env
AWS_S3_BUCKET=<bucket-name-from-cdk-output>
```

## Testing

1. Upload a document to the S3 bucket in the `documents/` prefix
2. Check CloudWatch logs: `/aws/lambda/document-processor`
3. Check the SQS queue for messages

## Troubleshooting

### Lambda Timeout
Increase timeout in `cdk-stack.ts`:
```typescript
timeout: cdk.Duration.minutes(10),
```

### Textract Not Available
Set `USE_TEXTRACT: 'false'` in the Lambda environment variables to use Tesseract only.

### Build Errors
Make sure all dependencies are installed:
```bash
cd lambda/document-processor
pnpm install
pnpm run build
```

## Cleanup

To destroy all resources:

```bash
pnpm cdk destroy
```

