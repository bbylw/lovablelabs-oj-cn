# OJ (lovablelabs-oj-cn)

基于 [lovablelabs/oj](https://github.com/lovablelabs/oj)（`v0.5.20`）构建的 OJ 网站。

在线地址：[https://lovable-oj.ndjp.net](https://lovable-oj.ndjp.net)

## 技术栈

- **React 19** (`19.3.1`)
- **oj** (`0.5.20` — Rust 原生下一代前端构建工具)
- **pnpm** (`12.21.0`)
- **TypeScript 7** (`7.1.2`) + `oj typecheck` (`tsrs`)
- **Vanilla CSS**（无 TailwindCSS，可直接走 `oj` 零引擎快路径）

## 设计主题

**鲜榨橙汁 × 精密工业美学（Fresh-Pressed Citrus & Precision Rust）**
- 浅色「晨间鲜榨」：`#FAF7F2` 暖白纸感背景 + `#F25C05` 瓦伦西亚橙 + `#161412` 碳黑墨色
- 深色「暗夜编译」：`#141210` 暖浓缩咖啡暗底 + `#FF7A2F` 亮橙强调（无紫色）
- 交互模块：
  - **零引擎开发服务器模拟器**：实时切换缓存/配置/插件宿主条件，查看 `39ms / 42MB / 0 V8 线程` 启动差异与 `DEBUG=oj:boot` 日志
  - **性能基准实验室**：1k / 5k / 10k 组件规模、6 项核心指标、`p50`/`p95` 尾延迟与完整原始数据表
  - **Rust 内核架构管线**：6 个阶段深度拆解（`static_config.rs` / `oxc` / `lightningcss` / `rolldown` / `tsrs` / `oj_deno_runtime`）
  - **AI 与全栈工作流演练台**：`--viewer-bridge`、运行时 `POST /@oj/env`、TanStack Start 路由树、流式 SSR & `--source-tags`、`oj typecheck` / `oj lint`

## 前置依赖：安装 `oj` CLI

> 注意：npm 上的 `oj` 包（0.9.x）与本项目无关。请通过以下任一方式安装官方 Rust 二进制：

```sh
# macOS / Linux (Homebrew)
brew install lovable-oj

# Cargo (crates.io)
cargo install oj --locked

# Arch Linux (AUR)
yay -S lovable-oj-bin

# 或直接从 GitHub Releases 下载预编译包
# https://github.com/lovablelabs/oj/releases/tag/v0.5.20
```

## 本地开发与构建

```sh
# 安装依赖
pnpm install

# 启动开发服务器 (http://localhost:5199)
pnpm dev

# 运行 Rust 原生 TypeScript 7 类型检查
pnpm typecheck

# 生产构建 (输出至 ./dist)
pnpm build

# 预览生产构建产物 (http://localhost:4173)
pnpm preview
```

## 自定义域与部署（GitHub Pages）

项目已内置 [public/CNAME](public/CNAME)（`lovable-oj.ndjp.net`）及自动部署工作流 [.github/workflows/deploy.yml](.github/workflows/deploy.yml)：

1. 在 DNS 服务商处添加记录：`CNAME` `lovable-oj` → `bbylw.github.io`
2. 推送代码到 `main` 分支后，在 GitHub 仓库 **Settings → Pages → Build and deployment** 中将 **Source** 设为 **GitHub Actions**
3. 自定义域绑定为 `lovable-oj.ndjp.net`，待证书签发后开启 **Enforce HTTPS**

## 开源协议

MIT，内容与性能数据严格对齐 [lovablelabs/oj v0.5.20](https://github.com/lovablelabs/oj)。