import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../../src/app';
import { env } from '../../src/config/env';
import { prisma } from '../../src/lib/prisma';

const testUsers = {
  admin: {
    name: 'List Admin',
    email: 'event-admin.list@example.com',
    passwordHash: 'test-only-password-hash',
    role: 'ADMIN' as const,
  },
  user: {
    name: 'List User',
    email: 'event-user.list@example.com',
    passwordHash: 'test-only-password-hash',
    role: 'USER' as const,
  },
};

const testEmails = [testUsers.admin.email, testUsers.user.email];
const eventCodePrefix = 'LIST-2026-';
const now = Date.now();

const testEvents = {
  past: {
    eventCode: `${eventCodePrefix}PAST`,
    name: 'Past Event',
    venue: 'Past Venue',
    category: 'conference',
    dateTime: new Date(now - 24 * 60 * 60 * 1000),
    ticketPrice: 500,
    totalSeats: 100,
    availableSeats: 50,
  },
  early: {
    eventCode: `${eventCodePrefix}EARLY`,
    name: 'Early Upcoming Event',
    venue: 'Early Venue',
    category: 'technology',
    dateTime: new Date(now + 24 * 60 * 60 * 1000),
    ticketPrice: 750,
    totalSeats: 200,
    availableSeats: 100,
  },
  soldOut: {
    eventCode: `${eventCodePrefix}SOLD-OUT`,
    name: 'Sold Out Upcoming Event',
    venue: 'Sold Out Venue',
    category: 'concert',
    dateTime: new Date(now + 2 * 24 * 60 * 60 * 1000),
    ticketPrice: 1200,
    totalSeats: 300,
    availableSeats: 0,
  },
  late: {
    eventCode: `${eventCodePrefix}LATE`,
    name: 'Late Upcoming Event',
    venue: 'Late Venue',
    category: 'workshop',
    dateTime: new Date(now + 3 * 24 * 60 * 60 * 1000),
    ticketPrice: 900,
    totalSeats: 150,
    availableSeats: 75,
  },
};

let adminId: number;
let userId: number;

async function removeTestData() {
  await prisma.event.deleteMany({
    where: { eventCode: { startsWith: eventCodePrefix } },
  });
  await prisma.user.deleteMany({
    where: { email: { in: testEmails } },
  });
}

async function createTestData() {
  await prisma.user.createMany({
    data: [testUsers.admin, testUsers.user],
  });

  await prisma.event.createMany({
    data: Object.values(testEvents),
  });

  const users = await prisma.user.findMany({
    where: { email: { in: testEmails } },
    select: { id: true, email: true },
  });

  adminId = users.find((user) => user.email === testUsers.admin.email)!.id;
  userId = users.find((user) => user.email === testUsers.user.email)!.id;
}

function createToken(userIdToEncode: number, role: 'USER' | 'ADMIN') {
  return jwt.sign({ userId: userIdToEncode, role }, env.JWT_SECRET, {
    expiresIn: '1h',
  });
}

beforeEach(async () => {
  await removeTestData();
  await createTestData();
});

afterEach(async () => {
  await removeTestData();
});

afterAll(async () => {
  await prisma.$disconnect();
});

describe('GET /api/events', () => {
  it('returns HTTP 401 for an unauthenticated request', async () => {
    const response = await request(app).get('/api/events');

    expect(response.status).toBe(401);
  });

  it('allows an authenticated USER to view upcoming events', async () => {
    const response = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`);

    expect(response.status).toBe(200);

    const eventCodes = response.body.map((event: { eventCode: string }) => event.eventCode);
    expect(eventCodes).toEqual([
      testEvents.early.eventCode,
      testEvents.soldOut.eventCode,
      testEvents.late.eventCode,
    ]);
    expect(eventCodes).not.toContain(testEvents.past.eventCode);

    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          id: expect.any(Number),
          eventCode: testEvents.soldOut.eventCode,
          name: testEvents.soldOut.name,
          venue: testEvents.soldOut.venue,
          category: testEvents.soldOut.category,
          dateTime: expect.any(String),
          ticketPrice: expect.anything(),
          totalSeats: testEvents.soldOut.totalSeats,
          availableSeats: 0,
        }),
      ]),
    );
  });

  it('allows an authenticated ADMIN to view upcoming events', async () => {
    const response = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expect.any(Array));
  });

  it('returns an empty result when no upcoming events exist', async () => {
    await prisma.event.deleteMany({
      where: {
        eventCode: {
          in: [
            testEvents.early.eventCode,
            testEvents.soldOut.eventCode,
            testEvents.late.eventCode,
          ],
        },
      },
    });

    const response = await request(app)
      .get('/api/events')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });
});
