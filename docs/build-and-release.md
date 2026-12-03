# 构建与发布

## 本地与 CI

`pnpm build` 构建共享类型、Web 静态资源、API JavaScript 和 Android JS bundle。`pnpm --filter @forge/hello-mobile build:ios` 验证 iOS JS bundle。这些步骤不需要 Xcode，但也不生成原生 APK/IPA。

移动端脚本统一设置 `--max-workers 1`，包括开发启动和两端 JS bundle 导出，以控制当前 2 核、小内存开发机器上的并发。此参数不是内存或 CPU 使用率的硬上限；Turborepo 仍可能并行构建其他包，资源紧张时应分别构建，或将完整构建交给 CI。Expo 云构建的资源配置与这些本地脚本分别管理。

`.github/workflows/ci.yml` 对仓库执行依赖锁定安装、检查、构建、真实 PostgreSQL 读写测试，并验证 iOS JS bundle。第一次推送 GitHub 后仍需确认托管 runner 实际执行结果。

API 构建产物为 `apps/hello-api/dist`。运行时需要该应用的生产依赖、包清单和运行环境。SQL 迁移独立执行；源码中的迁移命令通过 tsx 运行，不能把 dist 一个目录当成完整发布包。

Web 构建产物为 `apps/hello-web/dist`，需要静态服务器和同源 `/api` 反向代理，或者构建时设置公开的 `VITE_API_URL`。Vite 的 proxy 仅用于本地 dev/preview，不会被写进生产静态文件。

当前没有自动公网部署和生产镜像；独立构建不等于已经提供完整生产发布设施。

## 原生云构建（尚待账号配置）

`apps/hello-mobile/eas.json` 提供 development、trial、production 三种构建配置。development/trial 的 Android 生成 APK，production 生成 AAB；iOS 由 Expo 的 macOS 构建环境处理。

启用步骤：

开发、试运营、生产 App 使用不同的应用标识和 URL scheme（`.dev`、`.trial`、正式标识），便于在同一手机上区分安装；正式发布前仍需替换当前示例命名。

1. 先确定正式应用标识，替换当前示例 `com.forge.hello` 及开发变体。
2. 在 App 目录运行 `pnpm dlx eas-cli@latest init`，建立属于自己的 Expo 项目。
3. 配置签名凭据；iOS 真机分发还需相应 Apple 账号、证书和设备或商店分发配置。
4. 在 GitHub 配置 `EXPO_TOKEN` secret，以及 `EAS_PROJECT_ID`、`MOBILE_API_URL` repository variables。
5. `MOBILE_API_URL` 必须是可达的 HTTPS API；当前示例并没有已部署的客户 API。
6. 手动执行 Mobile Build workflow，选择平台与 profile；它只提交构建任务，不自动上架商店。

云构建可能消耗服务免费额度或产生费用；Hello World 阶段未提交任何云构建任务。

每个新增 App 使用独立的 Expo 项目、应用标识和构建配置。此 workflow 目前仅针对 hello-mobile，增加产品时扩展选择项，不自动打包整个仓库。
