# Document Processor Lambda Function

This Lambda function processes documents uploaded to S3 and extracts structured data using AI.

## Features

- Triggers on S3 ObjectCreated events for `documents/` prefix
- Downloads files from S3
- Extracts text using AWS Textract or Tesseract OCR
- Extracts structured fields (buyer, seller, address, amount, date)
- Sends results to SQS queue
- CloudWatch logging

## Building

```bash
pnpm install
pnpm run build
```

This will compile TypeScript to JavaScript in the `dist/` directory.

## Local Testing

You can test the function locally using the AWS SAM CLI or by creating a test event:

```json
{
  "Records": [
    {
      "s3": {
        "bucket": {
          "name": "test-bucket"
        },
        "object": {
          "key": "documents/test-document.pdf"
        }
      }
    }
  ]
}
```

## Environment Variables

- `AI_EXTRACTION_QUEUE_URL` - SQS queue URL (set by CDK)
- `AWS_REGION` - AWS region (set by CDK)
- `USE_TEXTRACT` - Use AWS Textract if 'true', Tesseract if 'false'

## Dependencies

- `@aws-sdk/client-s3` - S3 operations
- `@aws-sdk/client-textract` - AWS Textract
- `@aws-sdk/client-sqs` - SQS operations
- `tesseract.js` - Open-source OCR (fallback)
- `aws-lambda` - Lambda types

