import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AuthModule } from './auth/auth.module.js';
import { BooksModule } from './books/books.module.js';
import { BookingsModule } from './bookings/bookings.module.js';
import { BorrowRequestsModule } from './borrow-requests/borrow-requests.module.js';
import { GenresModule } from './genres/genres.module.js';
import { PrismaModule } from './prisma/prisma.module.js';
import { UsersModule } from './users/users.module.js';

@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    AuthModule,
    GenresModule,
    BooksModule,
    BorrowRequestsModule,
    BookingsModule,
    UsersModule,
  ],
})
export class AppModule {}
