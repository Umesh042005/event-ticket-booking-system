import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../../src/app';
import { env } from '../../src/config/env';
import { prisma } from '../../src/lib/prisma';

const testUsers = {
  admin: {
    name: 'Delete Admin',
    email: 'event-admin.delete@example.com',
    passwordHash: 'test-only-password-hash',
    role: 'ADMIN' as const,
  },
  user: {
    name: 'Delete User',
    email: 'event-user.delete@example.com',
    passwordHash: 'test-only-password-hash',
    role: 'USER' as const,
  },
};

const testEmails = [testUsers.admin.email, testUsers.user.email];
const eventCodePrefix = 'DELETE-2026-';

const testEvent = {
  eventCode: `${eventCodePrefix}TARGET`,
  name: 'Event To Delete',
  venue: 'Delete Venue',
  category: 'conference',
  dateTime: new Date('2027-09-15T10:00:00.000Z'),
  ticketPrice: 1000,
  totalSeats: 250,
  availableSeats: 250,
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

describe('DELETE /api/events/:id', () => {
  it('returns HTTP 401 for an unauthenticated request', async () => {
    const response = await request(app).delete(`/api/events/${eventId}`);

    expect(response.status).toBe(401);
  });

  it('returns HTTP 403 when a USER attempts to delete an event', async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`);

    expect(response.status).toBe(403);
  });

  it('allows an ADMIN to delete an existing event', async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`);

    expect(response.status).toBe(204);
    expect(response.text).toBe('');
  });

  it('removes the deleted event from PostgreSQL', async () => {
    const response = await request(app)
      .delete(`/api/events/${eventId}`)
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`);

    expect(response.status).toBe(204);

    const deletedEvent = await prisma.event.findUnique({
      where: { id: eventId },
    });

    expect(deletedEvent).toBeNull();
  });

  it('returns HTTP 404 for a non-existing event ID', async () => {
    const response = await request(app)
      .delete('/api/events/999999999')
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`);

    expect(response.status).toBe(404);
  });

  it('returns a validation error for an invalid event ID', async () => {
    const response = await request(app)
      .delete('/api/events/not-a-number')
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`);

    expect(response.status).toBe(400);
  });
});
