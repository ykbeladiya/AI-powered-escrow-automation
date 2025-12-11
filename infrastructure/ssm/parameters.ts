import * as cdk from 'aws-cdk-lib';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import { Construct } from 'constructs';

export class SsmParametersStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // Database URL
    new ssm.StringParameter(this, 'DatabaseUrl', {
      parameterName: '/escrow/database-url',
      description: 'PostgreSQL database connection URL',
      stringValue: 'postgresql://user:password@host:5432/escrow_db',
      type: ssm.ParameterType.SECURE_STRING,
    });

    // JWT Secret
    new ssm.StringParameter(this, 'JwtSecret', {
      parameterName: '/escrow/jwt-secret',
      description: 'JWT secret key for authentication',
      stringValue: 'change-this-to-a-secure-random-string',
      type: ssm.ParameterType.SECURE_STRING,
    });

    // AWS Region
    new ssm.StringParameter(this, 'AwsRegion', {
      parameterName: '/escrow/aws-region',
      description: 'AWS region',
      stringValue: props?.env?.region || 'us-east-1',
    });

    // S3 Bucket
    new ssm.StringParameter(this, 'S3Bucket', {
      parameterName: '/escrow/s3-bucket',
      description: 'S3 bucket name for document storage',
      stringValue: 'escrow-documents-bucket',
    });

    // AWS Access Key ID
    new ssm.StringParameter(this, 'AwsAccessKeyId', {
      parameterName: '/escrow/aws-access-key-id',
      description: 'AWS Access Key ID',
      stringValue: 'your-access-key-id',
      type: ssm.ParameterType.SECURE_STRING,
    });

    // AWS Secret Access Key
    new ssm.StringParameter(this, 'AwsSecretAccessKey', {
      parameterName: '/escrow/aws-secret-access-key',
      description: 'AWS Secret Access Key',
      stringValue: 'your-secret-access-key',
      type: ssm.ParameterType.SECURE_STRING,
    });

    // SQS Queue URL
    new ssm.StringParameter(this, 'SqsQueueUrl', {
      parameterName: '/escrow/sqs-queue-url',
      description: 'SQS queue URL for AI extraction',
      stringValue: 'https://sqs.us-east-1.amazonaws.com/123456789012/ai-extraction-queue',
    });

    // Frontend URL
    new ssm.StringParameter(this, 'FrontendUrl', {
      parameterName: '/escrow/frontend-url',
      description: 'Frontend application URL for CORS',
      stringValue: 'https://your-domain.com',
    });
  }
}

