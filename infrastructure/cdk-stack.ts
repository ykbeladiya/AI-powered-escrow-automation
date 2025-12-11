import * as cdk from 'aws-cdk-lib';
import * as lambda from 'aws-cdk-lib/aws-lambda';
import * as s3 from 'aws-cdk-lib/aws-s3';
import * as sqs from 'aws-cdk-lib/aws-sqs';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as s3n from 'aws-cdk-lib/aws-s3-notifications';
import { Construct } from 'constructs';
import * as path from 'path';

export class EscrowInfrastructureStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    // S3 Bucket for documents
    const documentsBucket = new s3.Bucket(this, 'DocumentsBucket', {
      bucketName: props?.env?.account 
        ? `escrow-documents-${props.env.account}-${props.env.region}`
        : 'escrow-documents-bucket',
      versioned: true,
      encryption: s3.BucketEncryption.S3_MANAGED,
      blockPublicAccess: s3.BlockPublicAccess.BLOCK_ALL,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    // SQS Queue for AI extraction results
    const aiExtractionQueue = new sqs.Queue(this, 'AiExtractionQueue', {
      queueName: 'ai-extraction-queue',
      visibilityTimeout: cdk.Duration.minutes(5),
      retentionPeriod: cdk.Duration.days(14),
      deadLetterQueue: {
        queue: new sqs.Queue(this, 'AiExtractionDLQ', {
          queueName: 'ai-extraction-queue-dlq',
          retentionPeriod: cdk.Duration.days(14),
        }),
        maxReceiveCount: 3,
      },
    });

    // CloudWatch Log Group for Lambda
    const logGroup = new logs.LogGroup(this, 'DocumentProcessorLogGroup', {
      logGroupName: '/aws/lambda/document-processor',
      retention: logs.RetentionDays.ONE_WEEK,
      removalPolicy: cdk.RemovalPolicy.DESTROY,
    });

    // IAM Role for Lambda
    const lambdaRole = new iam.Role(this, 'DocumentProcessorRole', {
      assumedBy: new iam.ServicePrincipal('lambda.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AWSLambdaBasicExecutionRole'),
      ],
    });

    // Grant permissions to Lambda
    documentsBucket.grantRead(lambdaRole);
    aiExtractionQueue.grantSendMessages(lambdaRole);
    
    // Add Textract permissions if needed
    lambdaRole.addToPolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
          'textract:AnalyzeDocument',
          'textract:DetectDocumentText',
        ],
        resources: ['*'],
      })
    );

    // Lambda Function
    const documentProcessorFunction = new lambda.Function(this, 'DocumentProcessorFunction', {
      functionName: 'document-processor',
      runtime: lambda.Runtime.NODEJS_20_X,
      handler: 'index.handler',
      code: lambda.Code.fromAsset(
        path.join(__dirname, 'lambda/document-processor'),
        {
          bundling: {
            image: lambda.Runtime.NODEJS_20_X.bundlingImage,
            command: [
              'bash', '-c',
              [
                'cd /asset-input',
                'npm ci --production',
                'npm run build 2>/dev/null || echo "Build skipped"',
                'cp -r /asset-input/node_modules /asset-output/',
                'cp -r /asset-input/*.js /asset-output/ 2>/dev/null || true',
                'cp -r /asset-input/dist/*.js /asset-output/ 2>/dev/null || true',
                'cp -r /asset-input/*.ts /asset-output/ 2>/dev/null || true',
              ].join(' && '),
            ],
          },
        }
      ),
      timeout: cdk.Duration.minutes(5),
      memorySize: 1024,
      environment: {
        AI_EXTRACTION_QUEUE_URL: aiExtractionQueue.queueUrl,
        AWS_REGION: this.region,
        USE_TEXTRACT: 'true', // Set to 'false' to use Tesseract only
      },
      role: lambdaRole,
      logRetention: logs.RetentionDays.ONE_WEEK,
    });

    // Add S3 event notification for documents/ prefix
    documentsBucket.addEventNotification(
      s3.EventType.OBJECT_CREATED,
      new s3n.LambdaDestination(documentProcessorFunction),
      { prefix: 'documents/' }
    );

    // Outputs
    new cdk.CfnOutput(this, 'DocumentsBucketName', {
      value: documentsBucket.bucketName,
      description: 'Name of the S3 bucket for documents',
    });

    new cdk.CfnOutput(this, 'AiExtractionQueueUrl', {
      value: aiExtractionQueue.queueUrl,
      description: 'URL of the SQS queue for AI extraction results',
    });

    new cdk.CfnOutput(this, 'LambdaFunctionName', {
      value: documentProcessorFunction.functionName,
      description: 'Name of the document processor Lambda function',
    });

    new cdk.CfnOutput(this, 'LogGroupName', {
      value: logGroup.logGroupName,
      description: 'CloudWatch Log Group for Lambda function',
    });
  }
}

