import { Controller, Post, Body } from '@nestjs/common';
import { AiService } from './ai.service';

@Controller('ai')
export class AiController {
  constructor(private readonly aiService: AiService) {}

  @Post('analyze')
  async analyze(@Body() analyzeDto: { text: string; type?: string }) {
    return this.aiService.analyze(analyzeDto.text, analyzeDto.type);
  }

  @Post('generate')
  async generate(@Body() generateDto: { prompt: string; context?: any }) {
    return this.aiService.generate(generateDto.prompt, generateDto.context);
  }

  @Post('process-document')
  async processDocument(@Body() processDto: { documentId: string; action: string }) {
    return this.aiService.processDocument(processDto.documentId, processDto.action);
  }
}

