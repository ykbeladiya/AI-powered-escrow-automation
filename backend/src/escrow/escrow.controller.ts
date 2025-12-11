import { Controller, Get, Post, Put, Body, Param, UseGuards } from '@nestjs/common';
import { EscrowService } from './escrow.service';
import { JwtAuthGuard } from '../auth/jwt-auth.guard';

@Controller('escrow')
@UseGuards(JwtAuthGuard)
export class EscrowController {
  constructor(private readonly escrowService: EscrowService) {}

  @Post()
  async createEscrow(@Body() createEscrowDto: any) {
    return this.escrowService.create(createEscrowDto);
  }

  @Get()
  async findAll() {
    return this.escrowService.findAll();
  }

  @Get(':id')
  async findOne(@Param('id') id: string) {
    return this.escrowService.findOne(id);
  }

  @Put(':id')
  async update(@Param('id') id: string, @Body() updateEscrowDto: any) {
    return this.escrowService.update(id, updateEscrowDto);
  }
}

