import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { EscrowStatus } from '@prisma/client';

@Injectable()
export class EscrowService {
  constructor(private prisma: PrismaService) {}

  async create(createEscrowDto: {
    title: string;
    description?: string;
    amount: number;
    createdById: string;
  }) {
    const escrow = await this.prisma.escrowTransaction.create({
      data: {
        title: createEscrowDto.title,
        description: createEscrowDto.description,
        amount: createEscrowDto.amount,
        createdById: createEscrowDto.createdById,
        status: EscrowStatus.PENDING,
      },
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        parties: true,
        documents: true,
        tasks: true,
      },
    });

    return escrow;
  }

  async findAll() {
    return this.prisma.escrowTransaction.findMany({
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        parties: true,
        _count: {
          select: {
            documents: true,
            tasks: true,
          },
        },
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: string) {
    const escrow = await this.prisma.escrowTransaction.findUnique({
      where: { id },
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        parties: true,
        documents: true,
        tasks: true,
      },
    });

    if (!escrow) {
      throw new Error('Escrow not found');
    }

    return escrow;
  }

  async update(id: string, updateEscrowDto: {
    title?: string;
    description?: string;
    amount?: number;
    status?: EscrowStatus;
  }) {
    return this.prisma.escrowTransaction.update({
      where: { id },
      data: updateEscrowDto,
      include: {
        createdBy: {
          select: {
            id: true,
            email: true,
            name: true,
          },
        },
        parties: true,
        documents: true,
        tasks: true,
      },
    });
  }
}

