import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../../src/app';
import { env } from '../../src/config/env';
import { prisma } from '../../src/lib/prisma';

const testUsers = {
  admin: {
    name: 'Add Seats Admin',
    email: 'event-admin.add-seats@example.com',
    passwordHash: 'test-only-password-hash',
    role: 'ADMIN' as const,
  },
  user: {
    name: 'Add Seats User',
    email: 'event-user.add-seats@example.com',
    passwordHash: 'test-only-password-hash',
    role: 'USER' as const,
  },
};

const testEmails = [testUsers.admin.email, testUsers.user.email];
const eventCodePrefix = 'ADDSEATS-2026-';

const testEvent = {
  eventCode: `${eventCodePrefix}TARGET`,
  name: 'Event With Available Seats',
  venue: 'Add Seats Venue',
  category: 'conference',
  dateTime: new Date('2027-10-15T10:00:00.000Z'),
  ticketPrice: 1000,
  totalSeats: 500,
  availableSeats: 320,
};

let adminId: number;
let userId: number;
let eventId: number;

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

  const event = await prisma.event.create({ data: testEvent });
  eventId = event.id;

  const users = await prisma.user.findMany({
    where: { email: { in: testEmails } },
    select: { id: true, email: true },
  });

  adminId = users.find((user) => user.email === testUsers.admin.email)!.id;
  userId = users.find((user) => user.email === testUsers.user.email)!.id;
}

async function resetTestEvent() {
  await prisma.event.update({
    where: { id: eventId },
    data: {
      eventCode: testEvent.eventCode,
      name: testEvent.name,
      venue: testEvent.venue,
      category: testEvent.category,
      dateTime: testEvent.dateTime,
      ticketPrice: testEvent.ticketPrice,
      totalSeats: testEvent.totalSeats,
      availableSeats: testEvent.availableSeats,
    },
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
  if (eventId) {
    await resetTestEvent();
  }
});

afterAll(async () => {
  await removeTestData();
  await prisma.$disconnect();
});

describe('POST /api/events/:id/add-seats', () => {
  it('returns HTTP 401 for an unauthenticated request', async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .send({ seats: 50 });

    expect(response.status).toBe(401);
  });

  it('returns HTTP 403 when a USER attempts to add seats', async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .send({ seats: 50 });

    expect(response.status).toBe(403);
  });

  it('allows an ADMIN to add seats', async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`)
      .send({ seats: 50 });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(
      expect.objectContaining({
        id: eventId,
        totalSeats: testEvent.totalSeats + 50,
        availableSeats: testEvent.availableSeats + 50,
      }),
    );
  });

  it('persists the seat changes and preserves event details', async () => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`)
      .send({ seats: 50 });

    expect(response.status).toBe(200);

    const storedEvent = await prisma.event.findUnique({
      where: { id: eventId },
    });

    expect(storedEvent).toEqual(
      expect.objectContaining({
        eventCode: testEvent.eventCode,
        name: testEvent.name,
        venue: testEvent.venue,
        category: testEvent.category,
        dateTime: testEvent.dateTime,
        totalSeats: testEvent.totalSeats + 50,
        availableSeats: testEvent.availableSeats + 50,
      }),
    );
    expect(storedEvent?.ticketPrice.toString()).toBe(String(testEvent.ticketPrice));
  });

  it.each([
    ['missing seats', {}],
    ['zero seats', { seats: 0 }],
    ['negative seats', { seats: -10 }],
    ['decimal seats', { seats: 10.5 }],
    ['non-numeric seats', { seats: 'many' }],
  ])('returns a validation error for %s', async (_caseName, body) => {
    const response = await request(app)
      .post(`/api/events/${eventId}/add-seats`)
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`)
      .send(body);

    expect(response.status).toBe(400);
  });

  it('returns HTTP 404 for a non-existing event ID', async () => {
    const response = await request(app)
      .post('/api/events/999999999/add-seats')
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`)
      .send({ seats: 50 });

    expect(response.status).toBe(404);
  });

  it('updates seat counts atomically for concurrent requests', async () => {
    const token = createToken(adminId, 'ADMIN');
    const [firstResponse, secondResponse] = await Promise.all([
      request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${token}`)
        .send({ seats: 25 }),
      request(app)
        .post(`/api/events/${eventId}/add-seats`)
        .set('Authorization', `Bearer ${token}`)
        .send({ seats: 25 }),
    ]);

    expect(firstResponse.status).toBe(200);
    expect(secondResponse.status).toBe(200);

    const storedEvent = await prisma.event.findUnique({
      where: { id: eventId },
    });

    expect(storedEvent?.totalSeats).toBe(testEvent.totalSeats + 50);
    expect(storedEvent?.availableSeats).toBe(testEvent.availableSeats + 50);
  });
});
