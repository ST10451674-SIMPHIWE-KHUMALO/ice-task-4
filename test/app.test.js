const test = require('node:test');
const assert = require('node:assert/strict');
const request = require('supertest');
const app = require('../src/app');

test('GET /api/health reports service health', async () => {
  const response = await request(app).get('/api/health');
  assert.equal(response.status, 200);
  assert.deepEqual(response.body, { status: 'ok' });
});

test('unknown routes return JSON 404', async () => {
  const response = await request(app).get('/not-a-route');
  assert.equal(response.status, 404);
  assert.match(response.body.message, /Route not found/);
});

test('protected routes reject missing bearer tokens', async () => {
  const response = await request(app).get('/api/users/me');
  assert.equal(response.status, 401);
  assert.match(response.body.message, /bearer token/i);
});
