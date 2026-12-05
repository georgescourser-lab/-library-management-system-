import { randomUUID } from 'node:crypto';
import { UserRole } from '@prisma/client';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { PrismaClient } from '@prisma/client';

type ApiResult = {
  status: number;
  body: unknown;
};

const prisma = new PrismaClient();
const password = 'CapstoneE2eTest123!';
const patronEmail = `patron-${randomUUID()}@example.test`;
const librarianEmail = `librarian-${randomUUID()}@example.test`;

let apiUrl: string;
let patronToken: string;
let librarianToken: string;
let spaceId: string;

async function request(
  path: string,
  options: {
    method?: string;
    token?: string;
    body?: Record<string, unknown>;
  } = {},
): Promise<ApiResult> {
  const response = await fetch(`${apiUrl}${path}`, {
    method: options.method ?? 'GET',
    headers: {
      ...(options.token
        ? { Authorization: `Bearer ${options.token}` }
        : {}),
      ...(options.body ? { 'Content-Type': 'application/json' } : {}),
    },
    ...(options.body ? { body: JSON.stringify(options.body) } : {}),
  });

  return { status: response.status, body: await response.json() as unknown };
}

async function register(email: string, extra: Record<string, unknown> = {}) {
  return request('/auth/register', {
    method: 'POST',
    body: { email, password, ...extra },
  });
}

async function login(email: string) {
  return request('/auth/login', {
    method: 'POST',
    body: { email, password },
  });
}

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value);
}

function getToken(result: ApiResult): string {
  if (!isRecord(result.body) || typeof result.body.accessToken !== 'string') {
    throw new Error('The login endpoint returned an invalid response.');
  }
  return result.body.accessToken;
}

function dateTomorrow(): string {
  const date = new Date();
  date.setDate(date.getDate() + 1);
  const month = String(date.getMonth() + 1).padStart(2, '0');
  const day = String(date.getDate()).padStart(2, '0');
  return `${date.getFullYear()}-${month}-${day}`;
}

beforeAll(async () => {
  const testApiUrl = process.env.E2E_API_URL;
  if (!testApiUrl) {
    throw new Error('E2E_API_URL must be set by the e2e runner.');
  }
  apiUrl = testApiUrl;

  const elevatedRegistration = await register(patronEmail, {
    role: UserRole.LIBRARIAN,
  });
  expect(elevatedRegistration.status).toBe(400);

  expect((await register(patronEmail)).status).toBe(201);
  expect((await register(librarianEmail)).status).toBe(201);

  await prisma.user.update({
    where: { email: librarianEmail },
    data: { role: UserRole.LIBRARIAN },
  });

  const patronLogin = await login(patronEmail);
  const librarianLogin = await login(librarianEmail);
  expect(patronLogin.status).toBe(201);
  expect(librarianLogin.status).toBe(201);
  patronToken = getToken(patronLogin);
  librarianToken = getToken(librarianLogin);

  const spaces = await request('/bookings/spaces');
  expect(spaces.status).toBe(200);
  if (!Array.isArray(spaces.body)) {
    throw new Error('The spaces endpoint returned an invalid response.');
  }
  const quietRoom = spaces.body.find(
    (space: unknown) =>
      isRecord(space) &&
      typeof space.id === 'string' &&
      space.name === 'Quiet reading room',
  );
  if (!quietRoom) {
    throw new Error('The migration did not seed the quiet reading room.');
  }
  if (!isRecord(quietRoom) || typeof quietRoom.id !== 'string') {
    throw new Error('The seeded quiet reading room has an invalid ID.');
  }
  spaceId = quietRoom.id;
}, 30_000);

afterAll(async () => {
  await prisma.$disconnect();
});

describe('HTTP authorization and booking flow', () => {
  it('rejects unauthenticated and patron access to librarian routes', async () => {
    expect((await request('/bookings')).status).toBe(401);
    expect((await request('/bookings', { token: patronToken })).status).toBe(403);
    expect((await request('/borrow-requests', { token: patronToken })).status).toBe(
      403,
    );
    expect((await request('/bookings', { token: librarianToken })).status).toBe(
      200,
    );
    expect(
      (await request('/borrow-requests', { token: librarianToken })).status,
    ).toBe(200);
  });

  it('rejects overlapping reservations but allows adjacent time slots', async () => {
    const date = dateTomorrow();
    const first = {
      spaceId,
      date,
      startTime: '10:00',
      endTime: '11:00',
    };

    expect(
      (
        await request('/bookings', {
          method: 'POST',
          token: patronToken,
          body: first,
        })
      ).status,
    ).toBe(201);
    expect(
      (
        await request('/bookings', {
          method: 'POST',
          token: patronToken,
          body: { ...first, startTime: '10:30', endTime: '11:30' },
        })
      ).status,
    ).toBe(409);
    expect(
      (
        await request('/bookings', {
          method: 'POST',
          token: patronToken,
          body: { ...first, startTime: '11:00', endTime: '12:00' },
        })
      ).status,
    ).toBe(201);
  });
});
