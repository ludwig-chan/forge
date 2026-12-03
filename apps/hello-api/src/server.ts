import { createApp } from './app.js';
import { readConfig } from './config.js';
import { createDatabase } from './database.js';

const config = readConfig();
const app = createApp({
  environment: config.environment,
  origins: config.origins,
  database: config.databaseUrl ? createDatabase(config.databaseUrl) : undefined,
  logger: true,
});

for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => { void app.close().catch(() => { process.exitCode = 1; }); });
}

try { await app.listen({ host: config.host, port: config.port }); }
catch (error) { app.log.error(error); await app.close(); process.exitCode = 1; }
