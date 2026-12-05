import {
  BadRequestException,
  ConflictException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { BookingStatus } from '@prisma/client';
import { AuthenticatedUser } from '../auth/auth.types.js';
import { PrismaService } from '../prisma/prisma.service.js';
import { CreateBookingDto } from './dto/create-booking.dto.js';

@Injectable()
export class BookingsService {
  constructor(private readonly prisma: PrismaService) {}

  findSpaces() {
    return this.prisma.space.findMany({ orderBy: { name: 'asc' } });
  }

  async create(user: AuthenticatedUser, dto: CreateBookingDto) {
    const [year, month, day] = dto.date.split('-').map(Number);
    const [startHour, startMinute] = dto.startTime.split(':').map(Number);
    const [endHour, endMinute] = dto.endTime.split(':').map(Number);
    const startAt = new Date(
      year,
      month - 1,
      day,
      startHour,
      startMinute,
    );
    const endAt = new Date(year, month - 1, day, endHour, endMinute);

    if (
      Number.isNaN(startAt.getTime()) ||
      Number.isNaN(endAt.getTime()) ||
      startAt.getFullYear() !== year ||
      startAt.getMonth() !== month - 1 ||
      startAt.getDate() !== day ||
      endAt.getFullYear() !== year ||
      endAt.getMonth() !== month - 1 ||
      endAt.getDate() !== day
    ) {
      throw new BadRequestException('Choose a valid booking date and time.');
    }
    if (endAt <= startAt) {
      throw new BadRequestException('The end time must be later than the start time.');
    }
    if (startAt <= new Date()) {
      throw new BadRequestException('Bookings must start in the future.');
    }

    return this.prisma.$transaction(async (transaction) => {
      const space = await transaction.space.findUnique({
        where: { id: dto.spaceId },
        select: { id: true },
      });
      if (!space) {
        throw new NotFoundException(`Space ${dto.spaceId} not found.`);
      }

      const conflict = await transaction.booking.findFirst({
        where: {
          spaceId: dto.spaceId,
          status: { not: BookingStatus.CANCELLED },
          startAt: { lt: endAt },
          endAt: { gt: startAt },
        },
        select: { id: true },
      });
      if (conflict) {
        throw new ConflictException(
          'This space already has a booking that overlaps the selected time.',
        );
      }

      return transaction.booking.create({
        data: {
          userId: user.id,
          spaceId: dto.spaceId,
          startAt,
          endAt,
        },
        include: {
          space: true,
          user: { select: { id: true, email: true } },
        },
      });
    });
  }

  findAll() {
    return this.prisma.booking.findMany({
      orderBy: { startAt: 'asc' },
      include: {
        space: true,
        user: { select: { id: true, email: true, role: true } },
      },
    });
  }
}
