import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { S3Service } from './services/s3.service';
import { DocumentStatus } from '@prisma/client';

@Injectable()
export class DocumentsService {
  constructor(
    private prisma: PrismaService,
    private s3Service: S3Service,
  ) {}

  async upload(
    file: Express.Multer.File,
    escrowTransactionId: string,
    uploadedById?: string,
  ) {
    // Upload file to S3
    const { key, url } = await this.s3Service.uploadFile(
      file,
      `escrow/${escrowTransactionId}`,
    );

    // Save document metadata to database
    const document = await this.prisma.document.create({
      data: {
        filename: key,
        originalFilename: file.originalname,
        filePath: url,
        mimeType: file.mimetype,
        fileSize: file.size,
        escrowTransactionId,
        uploadedById: uploadedById || null,
        status: DocumentStatus.UPLOADED,
      },
      include: {
        escrowTransaction: {
          select: {
            id: true,
            title: true,
          },
        },
      },
    });

    return document;
  }

  async findAll(escrowTransactionId?: string) {
    const where = escrowTransactionId
      ? { escrowTransactionId }
      : undefined;

    return this.prisma.document.findMany({
      where,
      include: {
        escrowTransaction: {
          select: {
            id: true,
            title: true,
          },
        },
        _count: {
          select: {
            aiExtractions: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const document = await this.prisma.document.findUnique({
      where: { id },
      include: {
        escrowTransaction: {
          select: {
            id: true,
            title: true,
          },
        },
        aiExtractions: {
          orderBy: {
            createdAt: 'desc',
          },
        },
      },
    });

    if (!document) {
      throw new NotFoundException(`Document with ID ${id} not found`);
    }

    // Generate presigned URL for secure access
    const presignedUrl = await this.s3Service.getPresignedUrl(document.filename);

    return {
      ...document,
      presignedUrl,
    };
  }

  async remove(id: string) {
    const document = await this.prisma.document.findUnique({
      where: { id },
    });

    if (!document) {
      throw new NotFoundException(`Document with ID ${id} not found`);
    }

    // Delete from S3
    await this.s3Service.deleteFile(document.filename);

    // Delete from database
    await this.prisma.document.delete({
      where: { id },
    });

    return { message: 'Document deleted successfully', id };
  }

  async updateStatus(id: string, status: DocumentStatus) {
    return this.prisma.document.update({
      where: { id },
      data: { status },
    });
  }
}

