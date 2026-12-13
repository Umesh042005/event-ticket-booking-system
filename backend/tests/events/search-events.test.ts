import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../../src/app';
import { env } from '../../src/config/env';
import { prisma } from '../../src/lib/prisma';

const testUsers = {
  admin: {
    name: 'Search Admin',
    email: 'event-admin.search@example.com',
    passwordHash: 'test-only-password-hash',
    role: 'ADMIN' as const,
  },
  user: {
    name: 'Search User',
    email: 'event-user.search@example.com',
    passwordHash: 'test-only-password-hash',
    role: 'USER' as const,
  },
};

const testEmails = [testUsers.admin.email, testUsers.user.email];
const eventCodePrefix = 'SEARCH-2026-';
const now = Date.now();

const testEvents = {
  summit: {
    eventCode: `${eventCodePrefix}SUMMIT`,
    name: 'Tech Leadership Summit',
    venue: 'Bangalore Convention Centre',
    category: 'conference',
    dateTime: new Date(now + 24 * 60 * 60 * 1000),
    ticketPrice: 1500,
    totalSeats: 500,
    availableSeats: 250,
  },
  festival: {
    eventCode: `${eventCodePrefix}FESTIVAL`,
    name: 'Indie Music Festival',
    venue: 'Mumbai Arena',
    category: 'concert',
    dateTime: new Date(now + 2 * 24 * 60 * 60 * 1000),
    ticketPrice: 2500,
    totalSeats: 1000,
    availableSeats: 0,
  },
  workshop: {
    eventCode: `${eventCodePrefix}WORKSHOP`,
    name: 'Python Developer Workshop',
    venue: 'Bangalore Innovation Hub',
    category: 'workshop',
    dateTime: new Date(now + 3 * 24 * 60 * 60 * 1000),
    ticketPrice: 800,
    totalSeats: 100,
    availableSeats: 40,
  },
  past: {
    eventCode: `${eventCodePrefix}PAST`,
    name: 'Past Tech Conference',
    venue: 'Delhi Hall',
    category: 'conference',
    dateTime: new Date(now - 24 * 60 * 60 * 1000),
    ticketPrice: 1200,
    totalSeats: 200,
    availableSeats: 100,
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

describe('GET /api/events/search', () => {
  it('returns HTTP 401 for an unauthenticated request', async () => {
    const response = await request(app).get('/api/events/search').query({ name: 'Tech' });

    expect(response.status).toBe(401);
  });

  it('allows an authenticated USER to search events', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .query({ name: 'Tech' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expect.any(Array));
  });

  it('allows an authenticated ADMIN to search events', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`)
      .query({ category: 'conference' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual(expect.any(Array));
  });

  it('searches by name case-insensitively', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .query({ name: 'TECH LEADERSHIP' });

    expect(response.status).toBe(200);
    expect(response.body.map((event: { eventCode: string }) => event.eventCode)).toEqual([
      testEvents.summit.eventCode,
    ]);
  });

  it('searches by venue case-insensitively', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .query({ venue: 'BANGALORE' });

    expect(response.status).toBe(200);
    expect(response.body.map((event: { eventCode: string }) => event.eventCode)).toEqual([
      testEvents.summit.eventCode,
      testEvents.workshop.eventCode,
    ]);
  });

  it('searches by category case-insensitively', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .query({ category: 'CONCERT' });

    expect(response.status).toBe(200);
    expect(response.body.map((event: { eventCode: string }) => event.eventCode)).toEqual([
      testEvents.festival.eventCode,
    ]);
  });

  it('searches by an inclusive date range', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .query({
        fromDate: new Date(now + 24 * 60 * 60 * 1000).toISOString(),
        toDate: new Date(now + 2 * 24 * 60 * 60 * 1000).toISOString(),
      });

    expect(response.status).toBe(200);
    expect(response.body.map((event: { eventCode: string }) => event.eventCode)).toEqual([
      testEvents.summit.eventCode,
      testEvents.festival.eventCode,
    ]);
  });

  it('searches by an inclusive price range', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .query({ minPrice: 1000, maxPrice: 2000 });

    expect(response.status).toBe(200);
    expect(response.body.map((event: { eventCode: string }) => event.eventCode)).toEqual([
      testEvents.summit.eventCode,
    ]);
  });

  it('combines multiple search parameters using AND behavior', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .query({ venue: 'Bangalore', category: 'workshop', maxPrice: 1000 });

    expect(response.status).toBe(200);
    expect(response.body.map((event: { eventCode: string }) => event.eventCode)).toEqual([
      testEvents.workshop.eventCode,
    ]);
  });

  it('does not return past events and includes sold-out upcoming events', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .query({ category: 'conference' });

    expect(response.status).toBe(200);
    expect(response.body.map((event: { eventCode: string }) => event.eventCode)).toEqual([
      testEvents.summit.eventCode,
    ]);

    const soldOutResponse = await request(app)
      .get('/api/events/search')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .query({ maxPrice: 3000 });

    expect(soldOutResponse.body.map((event: { eventCode: string }) => event.eventCode)).toContain(
      testEvents.festival.eventCode,
    );
    expect(soldOutResponse.body.map((event: { eventCode: string }) => event.eventCode)).not.toContain(
      testEvents.past.eventCode,
    );
  });

  it('returns HTTP 200 with an empty array when there are no matches', async () => {
    const response = await request(app)
      .get('/api/events/search')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .query({ name: 'No Matching Event' });

    expect(response.status).toBe(200);
    expect(response.body).toEqual([]);
  });

  it.each([
    ['fromDate', { fromDate: 'not-a-date' }],
    ['toDate', { toDate: 'not-a-date' }],
    ['minPrice', { minPrice: 'not-a-price' }],
    ['maxPrice', { maxPrice: 'not-a-price' }],
  ])('returns a validation error for an invalid %s query parameter', async (_field, invalidQuery) => {
    const response = await request(app)
      .get('/api/events/search')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .query(invalidQuery);

    expect(response.status).toBe(400);
  });
});
