import jwt from 'jsonwebtoken';
import type { SignOptions } from 'jsonwebtoken';
import request from 'supertest';
import { app } from '../../src/app';
import { env } from '../../src/config/env';
import { prisma } from '../../src/lib/prisma';

const testUsers = {
  user: {
    name: 'Neha User',
    email: 'neha.middleware@example.com',
    passwordHash: 'test-only-password-hash',
  },
  admin: {
    name: 'Arjun Admin',
    email: 'arjun.middleware@example.com',
    passwordHash: 'test-only-password-hash',
  },
};

const testEmails = [testUsers.user.email, testUsers.admin.email];

async function removeTestUsers() {
  await prisma.user.deleteMany({
    where: { email: { in: testEmails } },
  });
}

async function createTestUsers() {
  await prisma.user.createMany({
    data: [
      { ...testUsers.user },
      { ...testUsers.admin, role: 'ADMIN' },
    ],
  });
}

function createToken(
  userId: number,
  role: 'USER' | 'ADMIN' = 'USER',
  expiresIn: SignOptions['expiresIn'] = '1h',
) {
  return jwt.sign({ userId, role }, env.JWT_SECRET, { expiresIn });
}

let userId: number;
let adminId: number;

beforeAll(async () => {
  await removeTestUsers();
  await createTestUsers();

  const users = await prisma.user.findMany({
    where: { email: { in: testEmails } },
    select: { id: true, email: true },
  });

  userId = users.find((user) => user.email === testUsers.user.email)!.id;
  adminId = users.find((user) => user.email === testUsers.admin.email)!.id;
});

afterAll(async () => {
  await removeTestUsers();
  await prisma.$disconnect();
});

describe('authentication middleware', () => {

  it('returns HTTP 401 when the Authorization header is missing', async () => {
    const response = await request(app).get('/api/test/protected');

    expect(response.status).toBe(401);
  });

  it('returns HTTP 401 for an invalid Bearer token', async () => {
    const response = await request(app)
      .get('/api/test/protected')
      .set('Authorization', 'Bearer invalid-token');

    expect(response.status).toBe(401);
  });

  it('returns HTTP 401 for an expired JWT', async () => {
    const expiredToken = createToken(userId, 'USER', '-1s');
    const response = await request(app)
      .get('/api/test/protected')
      .set('Authorization', `Bearer ${expiredToken}`);

    expect(response.status).toBe(401);
  });

  it('fetches the current user and attaches safe user data to the request', async () => {
    const token = createToken(userId);
    const response = await request(app)
      .get('/api/test/protected')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(200);
    expect(response.body.user).toMatchObject({
      name: testUsers.user.name,
      email: testUsers.user.email,
      role: 'USER',
    });
    expect(response.body.user).not.toHaveProperty('passwordHash');
  });

  it('returns HTTP 401 when the JWT user no longer exists', async () => {
    const temporaryUser = await prisma.user.create({
      data: {
        name: 'Temporary User',
        email: 'temporary.middleware@example.com',
        passwordHash: 'test-only-password-hash',
      },
    });
    const token = createToken(temporaryUser.id);

    await prisma.user.delete({ where: { id: temporaryUser.id } });

    const response = await request(app)
      .get('/api/test/protected')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(401);
  });

  it('uses the current database role when the user role changes', async () => {
    const token = createToken(adminId, 'ADMIN');

    await prisma.user.update({
      where: { id: adminId },
      data: { role: 'USER' },
    });

    const response = await request(app)
      .get('/api/test/admin')
      .set('Authorization', `Bearer ${token}`);

    expect(response.status).toBe(403);
  });
});

describe('authorization middleware', () => {
  beforeAll(async () => {
    await prisma.user.update({
      where: { id: adminId },
      data: { role: 'ADMIN' },
    });
  });

  it('allows an ADMIN user to access an ADMIN-only route', async () => {
    const response = await request(app)
      .get('/api/test/admin')
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`);

    expect(response.status).toBe(200);
  });

  it('returns HTTP 403 when a USER accesses an ADMIN-only route', async () => {
    const response = await request(app)
      .get('/api/test/admin')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`);

    expect(response.status).toBe(403);
  });

  it('returns HTTP 401 for an unauthenticated request to an ADMIN-only route', async () => {
    const response = await request(app).get('/api/test/admin');

    expect(response.status).toBe(401);
  });

  it('supports USER and ADMIN as required roles', async () => {
    const userResponse = await request(app)
      .get('/api/test/user-or-admin')
      .set('Authorization', `Bearer ${createToken(userId, 'USER')}`);
    const adminResponse = await request(app)
      .get('/api/test/user-or-admin')
      .set('Authorization', `Bearer ${createToken(adminId, 'ADMIN')}`);

    expect(userResponse.status).toBe(200);
    expect(adminResponse.status).toBe(200);
  });
});
