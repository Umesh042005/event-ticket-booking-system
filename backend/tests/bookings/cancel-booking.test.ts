import jwt from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../../src/app';
import { env } from '../../src/config/env';
import { prisma } from '../../src/lib/prisma';

const testUsers = {
  admin: {
    name: 'Cancel Booking Admin',
    email: 'booking-cancel-admin@example.com',
    passwordHash: 'test-only-password-hash',
    role: 'ADMIN' as const,
  },
  owner: {
    name: 'Cancel Booking Owner',
    email: 'booking-cancel-owner@example.com',
    passwordHash: 'test-only-password-hash',
    role: 'USER' as const,
  },
  other: {
    name: 'Cancel Booking Other User',
    email: 'booking-cancel-other@example.com',
    passwordHash: 'test-only-password-hash',
    role: 'USER' as const,
  },
};

const testEmails = [testUsers.admin.email, testUsers.owner.email, testUsers.other.email];
const eventCodePrefix = 'BOOKING-CANCEL-2026-';

const futureEvent = {
  eventCode: `${eventCodePrefix}FUTURE`,
  name: 'Cancellation Future Event',
  venue: 'Cancellation Venue',
  category: 'conference',
  dateTime: new Date('2027-10-15T10:00:00.000Z'),
  ticketPrice: 150,
  totalSeats: 100,
  availableSeats: 90,
};

const startedEvent = {
  eventCode: `${eventCodePrefix}STARTED`,
  name: 'Cancellation Started Event',
  venue: 'Started Venue',
  category: 'concert',
  dateTime: new Date('2020-10-15T10:00:00.000Z'),
  ticketPrice: 200,
  totalSeats: 50,
  availableSeats: 45,
};

const users = [testUsers.admin, testUsers.owner, testUsers.other];

let adminId: number;
let ownerId: number;
let otherUserId: number;
let futureEventId: number;
let startedEventId: number;
let ownerBookingId: number;
let otherBookingId: number;
let adminBookingId: number;
let startedBookingId: number;

async function removeTestData() {
  const existingUsers = await prisma.user.findMany({
    where: { email: { in: testEmails } },
    select: { id: true },
  });

  await prisma.booking.deleteMany({
    where: { userId: { in: existingUsers.map((user) => user.id) } },
  });
  await prisma.event.deleteMany({
    where: { eventCode: { startsWith: eventCodePrefix } },
  });
  await prisma.user.deleteMany({
    where: { email: { in: testEmails } },
  });
}

async function createUsersAndEvents() {
  await prisma.user.createMany({ data: users });

  const createdUsers = await prisma.user.findMany({
    where: { email: { in: testEmails } },
    select: { id: true, email: true },
  });

  adminId = createdUsers.find((user) => user.email === testUsers.admin.email)!.id;
  ownerId = createdUsers.find((user) => user.email === testUsers.owner.email)!.id;
  otherUserId = createdUsers.find((user) => user.email === testUsers.other.email)!.id;

  const events = await prisma.event.createManyAndReturn({
    data: [futureEvent, startedEvent],
  });

  futureEventId = events.find((event) => event.eventCode === futureEvent.eventCode)!.id;
  startedEventId = events.find((event) => event.eventCode === startedEvent.eventCode)!.id;
}

async function createBookings() {
  const bookings = await prisma.booking.createManyAndReturn({
    data: [
      {
        userId: ownerId,
        eventId: futureEventId,
        tickets: 2,
        totalPrice: 300,
        status: 'CONFIRMED',
      },
      {
        userId: otherUserId,
        eventId: futureEventId,
        tickets: 3,
        totalPrice: 450,
        status: 'CONFIRMED',
      },
      {
        userId: adminId,
        eventId: futureEventId,
        tickets: 1,
        totalPrice: 150,
        status: 'CONFIRMED',
      },
      {
        userId: ownerId,
        eventId: startedEventId,
        tickets: 5,
        totalPrice: 1000,
        status: 'CONFIRMED',
      },
    ],
  });

  ownerBookingId = bookings.find((booking) => booking.userId === ownerId && booking.eventId === futureEventId)!.id;
  otherBookingId = bookings.find((booking) => booking.userId === otherUserId)!.id;
  adminBookingId = bookings.find((booking) => booking.userId === adminId)!.id;
  startedBookingId = bookings.find((booking) => booking.eventId === startedEventId)!.id;
}

async function resetFixtures() {
  await prisma.booking.deleteMany({
    where: { userId: { in: [adminId, ownerId, otherUserId] } },
  });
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
  await prisma.event.update({
    where: { id: startedEventId },
    data: {
      eventCode: startedEvent.eventCode,
      name: startedEvent.name,
      venue: startedEvent.venue,
      category: startedEvent.category,
      dateTime: startedEvent.dateTime,
      ticketPrice: startedEvent.ticketPrice,
      totalSeats: startedEvent.totalSeats,
      availableSeats: startedEvent.availableSeats,
    },
  });
  await createBookings();
}

function createToken(userIdToEncode: number, role: 'USER' | 'ADMIN') {
  return jwt.sign({ userId: userIdToEncode, role }, env.JWT_SECRET, {
    expiresIn: '1h',
  });
}

beforeAll(async () => {
  await removeTestData();
  await createUsersAndEvents();
  await createBookings();
});

afterEach(async () => {
  if (adminId && ownerId && otherUserId && futureEventId && startedEventId) {
    await resetFixtures();
  }
});

afterAll(async () => {
  await removeTestData();
  await prisma.$disconnect();
});

describe('POST /api/bookings/:id/cancel', () => {
  it('returns HTTP 401 for an unauthenticated request', async () => {
    const response = await request(app)
      .post(`/api/bookings/${ownerBookingId}/cancel`)
      .send();

    expect(response.status).toBe(401);
  });

  it('allows the booking owner to cancel their booking', async () => {
    const response = await request(app)
      .post(`/api/bookings/${ownerBookingId}/cancel`)
      .set('Authorization', `Bearer ${createToken(ownerId, 'USER')}`)
      .send();

    expect(response.status).toBe(200);

    const [booking, event] = await Promise.all([
      prisma.booking.findUnique({ where: { id: ownerBookingId } }),
      prisma.event.findUnique({ where: { id: futureEventId } }),
    ]);

    expect(booking?.status).toBe('CANCELLED');
    expect(booking?.cancelledAt).toBeInstanceOf(Date);
    expect(event?.availableSeats).toBe(futureEvent.availableSeats + 2);
    expect(event?.totalSeats).toBe(futureEvent.totalSeats);
  });

  it('returns HTTP 403 when a different USER cancels someone else\'s booking', async () => {
    const response = await request(app)
      .post(`/api/bookings/${ownerBookingId}/cancel`)
      .set('Authorization', `Bearer ${createToken(otherUserId, 'USER')}`)
      .send();

    expect(response.status).toBe(403);
  });

  it('returns HTTP 403 when an ADMIN cancels another user\'s booking', async () => {
    const response = await request(app)
      .post(`/api/bookings/${ownerBookingId}/cancel`)
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`)
      .send();

    expect(response.status).toBe(403);
  });

  it('allows an ADMIN to cancel a booking they own', async () => {
    const response = await request(app)
      .post(`/api/bookings/${adminBookingId}/cancel`)
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`)
      .send();

    expect(response.status).toBe(200);
  });

  it('returns HTTP 409 when a booking is cancelled twice', async () => {
    await prisma.booking.update({
      where: { id: ownerBookingId },
      data: { status: 'CANCELLED', cancelledAt: new Date() },
    });

    const response = await request(app)
      .post(`/api/bookings/${ownerBookingId}/cancel`)
      .set('Authorization', `Bearer ${createToken(ownerId, 'USER')}`)
      .send();

    expect(response.status).toBe(409);
  });

  it('returns HTTP 400 when the event has already started', async () => {
    const response = await request(app)
      .post(`/api/bookings/${startedBookingId}/cancel`)
      .set('Authorization', `Bearer ${createToken(ownerId, 'USER')}`)
      .send();

    expect(response.status).toBe(400);
  });

  it('returns HTTP 404 for a non-existing booking ID', async () => {
    const response = await request(app)
      .post('/api/bookings/999999999/cancel')
      .set('Authorization', `Bearer ${createToken(ownerId, 'USER')}`)
      .send();

    expect(response.status).toBe(404);
  });

  it('returns a validation error for an invalid booking ID', async () => {
    const response = await request(app)
      .post('/api/bookings/not-an-id/cancel')
      .set('Authorization', `Bearer ${createToken(ownerId, 'USER')}`)
      .send();

    expect(response.status).toBe(400);
  });

  it('leaves booking status and availableSeats unchanged when cancellation is rejected', async () => {
    const before = await Promise.all([
      prisma.booking.findUnique({ where: { id: ownerBookingId } }),
      prisma.event.findUnique({ where: { id: futureEventId } }),
    ]);

    const response = await request(app)
      .post(`/api/bookings/${ownerBookingId}/cancel`)
      .set('Authorization', `Bearer ${createToken(otherUserId, 'USER')}`)
      .send();

    expect(response.status).toBe(403);

    const [booking, event] = await Promise.all([
      prisma.booking.findUnique({ where: { id: ownerBookingId } }),
      prisma.event.findUnique({ where: { id: futureEventId } }),
    ]);

    expect(booking?.status).toBe(before[0]?.status);
    expect(booking?.cancelledAt).toBe(before[0]?.cancelledAt);
    expect(event?.availableSeats).toBe(before[1]?.availableSeats);
  });

  it('updates the booking and inventory atomically on successful cancellation', async () => {
    const response = await request(app)
      .post(`/api/bookings/${ownerBookingId}/cancel`)
      .set('Authorization', `Bearer ${createToken(ownerId, 'USER')}`)
      .send();

    expect(response.status).toBe(200);

    const [booking, event] = await Promise.all([
      prisma.booking.findUnique({ where: { id: ownerBookingId } }),
      prisma.event.findUnique({ where: { id: futureEventId } }),
    ]);

    expect(booking).toEqual(expect.objectContaining({ status: 'CANCELLED', tickets: 2 }));
    expect(booking?.cancelledAt).not.toBeNull();
    expect(event).toEqual(
      expect.objectContaining({
        totalSeats: futureEvent.totalSeats,
        availableSeats: futureEvent.availableSeats + 2,
      }),
    );
  });
});
