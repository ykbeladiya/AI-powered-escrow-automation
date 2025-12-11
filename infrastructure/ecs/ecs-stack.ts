import * as cdk from 'aws-cdk-lib';
import * as ec2 from 'aws-cdk-lib/aws-ec2';
import * as ecs from 'aws-cdk-lib/aws-ecs';
import * as ecsPatterns from 'aws-cdk-lib/aws-ecs-patterns';
import * as elbv2 from 'aws-cdk-lib/aws-elasticloadbalancingv2';
import * as logs from 'aws-cdk-lib/aws-logs';
import * as iam from 'aws-cdk-lib/aws-iam';
import * as ssm from 'aws-cdk-lib/aws-ssm';
import { Construct } from 'constructs';

export class EcsStack extends cdk.Stack {
  constructor(scope: Construct, id: string, props?: cdk.StackProps) {
    super(scope, id, props);

    const accountId = props?.env?.account || process.env.CDK_DEFAULT_ACCOUNT || '';
    const region = props?.env?.region || process.env.CDK_DEFAULT_REGION || 'us-east-1';

    // VPC
    const vpc = new ec2.Vpc(this, 'EscrowVpc', {
      maxAzs: 2,
      natGateways: 1,
    });

    // ECS Cluster
    const cluster = new ecs.Cluster(this, 'EscrowCluster', {
      vpc,
      clusterName: 'escrow-cluster',
    });

    // CloudWatch Log Group
    const logGroup = new logs.LogGroup(this, 'BackendLogGroup', {
      logGroupName: '/ecs/escrow-backend',
      retention: logs.RetentionDays.ONE_WEEK,
      removalPolicy: cdk.RemovalPolicy.RETAIN,
    });

    // Task Execution Role
    const taskExecutionRole = new iam.Role(this, 'TaskExecutionRole', {
      assumedBy: new iam.ServicePrincipal('ecs-tasks.amazonaws.com'),
      managedPolicies: [
        iam.ManagedPolicy.fromAwsManagedPolicyName('service-role/AmazonECSTaskExecutionRolePolicy'),
      ],
    });

    // Grant permissions to read from SSM Parameter Store
    taskExecutionRole.addToPolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: ['ssm:GetParameters', 'ssm:GetParameter'],
        resources: [
          `arn:aws:ssm:${region}:${accountId}:parameter/escrow/*`,
        ],
      })
    );

    // Task Role
    const taskRole = new iam.Role(this, 'TaskRole', {
      assumedBy: new iam.ServicePrincipal('ecs-tasks.amazonaws.com'),
    });

    // Grant S3, SQS, and Textract permissions
    taskRole.addToPolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
          's3:GetObject',
          's3:PutObject',
          's3:DeleteObject',
        ],
        resources: ['*'],
      })
    );

    taskRole.addToPolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
          'sqs:SendMessage',
          'sqs:ReceiveMessage',
          'sqs:DeleteMessage',
        ],
        resources: ['*'],
      })
    );

    taskRole.addToPolicy(
      new iam.PolicyStatement({
        effect: iam.Effect.ALLOW,
        actions: [
          'textract:AnalyzeDocument',
          'textract:DetectDocumentText',
        ],
        resources: ['*'],
      })
    );

    // ECR Repository (reference existing)
    const ecrRepo = ecs.ContainerImage.fromEcrRepository(
      ecs.Repository.fromRepositoryName(
        this,
        'BackendRepo',
        'escrow-backend'
      ),
      'latest'
    );

    // Fargate Service with Application Load Balancer
    const fargateService = new ecsPatterns.ApplicationLoadBalancedFargateService(
      this,
      'BackendService',
      {
        cluster,
        taskImageOptions: {
          image: ecrRepo,
          containerPort: 3000,
          environment: {
            NODE_ENV: 'production',
            PORT: '3000',
          },
          secrets: {
            DATABASE_URL: ecs.Secret.fromSsmParameter(
              ssm.StringParameter.fromStringParameterName(
                this,
                'DbUrlParam',
                '/escrow/database-url'
              )
            ),
            JWT_SECRET: ecs.Secret.fromSsmParameter(
              ssm.StringParameter.fromStringParameterName(
                this,
                'JwtSecretParam',
                '/escrow/jwt-secret'
              )
            ),
            AWS_REGION: ecs.Secret.fromSsmParameter(
              ssm.StringParameter.fromStringParameterName(
                this,
                'AwsRegionParam',
                '/escrow/aws-region'
              )
            ),
            AWS_S3_BUCKET: ecs.Secret.fromSsmParameter(
              ssm.StringParameter.fromStringParameterName(
                this,
                'S3BucketParam',
                '/escrow/s3-bucket'
              )
            ),
            AWS_ACCESS_KEY_ID: ecs.Secret.fromSsmParameter(
              ssm.StringParameter.fromStringParameterName(
                this,
                'AwsAccessKeyParam',
                '/escrow/aws-access-key-id'
              )
            ),
            AWS_SECRET_ACCESS_KEY: ecs.Secret.fromSsmParameter(
              ssm.StringParameter.fromStringParameterName(
                this,
                'AwsSecretKeyParam',
                '/escrow/aws-secret-access-key'
              )
            ),
            AI_EXTRACTION_QUEUE_URL: ecs.Secret.fromSsmParameter(
              ssm.StringParameter.fromStringParameterName(
                this,
                'SqsQueueUrlParam',
                '/escrow/sqs-queue-url'
              )
            ),
            FRONTEND_URL: ecs.Secret.fromSsmParameter(
              ssm.StringParameter.fromStringParameterName(
                this,
                'FrontendUrlParam',
                '/escrow/frontend-url'
              )
            ),
          },
          logDriver: ecs.LogDrivers.awsLogs({
            streamPrefix: 'ecs',
            logGroup,
          }),
        },
        desiredCount: 2,
        cpu: 512,
        memoryLimitMiB: 1024,
        publicLoadBalancer: true,
        healthCheckGracePeriod: cdk.Duration.seconds(60),
      }
    );

    // Auto Scaling
    const scalableTarget = fargateService.service.autoScaleTaskCount({
      minCapacity: 2,
      maxCapacity: 10,
    });

    scalableTarget.scaleOnCpuUtilization('CpuScaling', {
      targetUtilizationPercent: 70,
      scaleInCooldown: cdk.Duration.seconds(60),
      scaleOutCooldown: cdk.Duration.seconds(60),
    });

    scalableTarget.scaleOnMemoryUtilization('MemoryScaling', {
      targetUtilizationPercent: 80,
      scaleInCooldown: cdk.Duration.seconds(60),
      scaleOutCooldown: cdk.Duration.seconds(60),
    });

    // Health check configuration
    fargateService.targetGroup.configureHealthCheck({
      path: '/health',
      interval: cdk.Duration.seconds(30),
      timeout: cdk.Duration.seconds(5),
      healthyThresholdCount: 2,
      unhealthyThresholdCount: 3,
    });

    // Outputs
    new cdk.CfnOutput(this, 'LoadBalancerDNS', {
      value: fargateService.loadBalancer.loadBalancerDnsName,
      description: 'DNS name of the load balancer',
    });

    new cdk.CfnOutput(this, 'ServiceName', {
      value: fargateService.service.serviceName,
      description: 'Name of the ECS service',
    });
  }
}

