import pg from 'pg';
import type { Message } from '@forge/contracts';

type MessageRow = Omit<Message, 'createdAt'> & { createdAt: Date };
const serialize = (row: MessageRow): Message => ({ ...row, createdAt: row.createdAt.toISOString() });

export function createDatabase(connectionString: string) {
  const pool = new pg.Pool({ connectionString, max: 5, connectionTimeoutMillis: 3000, query_timeout: 5000 });
  // Pool errors should not take down the Hello World endpoint or expose credentials.
  pool.on('error', () => console.error('An idle PostgreSQL connection failed'));
  return {
    async ping() { await pool.query('SELECT 1'); },
    async list(): Promise<Message[]> {
      const result = await pool.query<MessageRow>(
        'SELECT id::text, text, created_at AS "createdAt" FROM hello_messages ORDER BY created_at DESC, id DESC LIMIT 20',
      );
      return result.rows.map(serialize);
    },
    async create(text: string): Promise<Message> {
      const result = await pool.query<MessageRow>(
        'INSERT INTO hello_messages (text) VALUES ($1) RETURNING id::text, text, created_at AS "createdAt"', [text],
      );
      return serialize(result.rows[0]!);
    },
    close: () => pool.end(),
  };
}

export type Database = ReturnType<typeof createDatabase>;
