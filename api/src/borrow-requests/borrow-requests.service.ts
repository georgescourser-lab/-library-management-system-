import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { BorrowStatus } from '@prisma/client';
import { AuthenticatedUser } from '../auth/auth.types.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBorrowRequestDto } from './dto/create-borrow-request.dto.js';
import { UpdateBorrowRequestDto } from './dto/update-borrow-request.dto.js';
import { calculateFine } from './fine-calculator.js';

@Injectable()
export class BorrowRequestsService {
  private readonly fineRatePerDay: number;
  private readonly loanPeriodDays: number;

  constructor(
    private readonly prisma: PrismaService,
    config: ConfigService,
  ) {
    this.fineRatePerDay = Number(config.get('FINE_RATE_PER_DAY', '1'));
    this.loanPeriodDays = Number(config.get('BORROW_PERIOD_DAYS', '14'));

    if (!Number.isFinite(this.fineRatePerDay) || this.fineRatePerDay < 0) {
      throw new Error('FINE_RATE_PER_DAY must be a non-negative number.');
    }
    if (!Number.isInteger(this.loanPeriodDays) || this.loanPeriodDays < 1) {
      throw new Error('BORROW_PERIOD_DAYS must be a positive whole number.');
    }
  }

  async create(user: AuthenticatedUser, dto: CreateBorrowRequestDto) {
    const bookIds = [...new Set(dto.bookIds)];
    if (bookIds.length !== dto.bookIds.length) {
      throw new BadRequestException('A book may only appear once in a borrow request.');
    }

    const dueDate = dto.dueDate
      ? new Date(dto.dueDate)
      : new Date(Date.now() + this.loanPeriodDays * 24 * 60 * 60 * 1000);
    if (Number.isNaN(dueDate.getTime()) || dueDate.getTime() <= Date.now()) {
      throw new BadRequestException('The due date must be in the future.');
    }

    return this.prisma.$transaction(async (transaction) => {
      const existingBooks = await transaction.book.findMany({
        where: { id: { in: bookIds } },
        select: { id: true },
      });
      if (existingBooks.length !== bookIds.length) {
        throw new NotFoundException('One or more selected books were not found.');
      }

      return transaction.borrowRequest.create({
        data: {
          userId: user.id,
          dueDate,
          books: { connect: bookIds.map((id) => ({ id })) },
        },
        include: {
          books: { include: { genre: true } },
        },
      });
    });
  }

  findAll() {
    return this.prisma.borrowRequest.findMany({
      orderBy: { requestedAt: 'desc' },
      include: {
        user: { select: { id: true, email: true, role: true } },
        books: { include: { genre: true } },
      },
    });
  }

  async updateStatus(id: string, dto: UpdateBorrowRequestDto) {
    return this.prisma.$transaction(async (transaction) => {
      const request = await transaction.borrowRequest.findUnique({
        where: { id },
        select: { id: true, status: true, dueDate: true, returnedAt: true },
      });
      if (!request) {
        throw new NotFoundException(`Borrow request ${id} not found.`);
      }

      if (request.status === BorrowStatus.RETURNED && dto.status !== BorrowStatus.RETURNED) {
        throw new BadRequestException('A returned borrow request cannot be reopened.');
      }

      if (dto.status === BorrowStatus.RETURNED) {
        const returnedAt = request.returnedAt ?? new Date();
        return transaction.borrowRequest.update({
          where: { id },
          data: {
            status: BorrowStatus.RETURNED,
            returnedAt,
            fineAmount: calculateFine(
              request.dueDate,
              returnedAt,
              this.fineRatePerDay,
            ),
          },
          include: {
            user: { select: { id: true, email: true, role: true } },
            books: { include: { genre: true } },
          },
        });
      }

      return transaction.borrowRequest.update({
        where: { id },
        data: { status: dto.status },
        include: {
          user: { select: { id: true, email: true, role: true } },
          books: { include: { genre: true } },
        },
      });
    });
  }
}
