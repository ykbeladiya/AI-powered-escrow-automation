# Escrow AI Platform - AWS Infrastructure

This directory contains AWS CDK infrastructure code for the Escrow AI Platform, including:

- S3 bucket for document storage
- Lambda function for document processing
- SQS queue for AI extraction results
- CloudWatch logs for monitoring

## Lambda Function: Document Processor

The `document-processor` Lambda function:

1. **Triggers** on S3 `ObjectCreated` events for files in the `documents/` prefix
2. **Downloads** the uploaded file from S3
3. **Extracts text** using:
   - AWS Textract (primary, if available)
   - Tesseract OCR (fallback or if Textract is disabled)
4. **Extracts structured fields**:
   - Buyer name
   - Seller name
   - Property address
   - Contract amount
   - Closing date
5. **Sends** extracted JSON to SQS queue `ai-extraction-queue`
6. **Logs** all operations to CloudWatch

## Prerequisites

- AWS CLI configured with appropriate credentials
- Node.js 18+ and pnpm installed
- AWS CDK CLI installed: `npm install -g aws-cdk`

## Setup

1. **Install dependencies**:
   ```bash
   cd infrastructure
   pnpm install
   cd lambda/document-processor
   pnpm install
   cd ../..
   ```

2. **Build the Lambda function**:
   ```bash
   cd lambda/document-processor
   pnpm run build
   cd ../..
   ```

3. **Bootstrap CDK** (first time only):
   ```bash
   pnpm cdk bootstrap
   ```

4. **Deploy infrastructure**:
   ```bash
   pnpm deploy
   ```

## Configuration

### Environment Variables

The Lambda function uses these environment variables:

- `AI_EXTRACTION_QUEUE_URL` - Automatically set by CDK
- `AWS_REGION` - Automatically set by CDK
- `USE_TEXTRACT` - Set to `'true'` to use AWS Textract, `'false'` for Tesseract only

### IAM Permissions

The Lambda function has permissions for:
- Read access to the S3 documents bucket
- Send messages to the SQS queue
- Analyze documents with AWS Textract
- Write logs to CloudWatch

## Testing

1. Upload a document to the S3 bucket in the `documents/` prefix
2. Check CloudWatch logs: `/aws/lambda/document-processor`
3. Check the SQS queue for extracted data messages

## Structure

```
infrastructure/
  ├── lambda/
  │   └── document-processor/
  │       ├── index.ts          # Lambda handler
  │       ├── package.json       # Lambda dependencies
  │       └── tsconfig.json     # TypeScript config
  ├── cdk-stack.ts              # CDK stack definition
  ├── app.ts                    # CDK app entry point
  ├── package.json              # CDK dependencies
  └── tsconfig.json             # TypeScript config
```

## Field Extraction Patterns

The Lambda function uses regex patterns to extract:

- **Buyer Name**: Looks for "Buyer:", "Purchaser:" patterns
- **Seller Name**: Looks for "Seller:", "Vendor:" patterns
- **Property Address**: Matches street addresses with zip codes
- **Contract Amount**: Extracts dollar amounts (largest amount found)
- **Closing Date**: Matches date patterns (MM/DD/YYYY, etc.)

## Monitoring

- **CloudWatch Logs**: `/aws/lambda/document-processor`
- **SQS Queue**: `ai-extraction-queue`
- **Dead Letter Queue**: `ai-extraction-queue-dlq` (for failed messages)

## Troubleshooting

1. **Lambda timeout**: Increase memory/timeout in `cdk-stack.ts`
2. **Textract errors**: Set `USE_TEXTRACT=false` to use Tesseract only
3. **SQS errors**: Check queue permissions and URL
4. **S3 access errors**: Verify bucket permissions in IAM role

