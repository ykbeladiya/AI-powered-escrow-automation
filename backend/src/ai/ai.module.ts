import { Module } from '@nestjs/common';
import { SqsModule } from '@ssut/nestjs-sqs';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { AiController } from './ai.controller';
import { AiService } from './ai.service';
import { AiConsumerService } from './ai-consumer.service';

@Module({
  imports: [
    SqsModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => {
        const queueName = configService.get<string>('AI_EXTRACTION_QUEUE_NAME') || 'ai-extraction-queue';
        const queueUrl = configService.get<string>('AI_EXTRACTION_QUEUE_URL') || '';
        const region = configService.get<string>('AWS_REGION') || 'us-east-1';
        const accessKeyId = configService.get<string>('AWS_ACCESS_KEY_ID');
        const secretAccessKey = configService.get<string>('AWS_SECRET_ACCESS_KEY');

        return {
          consumers: [
            {
              name: queueName,
              queueUrl: queueUrl,
              region: region,
              ...(accessKeyId && secretAccessKey && {
                sqs: {
                  credentials: {
                    accessKeyId,
                    secretAccessKey,
                  },
                },
              }),
            },
          ],
        };
      },
      inject: [ConfigService],
    }),
  ],
  controllers: [AiController],
  providers: [AiService, AiConsumerService],
  exports: [AiService, AiConsumerService],
})
export class AiModule {}

