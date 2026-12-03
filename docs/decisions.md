# 初始选型记录

日期：2026-12-03。

| 项目 | 结论及原因 |
| --- | --- |
| 项目名 | Forge，持续容纳真实产品，不仅是 starter/template |
| 技术语言 | 接受 TypeScript 全栈；Go 是早期候选，不是硬要求 |
| 成品全栈模板 | 不采用 create-t3-turbo；避免引入其预选的认证、部署和预览依赖 |
| 初始化 | 使用 Vite 与 Expo 官方生成器，再接入最小 workspace |
| Monorepo | pnpm workspace + Turborepo；工具不是业务框架 |
| Web | React + Vite；独立 UI、独立静态构建 |
| App | Expo；安卓优先，iOS 配置和远程编译路径预留 |
| API | Fastify；每个产品可以有独立后端，先不引入分布式基础设施 |
| 数据库 | PostgreSQL；统一关系型存储默认选择，多种业务可复用，暂不维护多数据库兼容层 |
| 环境 | 开发与真实客户试运营隔离，即使同机也不混用数据 |
| 构建 | GitHub Actions 运行检查；原生包可由 Actions 触发 Expo 云构建 |
| 账号中心 | 延后实现，后续评估现成身份系统；保留统一身份、分产品授权的目标 |
| 公共封装 | 遇到真实重复后再抽取，不先造通用业务平台 |

## 初始化来源

- Vite：`create-vite@9.4.0` 的 `react-ts` 模板。
- Expo：`create-expo-app@5.0.0` 的 `blank-typescript` 模板（生成时为 SDK 58）。
- 生成器默认代码已替换为 Forge Hello World；依赖锁定到 `pnpm-lock.yaml`。
- 官方移动模板生成的 Expo 开发指导保留在 `apps/hello-mobile/AGENTS.md`。

上述版本是本次创建的记录，不是对后续最新版本的承诺。升级先检查 Expo SDK 的兼容矩阵及各端构建结果。

机器已有其他项目的 PostgreSQL/Redis 容器，Forge 不复用其账号和数据，新建独立开发数据库。用户提供的 GitHub 仓库为 `ludwig-chan/forge`，未部署公网服务。
