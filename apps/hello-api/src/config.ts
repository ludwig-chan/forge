export function readConfig(env: NodeJS.ProcessEnv = process.env) {
  const environment = env.APP_ENV ?? 'development';
  if (!['development', 'trial', 'production'].includes(environment)) {
    throw new Error('APP_ENV must be development, trial, or production');
  }
  const port = Number(env.PORT ?? 3001);
  if (!Number.isInteger(port) || port < 1 || port > 65535) throw new Error('Invalid PORT');
  const origins = (env.CORS_ORIGINS ?? 'http://localhost:5173,http://127.0.0.1:5173')
    .split(',').map((origin) => origin.trim()).filter(Boolean);
  return { environment, port, origins, host: env.HOST ?? '127.0.0.1', databaseUrl: env.DATABASE_URL };
}
