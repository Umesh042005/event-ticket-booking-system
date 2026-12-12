import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../../src/app';
import { env } from '../../src/config/env';
import { prisma } from '../../src/lib/prisma';

const testUsers = {
  admin: {
    name: 'Event Admin',
    email: 'event-admin.create@example.com',
    passwordHash: 'test-only-password-hash',
    role: 'ADMIN' as const,
  },
  user: {
    name: 'Event User',
    email: 'event-user.create@example.com',
    passwordHash: 'test-only-password-hash',
    role: 'USER' as const,
  },
};

const testEmails = [testUsers.admin.email, testUsers.user.email];
const eventCode = 'CONF-2026-001';

const validEvent = {
  eventCode,
  name: 'Tech Conference 2026',
  venue: 'Bangalore Convention Centre',
  category: 'conference',
  dateTime: '2027-06-15T10:00:00.000Z',
  ticketPrice: 1500,
  totalSeats: 500,
};

let adminId: number;
let userId: number;

async function removeTestData() {
  await prisma.event.deleteMany({
    where: {
      eventCode: { startsWith: 'CONF-2026-' },
    },
  });
  await prisma.user.deleteMany({
    where: { email: { in: testEmails } },
  });
}

function createToken(userIdToEncode: number, role: 'USER' | 'ADMIN') {
  return jwt.sign({ userId: userIdToEncode, role }, env.JWT_SECRET, {
    expiresIn: '1h',
  });
}

beforeAll(async () => {
  await removeTestData();

  await prisma.user.createMany({
    data: [testUsers.admin, testUsers.user],
  });

  const users = await prisma.user.findMany({
    where: { email: { in: testEmails } },
    select: { id: true, email: true },
  });

  adminId = users.find((user) => user.email === testUsers.admin.email)!.id;
  userId = users.find((user) => user.email === testUsers.user.email)!.id;
});

afterEach(async () => {
  await prisma.event.deleteMany({
    where: { eventCode: { startsWith: 'CONF-2026-' } },
  });
});

afterAll(async () => {
  await removeTestData();
  await prisma.$disconnect();
});

describe('POST /api/events', () => {
  it('allows an authenticated ADMIN to create an event', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`)
      .send(validEvent);

    expect(response.status).toBe(201);
    expect(response.body).toEqual(
      expect.objectContaining({
        eventCode: validEvent.eventCode,
        name: validEvent.name,
        venue: validEvent.venue,
        category: validEvent.category,
        totalSeats: validEvent.totalSeats,
        availableSeats: validEvent.totalSeats,
      }),
    );
    expect(response.body).toHaveProperty('id');
    expect(response.body).toHaveProperty('dateTime');
    expect(response.body).toHaveProperty('ticketPrice');
  });

  it('returns HTTP 401 for an unauthenticated request', async () => {
    const response = await request(app).post('/api/events').send(validEvent);

    expect(response.status).toBe(401);
  });

  it('returns HTTP 403 when a USER attempts to create an event', async () => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .send(validEvent);

    expect(response.status).toBe(403);
  });

  it('returns HTTP 409 for a duplicate eventCode', async () => {
    await prisma.event.create({
      data: {
        ...validEvent,
        dateTime: new Date(validEvent.dateTime),
        ticketPrice: validEvent.ticketPrice,
        availableSeats: validEvent.totalSeats,
      },
    });

    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`)
      .send(validEvent);

    expect(response.status).toBe(409);
  });

  it.each([
    ['eventCode', { eventCode: '' }],
    ['name', { name: '' }],
    ['venue', { venue: '' }],
    ['category', { category: '' }],
    ['dateTime', { dateTime: 'not-a-date' }],
    ['ticketPrice', { ticketPrice: 0 }],
    ['totalSeats', { totalSeats: 10.5 }],
  ])('returns a validation error when %s is invalid', async (_field, invalidField) => {
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`)
      .send({ ...validEvent, ...invalidField });

    expect(response.status).toBe(400);
  });

  it('stores the created event in PostgreSQL', async () => {
    const uniqueEventCode = 'CONF-2026-PERSISTED';
    const response = await request(app)
      .post('/api/events')
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`)
      .send({ ...validEvent, eventCode: uniqueEventCode });

    expect(response.status).toBe(201);

    const storedEvent = await prisma.event.findUnique({
      where: { eventCode: uniqueEventCode },
    });

    expect(storedEvent).not.toBeNull();
    expect(storedEvent).toEqual(
      expect.objectContaining({
        eventCode: uniqueEventCode,
        availableSeats: validEvent.totalSeats,
        totalSeats: validEvent.totalSeats,
      }),
    );
  });
});
