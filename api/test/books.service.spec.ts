import { describe, expect, it, vi } from 'vitest';
import { PrismaService } from '../src/prisma/prisma.service.js';
import { BooksService } from '../src/books/books.service.js';

describe('BooksService', () => {
  it('filters by genre and title/author search while applying pagination', async () => {
    const genreId = 'c0a80123-4567-4890-abcd-ef0123456789';
    const findMany = vi.fn().mockResolvedValue([{ id: 'book-1' }]);
    const count = vi.fn().mockResolvedValue(1);
    const prisma = {
      book: { findMany, count },
      $transaction: vi
        .fn()
        .mockImplementation((queries: Promise<unknown>[]) =>
          Promise.all(queries),
        ),
    } as unknown as PrismaService;
    const service = new BooksService(prisma);

    const result = await service.findAll({
      genreId,
      search: 'Tolkien',
      page: 2,
      limit: 5,
    });

    expect(findMany).toHaveBeenCalledWith({
      where: {
        genreId,
        OR: [
          { title: { contains: 'Tolkien' } },
          { author: { contains: 'Tolkien' } },
        ],
      },
      include: { genre: true },
      orderBy: { title: 'asc' },
      skip: 5,
      take: 5,
    });
    expect(count).toHaveBeenCalledWith({
      where: {
        genreId,
        OR: [
          { title: { contains: 'Tolkien' } },
          { author: { contains: 'Tolkien' } },
        ],
      },
    });
    expect(result.pagination).toEqual({
      page: 2,
      limit: 5,
      total: 1,
      totalPages: 1,
    });
  });
});
