# Forge

- This is a pnpm/Turborepo monorepo. Each app owns its build and deployment.
- Use Node from `.nvmrc` and pnpm from `packageManager`; keep the lockfile committed.
- Web: React/Vite. Mobile: Expo/React Native. API: Fastify/TypeScript. Database: PostgreSQL.
- Keep changes small. Extract shared business code only after actual reuse appears.
- Never mix development data with trial/customer data. Do not reset or delete customer databases.
- Read `docs/architecture.md` and `docs/environments.md` before changing deployment boundaries.
- Never commit real environment files, credentials, signing files, or customer data.
- Run `pnpm check` and relevant builds. Report native/device/cloud checks separately from JS bundle checks.
- Do not deploy or create remote repositories unless requested. The initial scaffold is local-only.
