import assert from 'node:assert/strict';
import test from 'node:test';
import { createApp } from '../src/app.js';
import { readConfig } from '../src/config.js';

test('Hello World remains available without PostgreSQL; readiness reports the missing dependency', async (t) => {
  const app = createApp();
  t.after(() => app.close());
  assert.equal((await app.inject('/health')).statusCode, 200);
  assert.equal((await app.inject('/api/hello')).json().message, 'Hello World');
  assert.equal((await app.inject('/ready')).statusCode, 503);
});

test('invalid message input is rejected before database access', async (t) => {
  const app = createApp();
  t.after(() => app.close());
  for (const text of ['', '   ', 'x'.repeat(281)]) {
    assert.equal((await app.inject({ method: 'POST', url: '/api/messages', payload: { text } })).statusCode, 400);
  }
  assert.equal((await app.inject({ method: 'POST', url: '/api/messages', payload: { text: 'Hello' } })).statusCode, 503);
});

test('trial and production do not expose unauthenticated demo data routes', async (t) => {
  for (const environment of ['trial', 'production']) {
    const app = createApp({ environment });
    t.after(() => app.close());
    assert.equal((await app.inject('/api/messages')).statusCode, 404);
    assert.equal((await app.inject({ method: 'POST', url: '/api/messages', payload: { text: 'Hello' } })).statusCode, 404);
    assert.equal((await app.inject('/api/hello')).json().environment, environment);
  }
});

test('environment mistakes fail rather than silently enabling development routes', () => {
  assert.throws(() => readConfig({ APP_ENV: 'prodution' }), /APP_ENV/);
  assert.throws(() => readConfig({ PORT: 'NaN' }), /PORT/);
});
