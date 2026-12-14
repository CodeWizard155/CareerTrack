// Integration tests against a separate local test database (never the dev DB).
import mongoose from 'mongoose';
import request from 'supertest';

process.env.NODE_ENV = 'test';
process.env.JWT_SECRET = 'test-secret';
const TEST_URI = process.env.MONGO_URI_TEST || 'mongodb://127.0.0.1:27017/careertrack_test';

const { default: app } = await import('../src/app.js');

const agentA = request.agent(app);
const agentB = request.agent(app);

beforeAll(async () => {
  await mongoose.connect(TEST_URI);
  await mongoose.connection.dropDatabase();
  await agentA.post('/api/auth/register').send({ name: 'Alice', email: 'alice@test.com', password: 'secret1' });
  await agentB.post('/api/auth/register').send({ name: 'Bob', email: 'bob@test.com', password: 'secret2' });
});

afterAll(async () => {
  await mongoose.connection.dropDatabase();
  await mongoose.disconnect();
});

describe('auth', () => {
  test('rejects duplicate email', async () => {
    const res = await request(app).post('/api/auth/register').send({ name: 'A', email: 'alice@test.com', password: 'secret1' });
    expect(res.status).toBe(409);
  });

  test('rejects short password and bad email', async () => {
    expect((await request(app).post('/api/auth/register').send({ name: 'A', email: 'x@y.com', password: '1' })).status).toBe(400);
    expect((await request(app).post('/api/auth/register').send({ name: 'A', email: 'nope', password: 'secret1' })).status).toBe(400);
  });

  test('login sets httpOnly cookie and never returns the password', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'alice@test.com', password: 'secret1' });
    expect(res.status).toBe(200);
    expect(res.headers['set-cookie'][0]).toMatch(/token=.*HttpOnly/);
    expect(res.body.data.password).toBeUndefined();
  });

  test('wrong password is 401', async () => {
    const res = await request(app).post('/api/auth/login').send({ email: 'alice@test.com', password: 'wrong12' });
    expect(res.status).toBe(401);
  });

  test('protected routes need a token', async () => {
    expect((await request(app).get('/api/applications')).status).toBe(401);
    expect((await request(app).get('/api/auth/me')).status).toBe(401);
  });

  test('me returns the logged-in user', async () => {
    const res = await agentA.get('/api/auth/me');
    expect(res.status).toBe(200);
    expect(res.body.data.email).toBe('alice@test.com');
  });
});

describe('applications, interviews, recruiters', () => {
  let appId;

  test('validates required fields', async () => {
    const res = await agentA.post('/api/applications').send({ company: 'Acme' });
    expect(res.status).toBe(400);
  });

  test('creates, lists, filters and updates an application', async () => {
    const created = await agentA.post('/api/applications')
      .send({ company: 'Acme', jobTitle: 'Intern', jobType: 'Internship', status: 'Applied', user: 'ignored' });
    expect(created.status).toBe(201);
    appId = created.body.data._id;

    const list = await agentA.get('/api/applications?status=Applied&search=acm');
    expect(list.body.data).toHaveLength(1);

    const bad = await agentA.put(`/api/applications/${appId}`).send({ status: 'NotAStatus' });
    expect(bad.status).toBe(400);

    const upd = await agentA.put(`/api/applications/${appId}`).send({ status: 'Interview' });
    expect(upd.body.data.status).toBe('Interview');
  });

  test("users cannot see or change each other's records", async () => {
    expect((await agentB.get('/api/applications')).body.data).toHaveLength(0);
    expect((await agentB.get(`/api/applications/${appId}`)).status).toBe(404);
    expect((await agentB.put(`/api/applications/${appId}`).send({ status: 'Offer' })).status).toBe(404);
    expect((await agentB.delete(`/api/applications/${appId}`)).status).toBe(404);
    const iv = await agentB.post('/api/interviews')
      .send({ application: appId, dateTime: '2030-01-01T10:00:00Z', round: 'HR', type: 'Video' });
    expect(iv.status).toBe(400);
  });

  test('interview CRUD and cascade delete with its application', async () => {
    const iv = await agentA.post('/api/interviews')
      .send({ application: appId, dateTime: '2030-01-01T10:00:00Z', round: 'HR', type: 'Video' });
    expect(iv.status).toBe(201);
    expect(iv.body.data.application.company).toBe('Acme');

    expect((await agentA.get('/api/interviews?when=upcoming')).body.data).toHaveLength(1);
    expect((await agentA.get('/api/dashboard')).body.data.upcomingInterviews).toHaveLength(1);

    expect((await agentA.delete(`/api/applications/${appId}`)).status).toBe(200);
    expect((await agentA.get('/api/interviews')).body.data).toHaveLength(0);
  });

  test('recruiter CRUD with validation', async () => {
    expect((await agentA.post('/api/recruiters').send({ name: 'R', email: 'bad' })).status).toBe(400);
    const r = await agentA.post('/api/recruiters').send({ name: 'Rita', email: 'rita@acme.io' });
    expect(r.status).toBe(201);
    const id = r.body.data._id;
    expect((await agentA.put(`/api/recruiters/${id}`).send({ phone: '+1 555 0100' })).body.data.phone).toBe('+1 555 0100');
    expect((await agentB.get(`/api/recruiters/${id}`)).status).toBe(404);
    expect((await agentA.delete(`/api/recruiters/${id}`)).status).toBe(200);
  });

  test('invalid id returns 404', async () => {
    expect((await agentA.get('/api/recruiters/not-an-id')).status).toBe(404);
  });
});
