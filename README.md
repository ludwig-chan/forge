# Forge

一个用于持续开发多个独立网站、App 和后端的轻量 monorepo。先把 Hello World 跑通，再根据真实需求提取公共能力。

当前包含 React/Vite 网站、Expo/React Native App、Fastify API、PostgreSQL 开发数据库、独立构建命令和 GitHub Actions 检查。没有登录、权限平台或第三方识别功能。

## 快速开始

需要 Node.js（版本见 `.nvmrc`）、pnpm（版本见 `package.json`）。数据库演示另需 Docker Compose。

```bash
nvm install
nvm use
npm install --global pnpm@12.25.1
pnpm install --frozen-lockfile
pnpm setup
pnpm dev
```

- 网站：<http://127.0.0.1:5173>
- API Hello World：<http://127.0.0.1:3001/api/hello>
- API 存活检查：<http://127.0.0.1:3001/health>
- API 数据库就绪检查：<http://127.0.0.1:3001/ready>（数据库未启动时返回 503）

`pnpm setup` 只创建缺失的 `.env`，不覆盖已有配置。网页可以在数据库未启动时显示 Hello World；点击“重新连接”会请求 Fastify。

## 验证数据库读写

```bash
pnpm db:up
pnpm db:migrate
pnpm dev
```

在网站或 App 中保存问候，再读取记录。数据保存在独立的 `forge-dev_postgres-data` 数据卷中，最近 20 条显示在页面上。`pnpm db:stop` 停止 Forge 数据库但保留数据。不要对客户环境执行清库命令。

开发数据库绑定 `127.0.0.1:15432`，不连接机器上其他项目的数据库。根 `.env` 改动数据库账号或端口后，需要同步修改 `apps/hello-api/.env`；已有数据卷的账号不会因修改环境变量自动改变。

## 运行 App

```bash
pnpm dev:mobile
```

移动端启动和 Android/iOS JS bundle 导出脚本默认使用 `--max-workers 1`，控制小内存服务器上的 Metro 并行处理数量，无需每次手动添加参数。这不是整个进程的内存上限，也不限制其他服务。按需启动 Metro，避免在这台机器上同时进行依赖安装、多个构建和客户服务发布。

使用与当前 SDK 兼容的 Expo Go 或开发构建。App 与网页是独立入口，没有用网页套壳。

- 本机安卓模拟器：默认 API 地址 `http://10.0.2.2:3001`。
- 实体手机：修改 `apps/hello-mobile/.env` 的 `EXPO_PUBLIC_API_URL` 为手机可达的服务器地址，局域网调试时还需将 API 的 `HOST` 设置为 `0.0.0.0`。不要向公网开放开发 API。
- 远程服务器：Metro 与 API 都需要手机可达。Expo 的 Metro tunnel 不会自动代理 Fastify；优先通过受控 HTTPS 地址调试 API。
- iOS 模拟器（Mac）：API 在同一台 Mac 时可使用 `http://localhost:3001`。实体 iPhone 的 HTTP 局域网访问受系统网络策略影响，优先使用 HTTPS。
- 更改 `EXPO_PUBLIC_*` 后重启 Metro；这些变量会打包到客户端，绝不能存密钥。

## 常用命令

| 命令 | 用途 |
| --- | --- |
| `pnpm dev` | 同时启动网站和 API |
| `pnpm dev:web` / `pnpm dev:api` | 分别启动网站 / API |
| `pnpm dev:mobile` | 启动 Expo Metro |
| `pnpm check` | 静态检查、类型检查、API 测试 |
| `pnpm build` | 构建共享类型、网站、API 和 Android JS bundle |
| `pnpm --filter @forge/hello-mobile build:ios` | 验证 iOS JS bundle |
| `pnpm --filter @forge/hello-web build` | 单独构建网站（先构建 contracts） |
| `pnpm --filter @forge/hello-api start` | 运行已构建 API |

Android/iOS JS bundle 验证**不等于**生成 APK/IPA，也不等于真机验证。云构建说明见 [构建与发布](docs/build-and-release.md)。

## 目录

```text
apps/
  hello-web/       独立网站
  hello-mobile/    一个 App 的 Android / iOS 代码
  hello-api/       独立后端及其数据库迁移
packages/
  contracts/      示例 API 的公开类型
scripts/         本地环境初始化
deploy/          仅限开发的数据库 Compose
docs/            架构、环境、选型、发布说明
.github/workflows/
```

每增加一个产品，只增加它真正需要的客户端和后端。多个 App 独立命名、打包和发版；同一 App 的 Android/iOS 是两个平台版本。

架构和讨论结论见 [架构](docs/architecture.md)、[环境与迁移](docs/environments.md)、[选型记录](docs/decisions.md)。验证结果见 [当前状态](docs/status.md)。
