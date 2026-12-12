import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';

const validRegistration = {
  name: 'Rahul Sharma',
  email: 'rahul@example.com',
  password: 'StrongPass123',
};

const testEmails = [validRegistration.email];

async function removeTestUsers() {
  await prisma.user.deleteMany({
    where: {
      email: {
        in: testEmails,
      },
    },
  });
}

describe('POST /api/auth/register', () => {
  beforeEach(async () => {
    await removeTestUsers();
  });

  afterEach(async () => {
    await removeTestUsers();
  });

  afterAll(async () => {
    await prisma.$disconnect();
  });

  it('creates a user with valid registration data', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send(validRegistration);

    expect(response.status).toBe(201);

    const user = await prisma.user.findUnique({
      where: { email: validRegistration.email },
    });

    expect(user).not.toBeNull();
    expect(user?.name).toBe(validRegistration.name);
    expect(user?.email).toBe(validRegistration.email);
  });

  it('returns HTTP 201 for a successful registration', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send(validRegistration);

    expect(response.status).toBe(201);
  });

  it('stores the password as a bcrypt hash and assigns USER by default', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send(validRegistration);

    expect(response.status).toBe(201);

    const user = await prisma.user.findUnique({
      where: { email: validRegistration.email },
    });

    expect(user?.passwordHash).toMatch(/^\$2[aby]\$\d{2}\$/);
    expect(user?.passwordHash).not.toBe(validRegistration.password);
    expect(user?.role).toBe('USER');
  });

  it('never exposes passwordHash or the original password in the response', async () => {
    const response = await request(app)
      .post('/api/auth/register')
      .send(validRegistration);

    expect(response.status).toBe(201);

    const serializedResponse = JSON.stringify(response.body);
    expect(serializedResponse).not.toContain('passwordHash');
    expect(serializedResponse).not.toContain(validRegistration.password);
  });

  it('returns HTTP 409 when the email is already registered', async () => {
    const firstResponse = await request(app)
      .post('/api/auth/register')
      .send(validRegistration);

    expect(firstResponse.status).toBe(201);

    const duplicateResponse = await request(app)
      .post('/api/auth/register')
      .send(validRegistration);

    expect(duplicateResponse.status).toBe(409);
  });

  it.each([
    ['name is missing', { email: validRegistration.email, password: validRegistration.password }],
    ['name is too short', { ...validRegistration, name: 'R' }],
    ['email is invalid', { ...validRegistration, email: 'not-an-email' }],
    ['password is missing', { name: validRegistration.name, email: validRegistration.email }],
    ['password is too short', { ...validRegistration, password: 'short' }],
  ])('returns a validation error when %s', async (_caseName, payload) => {
    const response = await request(app)
      .post('/api/auth/register')
      .send(payload);

    expect(response.status).toBe(400);
  });
});
