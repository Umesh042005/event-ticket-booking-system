import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../../src/app';
import { env } from '../../src/config/env';
import { prisma } from '../../src/lib/prisma';

const testUsers = {
  admin: {
    name: 'My Bookings Admin',
    email: 'booking-history-admin@example.com',
    passwordHash: 'test-only-password-hash',
    role: 'ADMIN' as const,
  },
  user: {
    name: 'My Bookings User',
    email: 'booking-history-user@example.com',
    passwordHash: 'test-only-password-hash',
    role: 'USER' as const,
  },
};

const testEmails = [testUsers.admin.email, testUsers.user.email];
const eventCodePrefix = 'BOOKING-HISTORY-2026-';

const testEvents = [
  {
    eventCode: `${eventCodePrefix}EARLY`,
    name: 'Early History Event',
    venue: 'History Hall',
    category: 'conference',
    dateTime: new Date('2027-08-15T10:00:00.000Z'),
    ticketPrice: 100,
    totalSeats: 100,
    availableSeats: 90,
  },
  {
    eventCode: `${eventCodePrefix}LATE`,
    name: 'Late History Event',
    venue: 'History Arena',
    category: 'concert',
    dateTime: new Date('2027-09-15T10:00:00.000Z'),
    ticketPrice: 250,
    totalSeats: 200,
    availableSeats: 198,
  },
];

const earlyEvent = testEvents[0]!;
const lateEvent = testEvents[1]!;

let adminId: number;
let userId: number;
let earlyEventId: number;
let lateEventId: number;

async function removeTestData() {
  const users = await prisma.user.findMany({
    where: { email: { in: testEmails } },
    select: { id: true },
  });

  await prisma.booking.deleteMany({
    where: { userId: { in: users.map((user) => user.id) } },
  });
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

  const users = await prisma.user.findMany({
    where: { email: { in: testEmails } },
    select: { id: true, email: true },
  });

  adminId = users.find((user) => user.email === testUsers.admin.email)!.id;
  userId = users.find((user) => user.email === testUsers.user.email)!.id;

  const events = await prisma.event.createManyAndReturn({ data: testEvents });
  earlyEventId = events.find((event) => event.eventCode === earlyEvent.eventCode)!.id;
  lateEventId = events.find((event) => event.eventCode === lateEvent.eventCode)!.id;

  await prisma.booking.createMany({
    data: [
      {
        userId,
        eventId: earlyEventId,
        tickets: 2,
        totalPrice: 200,
        status: 'CONFIRMED',
        bookedAt: new Date('2026-12-10T10:00:00.000Z'),
      },
      {
        userId,
        eventId: lateEventId,
        tickets: 1,
        totalPrice: 250,
        status: 'CANCELLED',
        bookedAt: new Date('2026-12-12T10:00:00.000Z'),
        cancelledAt: new Date('2026-12-12T12:00:00.000Z'),
      },
      {
        userId: adminId,
        eventId: earlyEventId,
        tickets: 3,
        totalPrice: 300,
        status: 'CONFIRMED',
        bookedAt: new Date('2026-12-11T10:00:00.000Z'),
      },
    ],
  });
}

function createToken(userIdToEncode: number, role: 'USER' | 'ADMIN') {
  return jwt.sign({ userId: userIdToEncode, role }, env.JWT_SECRET, {
    expiresIn: '1h',
  });
}

beforeAll(async () => {
  await removeTestData();
  await createTestData();
});

afterEach(async () => {
  if (userId && adminId) {
    await prisma.booking.deleteMany({ where: { userId: { in: [userId, adminId] } } });
    await prisma.booking.createMany({
      data: [
        {
          userId,
          eventId: earlyEventId,
          tickets: 2,
          totalPrice: 200,
          status: 'CONFIRMED',
          bookedAt: new Date('2026-12-10T10:00:00.000Z'),
        },
        {
          userId,
          eventId: lateEventId,
          tickets: 1,
          totalPrice: 250,
          status: 'CANCELLED',
          bookedAt: new Date('2026-12-12T10:00:00.000Z'),
          cancelledAt: new Date('2026-12-12T12:00:00.000Z'),
        },
        {
          userId: adminId,
          eventId: earlyEventId,
          tickets: 3,
          totalPrice: 300,
          status: 'CONFIRMED',
          bookedAt: new Date('2026-12-11T10:00:00.000Z'),
        },
      ],
    });
  }
});

afterAll(async () => {
  await removeTestData();
  await prisma.$disconnect();
});

describe('GET /api/bookings/me', () => {
  it('returns HTTP 401 for an unauthenticated request', async () => {
    const response = await request(app).get('/api/bookings/me');

    expect(response.status).toBe(401);
  });

  it('allows an authenticated USER to view their bookings', async () => {
    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(2);
    expect(response.body).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          userId,
          eventId: earlyEventId,
          tickets: 2,
          status: 'CONFIRMED',
          event: expect.objectContaining({
            id: earlyEventId,
            eventCode: earlyEvent.eventCode,
            name: earlyEvent.name,
            venue: earlyEvent.venue,
            category: earlyEvent.category,
          }),
        }),
        expect.objectContaining({
          userId,
          eventId: lateEventId,
          tickets: 1,
          status: 'CANCELLED',
        }),
      ]),
    );
    expect(response.body[0].bookedAt).toBeDefined();
    expect(response.body[0].totalPrice).toBeDefined();
  });

  it('allows an authenticated ADMIN to view their own bookings', async () => {
    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`);

    expect(response.status).toBe(200);
    expect(response.body).toHaveLength(1);
    expect(response.body[0]).toEqual(
      expect.objectContaining({
        userId: adminId,
        eventId: earlyEventId,
        tickets: 3,
        status: 'CONFIRMED',
      }),
    );
  });

  it('does not return another user\'s bookings', async () => {
    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`);

    expect(response.status).toBe(200);
    expect(response.body.every((booking: { userId: number }) => booking.userId === userId)).toBe(true);
    expect(response.body.some((booking: { userId: number }) => booking.userId === adminId)).toBe(false);
  });

  it('returns bookings newest first by bookedAt', async () => {
    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`);

    expect(response.status).toBe(200);
    expect(new Date(response.body[0].bookedAt).getTime()).toBeGreaterThan(
      new Date(response.body[1].bookedAt).getTime(),
    );
  });

  it('returns an empty array when the authenticated user has no bookings', async () => {
    await prisma.booking.deleteMany({ where: { userId: adminId } });

    const response = await request(app)
      .get('/api/bookings/me')
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`);

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });
});
