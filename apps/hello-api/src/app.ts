import Fastify from 'fastify';
import cors from '@fastify/cors';
import type { CreateMessageRequest, HelloResponse } from '@forge/contracts';
import type { Database } from './database.js';

export function createApp(options: {
  environment?: string;
  origins?: string[];
  database?: Database;
  logger?: boolean;
} = {}) {
  const app = Fastify({ logger: options.logger ?? false, bodyLimit: 16 * 1024 });
  const database = options.database;
  app.register(cors, { origin: options.origins ?? [] });
  app.get('/health', async () => ({ status: 'ok' }));
  app.get('/api/hello', async (): Promise<HelloResponse> => ({
    message: 'Hello World', service: 'forge-hello-api', environment: options.environment ?? 'development',
  }));
  app.get('/ready', async (_request, reply) => {
    if (!database) return reply.code(503).send({ status: 'unavailable', message: 'Database not configured' });
    try { await database.ping(); return { status: 'ok' }; }
    catch { return reply.code(503).send({ status: 'unavailable', message: 'Database unavailable' }); }
  });

  // This unauthenticated demonstration is for local development only.
  if ((options.environment ?? 'development') === 'development') {
    app.get('/api/messages', async (_request, reply) => {
      if (!database) return reply.code(503).send({ message: 'Database not configured' });
      return { messages: await database.list() };
    });
    app.post<{ Body: CreateMessageRequest }>('/api/messages', {
      schema: {
        body: { type: 'object', required: ['text'], additionalProperties: false,
          properties: { text: { type: 'string', minLength: 1, maxLength: 280, pattern: '\\S' } } },
      },
    }, async (request, reply) => {
      if (!database) return reply.code(503).send({ message: 'Database not configured' });
      return reply.code(201).send(await database.create(request.body.text.trim()));
    });
  }
  app.setErrorHandler((error, request, reply) => {
    if (error instanceof Error && 'validation' in error && error.validation) {
      return reply.code(400).send({ message: 'Text must contain 1–280 characters' });
    }
    if (error instanceof Error && 'statusCode' in error && typeof error.statusCode === 'number' && error.statusCode < 500) {
      return reply.code(error.statusCode).send({ message: 'Invalid request' });
    }
    request.log.error({ err: error }, 'Request failed');
    return reply.code(503).send({ message: 'Service unavailable; check database connection and migrations' });
  });
  app.addHook('onClose', async () => { await database?.close(); });
  return app;
}
