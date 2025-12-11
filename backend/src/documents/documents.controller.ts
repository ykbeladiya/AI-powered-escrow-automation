import {
  Controller,
  Get,
  Post,
  Delete,
  Body,
  Param,
  Query,
  UploadedFile,
  UseInterceptors,
  UseGuards,
  BadRequestException,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DocumentsService } from './documents.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('documents')
@UseGuards(JwtAuthGuard)
export class DocumentsController {
  constructor(private readonly documentsService: DocumentsService) {}

  @Post('upload')
  @UseInterceptors(FileInterceptor('file'))
  async uploadDocument(
    @UploadedFile() file: Express.Multer.File,
    @Body('escrowTransactionId') escrowTransactionId: string,
    @Body('uploadedById') uploadedById?: string,
  ) {
    if (!file) {
      throw new BadRequestException('No file provided');
    }

    if (!escrowTransactionId) {
      throw new BadRequestException('escrowTransactionId is required');
    }

    return this.documentsService.upload(file, escrowTransactionId, uploadedById);
  }

  @Get()
  async findAll(@Query('escrowTransactionId') escrowTransactionId?: string) {
    return this.documentsService.findAll(escrowTransactionId);
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.documentsService.findOne(id);
  }

  @Delete(':id')
  async remove(@Param('id') id: string) {
    return this.documentsService.remove(id);
  }
}

