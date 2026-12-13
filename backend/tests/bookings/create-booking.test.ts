import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../../src/app';
import { env } from '../../src/config/env';
import { prisma } from '../../src/lib/prisma';

const testUsers = {
  admin: {
    name: 'Booking Admin',
    email: 'booking-admin.create@example.com',
    passwordHash: 'test-only-password-hash',
    role: 'ADMIN' as const,
  },
  user: {
    name: 'Booking User',
    email: 'booking-user.create@example.com',
    passwordHash: 'test-only-password-hash',
    role: 'USER' as const,
  },
};

const testEmails = [testUsers.admin.email, testUsers.user.email];
const eventCodePrefix = 'BOOKING-2026-';

const futureEvent = {
  eventCode: `${eventCodePrefix}FUTURE`,
  name: 'Bookable Future Event',
  venue: 'Booking Venue',
  category: 'conference',
  dateTime: new Date('2027-11-15T10:00:00.000Z'),
  ticketPrice: 125.5,
  totalSeats: 10,
  availableSeats: 5,
};

const pastEvent = {
  eventCode: `${eventCodePrefix}PAST`,
  name: 'Past Event',
  venue: 'Past Venue',
  category: 'concert',
  dateTime: new Date('2020-01-15T10:00:00.000Z'),
  ticketPrice: 80,
  totalSeats: 100,
  availableSeats: 100,
};

const soldOutEvent = {
  eventCode: `${eventCodePrefix}SOLD-OUT`,
  name: 'Sold Out Event',
  venue: 'Sold Out Venue',
  category: 'theatre',
  dateTime: new Date('2027-12-15T10:00:00.000Z'),
  ticketPrice: 60,
  totalSeats: 50,
  availableSeats: 0,
};

let adminId: number;
let userId: number;
let futureEventId: number;
let pastEventId: number;
let soldOutEventId: number;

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

  const events = await prisma.event.createManyAndReturn({
    data: [futureEvent, pastEvent, soldOutEvent],
  });

  futureEventId = events.find((event) => event.eventCode === futureEvent.eventCode)!.id;
  pastEventId = events.find((event) => event.eventCode === pastEvent.eventCode)!.id;
  soldOutEventId = events.find((event) => event.eventCode === soldOutEvent.eventCode)!.id;
}

async function resetFutureEvent() {
  await prisma.booking.deleteMany({ where: { eventId: futureEventId } });
  await prisma.event.update({
    where: { id: futureEventId },
    data: {
      eventCode: futureEvent.eventCode,
      name: futureEvent.name,
      venue: futureEvent.venue,
      category: futureEvent.category,
      dateTime: futureEvent.dateTime,
      ticketPrice: futureEvent.ticketPrice,
      totalSeats: futureEvent.totalSeats,
      availableSeats: futureEvent.availableSeats,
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
  if (futureEventId) {
    await resetFutureEvent();
  }
});

afterAll(async () => {
  await removeTestData();
  await prisma.$disconnect();
});

describe('POST /api/events/:id/book', () => {
  it('returns HTTP 401 for an unauthenticated request', async () => {
    const response = await request(app)
      .post(`/api/events/${futureEventId}/book`)
      .send({ tickets: 2 });

    expect(response.status).toBe(401);
  });

  it('allows an authenticated USER to book tickets', async () => {
    const response = await request(app)
      .post(`/api/events/${futureEventId}/book`)
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
    expect(response.body).toEqual(
      expect.objectContaining({
        userId,
        eventId: futureEventId,
        tickets: 2,
        status: 'CONFIRMED',
      }),
    );
    expect(Number(response.body.totalPrice)).toBe(251);
    expect(response.body).toHaveProperty('bookedAt');
  });

  it('allows an authenticated ADMIN to book tickets', async () => {
    const response = await request(app)
      .post(`/api/events/${futureEventId}/book`)
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(201);
    expect(response.body).toEqual(
      expect.objectContaining({
        userId: adminId,
        eventId: futureEventId,
        tickets: 1,
        status: 'CONFIRMED',
      }),
    );
  });

  it('stores the booking and decreases availableSeats without changing totalSeats', async () => {
    const response = await request(app)
      .post(`/api/events/${futureEventId}/book`)
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);

    const [storedBooking, storedEvent] = await Promise.all([
      prisma.booking.findFirst({
        where: { userId, eventId: futureEventId },
        orderBy: { id: 'desc' },
      }),
      prisma.event.findUnique({ where: { id: futureEventId } }),
    ]);

    expect(storedBooking).toEqual(
      expect.objectContaining({
        userId,
        eventId: futureEventId,
        tickets: 2,
        status: 'CONFIRMED',
      }),
    );
    expect(storedBooking?.totalPrice.toString()).toBe('251');
    expect(storedBooking?.bookedAt).toBeInstanceOf(Date);
    expect(storedEvent?.totalSeats).toBe(futureEvent.totalSeats);
    expect(storedEvent?.availableSeats).toBe(futureEvent.availableSeats - 2);
  });

  it('uses the event price stored at booking time to calculate totalPrice', async () => {
    const eventBeforeBooking = await prisma.event.findUniqueOrThrow({
      where: { id: futureEventId },
      select: { ticketPrice: true },
    });

    const response = await request(app)
      .post(`/api/events/${futureEventId}/book`)
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .send({ tickets: 2 });

    expect(response.status).toBe(201);
    expect(Number(response.body.totalPrice)).toBe(Number(eventBeforeBooking.ticketPrice) * 2);
  });

  it('rejects booking more tickets than availableSeats and leaves inventory unchanged', async () => {
    const response = await request(app)
      .post(`/api/events/${futureEventId}/book`)
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .send({ tickets: futureEvent.availableSeats + 1 });

    expect(response.status).toBe(409);

    const [bookingCount, event] = await Promise.all([
      prisma.booking.count({ where: { eventId: futureEventId } }),
      prisma.event.findUnique({ where: { id: futureEventId } }),
    ]);

    expect(bookingCount).toBe(0);
    expect(event?.availableSeats).toBe(futureEvent.availableSeats);
  });

  it('rejects booking a sold-out event and leaves inventory unchanged', async () => {
    const response = await request(app)
      .post(`/api/events/${soldOutEventId}/book`)
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(409);

    const event = await prisma.event.findUnique({ where: { id: soldOutEventId } });
    expect(event?.availableSeats).toBe(0);
    expect(await prisma.booking.count({ where: { eventId: soldOutEventId } })).toBe(0);
  });

  it('rejects booking a past event', async () => {
    const response = await request(app)
      .post(`/api/events/${pastEventId}/book`)
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(400);
  });

  it('returns HTTP 404 for a non-existing event ID', async () => {
    const response = await request(app)
      .post('/api/events/999999999/book')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(404);
  });

  it('returns a validation error for an invalid event ID', async () => {
    const response = await request(app)
      .post('/api/events/not-an-id/book')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .send({ tickets: 1 });

    expect(response.status).toBe(400);
  });

  it.each([
    ['missing tickets', {}],
    ['zero tickets', { tickets: 0 }],
    ['negative tickets', { tickets: -1 }],
    ['decimal tickets', { tickets: 1.5 }],
    ['non-numeric tickets', { tickets: 'two' }],
  ])('returns a validation error for %s', async (_caseName, body) => {
    const response = await request(app)
      .post(`/api/events/${futureEventId}/book`)
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`)
      .send(body);

    expect(response.status).toBe(400);
  });

  it('does not oversell the event during concurrent booking requests', async () => {
    const token = createToken(userId, 'USER');
    const [firstResponse, secondResponse] = await Promise.all([
      request(app)
        .post(`/api/events/${futureEventId}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 4 }),
      request(app)
        .post(`/api/events/${futureEventId}/book`)
        .set('Authorization', `Bearer ${token}`)
        .send({ tickets: 4 }),
    ]);

    expect([firstResponse.status, secondResponse.status].sort()).toEqual([201, 409]);

    const [bookings, event] = await Promise.all([
      prisma.booking.findMany({ where: { eventId: futureEventId } }),
      prisma.event.findUnique({ where: { id: futureEventId } }),
    ]);

    expect(bookings).toHaveLength(1);
    expect(bookings[0]?.tickets).toBe(4);
    expect(event?.availableSeats).toBe(futureEvent.availableSeats - 4);
    expect(event?.availableSeats).toBeGreaterThanOrEqual(0);
  });
});
