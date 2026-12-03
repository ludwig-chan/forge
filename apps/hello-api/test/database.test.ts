import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import test from 'node:test';
import pg from 'pg';
import { createApp } from '../src/app.js';
import { createDatabase } from '../src/database.js';

test('a message survives closing and reopening the API database connection', {
  skip: !process.env.TEST_DATABASE_URL,
}, async () => {
  const url = process.env.TEST_DATABASE_URL!;
  const text = `Forge integration ${randomUUID()}`;
  const first = createApp({ database: createDatabase(url) });
  let id: string | undefined;
  try {
    assert.equal((await first.inject('/ready')).statusCode, 200);
    const response = await first.inject({ method: 'POST', url: '/api/messages', payload: { text } });
    assert.equal(response.statusCode, 201);
    id = response.json().id;
  } finally { await first.close(); }
  const second = createApp({ database: createDatabase(url) });
  try {
    const response = await second.inject('/api/messages');
    assert.equal(response.statusCode, 200);
    assert.ok(response.json().messages.some((message: { id: string; text: string }) => message.id === id && message.text === text));
  } finally {
    await second.close();
    const cleanup = new pg.Client({ connectionString: url });
    await cleanup.connect();
    try { await cleanup.query('DELETE FROM hello_messages WHERE id = $1 AND text = $2', [id, text]); }
    finally { await cleanup.end(); }
  }
});
