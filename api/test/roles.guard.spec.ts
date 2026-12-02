import { ExecutionContext, Reflector } from '@nestjs/core';
import { UserRole } from '@prisma/client';
import { describe, expect, it, vi } from 'vitest';
import { RolesGuard } from '../src/auth/roles.guard.js';

describe('RolesGuard', () => {
  it.each([
    [UserRole.LIBRARIAN, true],
    [UserRole.PATRON, false],
  ])('allows %s access only for the required librarian role', (role, allowed) => {
    const reflector = {
      getAllAndOverride: vi.fn().mockReturnValue([UserRole.LIBRARIAN]),
    } as unknown as Reflector;
    const guard = new RolesGuard(reflector);
    const context = {
      getHandler: vi.fn(),
      getClass: vi.fn(),
      switchToHttp: () => ({
        getRequest: () => ({ user: { role } }),
      }),
    } as unknown as ExecutionContext;

    expect(guard.canActivate(context)).toBe(allowed);
  });
});
