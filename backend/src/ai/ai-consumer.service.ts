import { Injectable, Logger, OnModuleInit } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { SqsMessageHandler, SqsService } from '@ssut/nestjs-sqs';
import { PrismaService } from '../prisma/prisma.service';
import { DocumentStatus } from '@prisma/client';

interface ExtractedFields {
  buyerName?: string;
  sellerName?: string;
  propertyAddress?: string;
  contractAmount?: string;
  closingDate?: string;
}

interface SQSMessage {
  s3Key: string;
  s3Bucket: string;
  extractedFields: ExtractedFields;
  timestamp: string;
}

@Injectable()
export class AiConsumerService implements OnModuleInit {
  private readonly logger = new Logger(AiConsumerService.name);

  constructor(
    private readonly prisma: PrismaService,
    private readonly configService: ConfigService,
    private readonly sqsService: SqsService,
  ) {}

  async onModuleInit() {
    this.logger.log('AiConsumerService initialized and ready to consume messages');
  }

  @SqsMessageHandler('ai-extraction-queue', false)
  async handleMessage(message: AWS.SQS.Message) {
    this.logger.log(`Received message from SQS: ${message.MessageId}`);

    try {
      // Parse the message body
      // SQS message body can be a string or already parsed JSON
      let messageBody: SQSMessage;
      if (typeof message.Body === 'string') {
        try {
          messageBody = JSON.parse(message.Body);
        } catch (e) {
          // If parsing fails, try to parse as nested JSON (SNS wrapped)
          const parsed = JSON.parse(message.Body);
          messageBody = typeof parsed.Message === 'string' 
            ? JSON.parse(parsed.Message) 
            : parsed;
        }
      } else {
        messageBody = message.Body as any;
      }
      
      this.logger.log(`Processing message for S3 key: ${messageBody.s3Key}`);
      this.logger.debug(`Message body: ${JSON.stringify(messageBody, null, 2)}`);

      // Extract fields from the message
      const extractedFields = messageBody.extractedFields;
      const s3Key = messageBody.s3Key;

      // Find the document by S3 key (filename in our case)
      // The s3Key format is: documents/escrow/{escrowId}/{filename}
      // We need to extract the filename to match with our database
      const filename = s3Key.split('/').pop() || s3Key;

      this.logger.log(`Looking up document with filename: ${filename}`);

      // Find the document in the database
      const document = await this.prisma.document.findFirst({
        where: {
          filename: {
            contains: filename,
          },
        },
        include: {
          escrowTransaction: true,
        },
      });

      if (!document) {
        this.logger.warn(`Document not found for filename: ${filename}`);
        return;
      }

      this.logger.log(`Found document: ${document.id} for escrow: ${document.escrowTransactionId}`);

      // Update the document status to PROCESSED
      await this.prisma.document.update({
        where: { id: document.id },
        data: {
          status: DocumentStatus.PROCESSED,
        },
      });

      // Create or update AI extraction record
      const aiExtraction = await this.prisma.aiExtraction.create({
        data: {
          documentId: document.id,
          extractionType: 'contract_fields',
          extractedData: extractedFields as any,
          confidence: 0.85, // Default confidence, can be enhanced
          model: this.configService.get<string>('AI_MODEL') || 'textract',
        },
      });

      this.logger.log(`Created AI extraction record: ${aiExtraction.id}`);

      // Update escrow transaction with extracted data if available
      const updateData: any = {};

      if (extractedFields.buyerName || extractedFields.sellerName) {
        // Update parties if names are extracted
        if (extractedFields.buyerName) {
          await this.updateOrCreateParty(
            document.escrowTransactionId,
            extractedFields.buyerName,
            'BUYER',
          );
        }

        if (extractedFields.sellerName) {
          await this.updateOrCreateParty(
            document.escrowTransactionId,
            extractedFields.sellerName,
            'SELLER',
          );
        }
      }

      // Update escrow amount if extracted
      if (extractedFields.contractAmount) {
        const amountValue = parseFloat(
          extractedFields.contractAmount.replace(/[^0-9.]/g, ''),
        );
        if (!isNaN(amountValue) && amountValue > 0) {
          updateData.amount = amountValue;
        }
      }

      if (Object.keys(updateData).length > 0) {
        await this.prisma.escrowTransaction.update({
          where: { id: document.escrowTransactionId },
          data: updateData,
        });

        this.logger.log(`Updated escrow transaction: ${document.escrowTransactionId}`);
      }

      this.logger.log(
        `Successfully processed message for document: ${document.id}`,
      );
    } catch (error) {
      this.logger.error(
        `Error processing SQS message: ${error.message}`,
        error.stack,
      );
      // Re-throw to trigger DLQ if configured
      throw error;
    }
  }

  /**
   * Updates or creates a party for the escrow transaction
   */
  private async updateOrCreateParty(
    escrowTransactionId: string,
    name: string,
    role: 'BUYER' | 'SELLER',
  ) {
    const existingParty = await this.prisma.party.findFirst({
      where: {
        escrowTransactionId,
        role,
      },
    });

    if (existingParty) {
      await this.prisma.party.update({
        where: { id: existingParty.id },
        data: { name },
      });
      this.logger.log(`Updated party: ${existingParty.id} with name: ${name}`);
    } else {
      await this.prisma.party.create({
        data: {
          escrowTransactionId,
          name,
          role,
          email: '', // Can be extracted later if available
        },
      });
      this.logger.log(`Created new party: ${name} (${role})`);
    }
  }
}

