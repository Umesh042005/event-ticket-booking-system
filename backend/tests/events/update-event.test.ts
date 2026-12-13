import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../../src/app';
import { env } from '../../src/config/env';
import { prisma } from '../../src/lib/prisma';

const testUsers = {
  admin: {
    name: 'Update Admin',
    email: 'event-admin.update@example.com',
    passwordHash: 'test-only-password-hash',
    role: 'ADMIN' as const,
  },
  user: {
    name: 'Update User',
    email: 'event-user.update@example.com',
    passwordHash: 'test-only-password-hash',
    role: 'USER' as const,
  },
};

const testEmails = [testUsers.admin.email, testUsers.user.email];
const eventCodePrefix = 'UPDATE-2026-';

const targetEvent = {
  eventCode: `${eventCodePrefix}TARGET`,
  name: 'Original Tech Conference',
  venue: 'Original Convention Centre',
  category: 'conference',
  dateTime: new Date('2027-06-15T10:00:00.000Z'),
  ticketPrice: 1500,
  totalSeats: 500,
  availableSeats: 321,
};

const conflictingEvent = {
  eventCode: `${eventCodePrefix}CONFLICT`,
  name: 'Conflicting Event',
  venue: 'Conflict Venue',
  category: 'conference',
  dateTime: new Date('2027-08-15T10:00:00.000Z'),
  ticketPrice: 1000,
  totalSeats: 200,
  availableSeats: 200,
};

const validUpdate = {
  eventCode: 'CONF-2026-UPDATED',
  name: 'Updated Tech Conference',
  venue: 'Updated Convention Centre',
  category: 'conference',
  dateTime: '2027-07-15T10:00:00.000Z',
  ticketPrice: 1800,
};

let adminId: number;
let userId: number;
let targetEventId: number;

async function removeTestData() {
  await prisma.event.deleteMany({
    where: {
      OR: [
        { eventCode: { startsWith: eventCodePrefix } },
        { eventCode: validUpdate.eventCode },
      ],
    },
  });
  await prisma.user.deleteMany({
    where: { email: { in: testEmails } },
  });
}

async function createTestData() {
  await prisma.user.createMany({
    data: [testUsers.admin, testUsers.user],
  });

  const createdTarget = await prisma.event.create({ data: targetEvent });
  await prisma.event.create({ data: conflictingEvent });

  targetEventId = createdTarget.id;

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

describe('PUT /api/events/:id', () => {
  it('returns HTTP 401 for an unauthenticated request', async () => {
    const response = await request(app)
      .put(`/api/events/${targetEventId}`)
      .send(validUpdate);

    expect(response.status).toBe(401);
  });

  it('returns HTTP 403 when a USER attempts to update an event', async () => {
    const response = await request(app)
      .put(`/api/events/${targetEventId}`)
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .send(validUpdate);

    expect(response.status).toBe(403);
  });

  it('allows an ADMIN to update event details', async () => {
    const response = await request(app)
      .put(`/api/events/${targetEventId}`)
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`)
      .send(validUpdate);

    expect(response.status).toBe(200);
    expect(response.body).toEqual(
      expect.objectContaining({
        id: targetEventId,
        eventCode: validUpdate.eventCode,
        name: validUpdate.name,
        venue: validUpdate.venue,
        category: validUpdate.category,
      }),
    );
    expect(response.body).toHaveProperty('dateTime');
    expect(response.body).toHaveProperty('ticketPrice');
  });

  it('persists the updated event and preserves seat counts', async () => {
    const response = await request(app)
      .put(`/api/events/${targetEventId}`)
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`)
      .send(validUpdate);

    expect(response.status).toBe(200);

    const storedEvent = await prisma.event.findUnique({
      where: { id: targetEventId },
    });

    expect(storedEvent).toEqual(
      expect.objectContaining({
        eventCode: validUpdate.eventCode,
        name: validUpdate.name,
        venue: validUpdate.venue,
        category: validUpdate.category,
        totalSeats: targetEvent.totalSeats,
        availableSeats: targetEvent.availableSeats,
      }),
    );
  });

  it('returns HTTP 409 when updating to an existing eventCode', async () => {
    const response = await request(app)
      .put(`/api/events/${targetEventId}`)
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`)
      .send({ ...validUpdate, eventCode: conflictingEvent.eventCode });

    expect(response.status).toBe(409);
  });

  it('returns HTTP 404 for a non-existing event ID', async () => {
    const response = await request(app)
      .put('/api/events/999999999')
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`)
      .send(validUpdate);

    expect(response.status).toBe(404);
  });

  it.each([
    ['eventCode', { eventCode: '' }],
    ['name', { name: '' }],
    ['venue', { venue: '' }],
    ['category', { category: '' }],
    ['dateTime', { dateTime: 'not-a-date' }],
    ['ticketPrice', { ticketPrice: 0 }],
  ])('returns a validation error when %s is invalid', async (_field, invalidField) => {
    const response = await request(app)
      .put(`/api/events/${targetEventId}`)
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`)
      .send({ ...validUpdate, ...invalidField });

    expect(response.status).toBe(400);
  });

  it('does not allow the client to directly change availableSeats', async () => {
    const response = await request(app)
      .put(`/api/events/${targetEventId}`)
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`)
      .send({ ...validUpdate, availableSeats: 0, totalSeats: 999 });

    expect(response.status).toBe(200);

    const storedEvent = await prisma.event.findUnique({
      where: { id: targetEventId },
    });

    expect(storedEvent?.totalSeats).toBe(targetEvent.totalSeats);
    expect(storedEvent?.availableSeats).toBe(targetEvent.availableSeats);
  });
});
