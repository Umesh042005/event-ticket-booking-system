import bcrypt from 'bcrypt';
import request from 'supertest';
import { app } from '../../src/app';
import { prisma } from '../../src/lib/prisma';

const testUser = {
  name: 'Amit Kumar',
  email: 'amit.login@example.com',
  password: 'StrongPass123',
};

async function createTestUser() {
  const passwordHash = await bcrypt.hash(testUser.password, 12);

  await prisma.user.create({
    data: {
      name: testUser.name,
      email: testUser.email,
      passwordHash,
    },
  });
}

async function removeTestUser() {
  await prisma.user.deleteMany({
    where: { email: testUser.email },
  });
}

describe('POST /api/auth/login', () => {
  beforeAll(async () => {
    await removeTestUser();
    await createTestUser();
  });

  afterAll(async () => {
    await removeTestUser();
    await prisma.$disconnect();
  });

  it('returns HTTP 200 for a registered user with the correct credentials', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: testUser.email, password: testUser.password });

    expect(response.status).toBe(200);
  });

  it('returns a JWT token and safe user information with the user role', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: testUser.email, password: testUser.password });

    expect(response.status).toBe(200);
    expect(response.body.token).toEqual(expect.any(String));
    expect(response.body.user).toMatchObject({
      name: testUser.name,
      email: testUser.email,
      role: 'USER',
    });
  });

  it('does not expose passwordHash or the plain-text password', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: testUser.email, password: testUser.password });

    expect(response.status).toBe(200);

    const serializedResponse = JSON.stringify(response.body);
    expect(serializedResponse).not.toContain('passwordHash');
    expect(serializedResponse).not.toContain(testUser.password);
  });

  it('returns HTTP 401 for an unknown email', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: 'unknown.login@example.com', password: testUser.password });

    expect(response.status).toBe(401);
  });

  it('returns HTTP 401 for an incorrect password', async () => {
    const response = await request(app)
      .post('/api/auth/login')
      .send({ email: testUser.email, password: 'WrongPass123' });

    expect(response.status).toBe(401);
  });

  it('does not reveal whether the email or password was incorrect', async () => {
    const unknownEmailResponse = await request(app)
      .post('/api/auth/login')
      .send({ email: 'unknown.login@example.com', password: testUser.password });
    const incorrectPasswordResponse = await request(app)
      .post('/api/auth/login')
      .send({ email: testUser.email, password: 'WrongPass123' });

    expect(unknownEmailResponse.status).toBe(401);
    expect(incorrectPasswordResponse.status).toBe(401);
    expect(unknownEmailResponse.body).toEqual(incorrectPasswordResponse.body);
  });

  it.each([
    ['email is invalid', { email: 'not-an-email', password: testUser.password }],
    ['email is missing', { password: testUser.password }],
    ['password is missing', { email: testUser.email }],
  ])('returns a validation error when %s', async (_caseName, payload) => {
    const response = await request(app)
      .post('/api/auth/login')
      .send(payload);

    expect(response.status).toBe(400);
  });
});
