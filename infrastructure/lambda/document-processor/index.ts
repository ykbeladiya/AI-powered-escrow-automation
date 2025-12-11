import { S3Event, S3EventRecord } from 'aws-lambda';
import { S3Client, GetObjectCommand } from '@aws-sdk/client-s3';
import { TextractClient, AnalyzeDocumentCommand } from '@aws-sdk/client-textract';
import { SQSClient, SendMessageCommand } from '@aws-sdk/client-sqs';
import * as Tesseract from 'tesseract.js';

const s3Client = new S3Client({ region: process.env.AWS_REGION || 'us-east-1' });
const textractClient = new TextractClient({ region: process.env.AWS_REGION || 'us-east-1' });
const sqsClient = new SQSClient({ region: process.env.AWS_REGION || 'us-east-1' });

const SQS_QUEUE_URL = process.env.AI_EXTRACTION_QUEUE_URL || '';
const USE_TEXTRACT = process.env.USE_TEXTRACT === 'true';

interface ExtractedFields {
  buyerName?: string;
  sellerName?: string;
  propertyAddress?: string;
  contractAmount?: string;
  closingDate?: string;
}

/**
 * Downloads a file from S3
 */
async function downloadFromS3(bucket: string, key: string): Promise<Buffer> {
  console.log(`Downloading file from S3: ${bucket}/${key}`);
  
  const command = new GetObjectCommand({
    Bucket: bucket,
    Key: key,
  });

  const response = await s3Client.send(command);
  
  if (!response.Body) {
    throw new Error('No file body returned from S3');
  }

  const chunks: Uint8Array[] = [];
  const stream = response.Body as any;

  for await (const chunk of stream) {
    chunks.push(chunk);
  }

  return Buffer.concat(chunks);
}

/**
 * Extracts text using AWS Textract
 */
async function extractTextWithTextract(fileBuffer: Buffer): Promise<string> {
  console.log('Extracting text using AWS Textract');
  
  try {
    const command = new AnalyzeDocumentCommand({
      Document: {
        Bytes: fileBuffer,
      },
      FeatureTypes: ['FORMS', 'TABLES'],
    });

    const response = await textractClient.send(command);
    
    if (!response.Blocks) {
      return '';
    }

    // Extract text from Textract blocks
    const textBlocks = response.Blocks
      .filter(block => block.BlockType === 'LINE' || block.BlockType === 'WORD')
      .map(block => block.Text)
      .filter(text => text !== undefined) as string[];

    return textBlocks.join(' ');
  } catch (error) {
    console.error('Textract extraction failed:', error);
    throw error;
  }
}

/**
 * Extracts text using Tesseract OCR
 */
async function extractTextWithTesseract(fileBuffer: Buffer): Promise<string> {
  console.log('Extracting text using Tesseract OCR');
  
  try {
    const result = await Tesseract.recognize(fileBuffer, 'eng', {
      logger: (m) => {
        if (m.status === 'recognizing text') {
          console.log(`Progress: ${Math.round(m.progress * 100)}%`);
        }
      },
    });

    return result.data.text;
  } catch (error) {
    console.error('Tesseract extraction failed:', error);
    throw error;
  }
}

/**
 * Extracts structured fields from extracted text
 */
function extractFields(text: string): ExtractedFields {
  console.log('Extracting fields from text');
  
  const fields: ExtractedFields = {};
  const lowerText = text.toLowerCase();

  // Extract buyer name (look for patterns like "Buyer:", "Purchaser:", etc.)
  const buyerPatterns = [
    /buyer[:\s]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i,
    /purchaser[:\s]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i,
    /buyer\s+name[:\s]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i,
  ];
  
  for (const pattern of buyerPatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      fields.buyerName = match[1].trim();
      break;
    }
  }

  // Extract seller name
  const sellerPatterns = [
    /seller[:\s]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i,
    /vendor[:\s]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i,
    /seller\s+name[:\s]+([A-Z][a-z]+(?:\s+[A-Z][a-z]+)+)/i,
  ];
  
  for (const pattern of sellerPatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      fields.sellerName = match[1].trim();
      break;
    }
  }

  // Extract property address
  const addressPatterns = [
    /property\s+address[:\s]+([0-9]+\s+[A-Za-z0-9\s,]+(?:street|st|avenue|ave|road|rd|drive|dr|boulevard|blvd|lane|ln|way|circle|cir)[\s,]+[A-Za-z\s,]+(?:[A-Z]{2})?\s+[0-9]{5})/i,
    /address[:\s]+([0-9]+\s+[A-Za-z0-9\s,]+(?:street|st|avenue|ave|road|rd|drive|dr|boulevard|blvd|lane|ln|way|circle|cir)[\s,]+[A-Za-z\s,]+(?:[A-Z]{2})?\s+[0-9]{5})/i,
    /([0-9]+\s+[A-Za-z0-9\s,]+(?:street|st|avenue|ave|road|rd|drive|dr|boulevard|blvd|lane|ln|way|circle|cir)[\s,]+[A-Za-z\s,]+(?:[A-Z]{2})?\s+[0-9]{5})/i,
  ];
  
  for (const pattern of addressPatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      fields.propertyAddress = match[1].trim();
      break;
    }
  }

  // Extract contract amount
  const amountPatterns = [
    /contract\s+amount[:\s]+\$?([0-9,]+(?:\.[0-9]{2})?)/i,
    /purchase\s+price[:\s]+\$?([0-9,]+(?:\.[0-9]{2})?)/i,
    /amount[:\s]+\$?([0-9,]+(?:\.[0-9]{2})?)/i,
    /\$([0-9,]+(?:\.[0-9]{2})?)/g,
  ];
  
  for (const pattern of amountPatterns) {
    const matches = text.match(pattern);
    if (matches) {
      // Get the largest amount (likely the contract amount)
      const amounts = matches
        .map(m => m.replace(/[^0-9.]/g, ''))
        .map(a => parseFloat(a))
        .filter(a => !isNaN(a));
      
      if (amounts.length > 0) {
        const maxAmount = Math.max(...amounts);
        if (maxAmount > 1000) { // Filter out small amounts
          fields.contractAmount = `$${maxAmount.toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
          break;
        }
      }
    }
  }

  // Extract closing date
  const datePatterns = [
    /closing\s+date[:\s]+([0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{2,4})/i,
    /closing[:\s]+([0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{2,4})/i,
    /settlement\s+date[:\s]+([0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{2,4})/i,
    /([0-9]{1,2}[\/\-][0-9]{1,2}[\/\-][0-9]{2,4})/g,
  ];
  
  for (const pattern of datePatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      fields.closingDate = match[1].trim();
      break;
    }
  }

  return fields;
}

/**
 * Sends extracted data to SQS queue
 */
async function sendToSQS(
  s3Key: string,
  s3Bucket: string,
  extractedFields: ExtractedFields,
): Promise<void> {
  console.log(`Sending extracted data to SQS: ${SQS_QUEUE_URL}`);
  
  if (!SQS_QUEUE_URL) {
    throw new Error('AI_EXTRACTION_QUEUE_URL environment variable is not set');
  }

  const message = {
    s3Key,
    s3Bucket,
    extractedFields,
    timestamp: new Date().toISOString(),
  };

  const command = new SendMessageCommand({
    QueueUrl: SQS_QUEUE_URL,
    MessageBody: JSON.stringify(message),
    MessageAttributes: {
      s3Key: {
        DataType: 'String',
        StringValue: s3Key,
      },
      s3Bucket: {
        DataType: 'String',
        StringValue: s3Bucket,
      },
    },
  });

  await sqsClient.send(command);
  console.log('Message sent to SQS successfully');
}

/**
 * Main Lambda handler
 */
export const handler = async (event: S3Event): Promise<void> => {
  console.log('Lambda triggered by S3 event:', JSON.stringify(event, null, 2));

  try {
    for (const record of event.Records) {
      const bucket = record.s3.bucket.name;
      const key = decodeURIComponent(record.s3.object.key.replace(/\+/g, ' '));

      // Only process files in the documents/ prefix
      if (!key.startsWith('documents/')) {
        console.log(`Skipping file ${key} - not in documents/ prefix`);
        continue;
      }

      console.log(`Processing file: ${bucket}/${key}`);

      // Download file from S3
      const fileBuffer = await downloadFromS3(bucket, key);

      // Extract text using Textract or Tesseract
      let extractedText: string;
      
      if (USE_TEXTRACT) {
        try {
          extractedText = await extractTextWithTextract(fileBuffer);
        } catch (error) {
          console.warn('Textract failed, falling back to Tesseract:', error);
          extractedText = await extractTextWithTesseract(fileBuffer);
        }
      } else {
        extractedText = await extractTextWithTesseract(fileBuffer);
      }

      console.log(`Extracted text length: ${extractedText.length} characters`);

      // Extract structured fields
      const extractedFields = extractFields(extractedText);
      console.log('Extracted fields:', JSON.stringify(extractedFields, null, 2));

      // Send to SQS queue
      await sendToSQS(key, bucket, extractedFields);

      console.log(`Successfully processed file: ${key}`);
    }
  } catch (error) {
    console.error('Error processing S3 event:', error);
    throw error;
  }
};

