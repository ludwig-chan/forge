# Forge Hello Web

React + TypeScript + Vite 网站。

从仓库根目录运行 `pnpm setup`，然后 `pnpm dev`。

页面通过 `/api` 调用独立的 Fastify 后端。本地 Vite 会代理这些请求；生产部署需要反向代理或设置 `VITE_API_URL`。

完整说明见 [仓库 README](../../README.md)。
