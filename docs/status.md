# Hello World 验证记录

日期：2026-12-03。环境：当前 Linux 开发机器，Node 22.23.5，pnpm 12.25.1。

## 已验证

- 依赖安装成功，`pnpm install --frozen-lockfile` 成功。
- 静态检查无警告、无错误；四个 workspace 包的类型检查通过。
- 5 个 API 测试全部通过，包含真实 PostgreSQL 持久化读写。
- Forge 独立 PostgreSQL 18 开发容器启动、健康检查、迁移及重复迁移通过。
- 网站生产静态构建、API TypeScript 构建通过。
- Android 与 iOS 的 JS/Hermes bundle 均成功导出。
- Expo SDK 依赖检查通过，Expo Doctor 20/20 检查通过。
- `pnpm dev` 能同时启动网站与 API。
- HTTP 验证：网页返回 200，Vite `/api` 代理可用，API 返回 Hello World；通过代理保存及读回 PostgreSQL 示例记录成功。
- 编译后的 API 可以独立启动，trial 模式正确隐藏匿名演示数据接口。
- Expo development/trial/production 配置分别解析成功，应用标识独立，开发 HTTP 插件仅在 development 加载。
- 本地 Git 仓库已初始化为 main；远程 origin 配置为 `git@github.com:ludwig-chan/forge.git`。

## 尚未验证或尚未配置

- 没有执行浏览器自动化或实体 Android/iPhone 界面测试。
- JS bundle 导出不是原生编译；没有生成 APK、AAB、IPA。
- Expo 云构建未执行，Expo 项目、账号 token、应用签名及 Apple 凭据待配置。
- GitHub Actions 文件已提供，未在 GitHub runner 上执行。
- 没有部署试运营或生产环境，没有接入真实客户数据。
- 登录、统一账号、业务权限、文件存储等公共能力尚未实现。

本地联调服务验证后停止；开发数据库停止后保留专用数据卷。重新启动按根 README 执行。数据库中可能保留一条 Hello World 演示记录。
