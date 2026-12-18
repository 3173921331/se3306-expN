# 实验三 Next.js 全栈博客站

基于 **Next.js 16 App Router + React 19 + TypeScript + Tailwind CSS** 的全栈博客项目，对应《实验三 Next.js 全栈博客站 实验指导书》任务一至任务十一。

- 仓库目录：`se3306-exp3/lab3-blog`
- 本地地址：<http://localhost:3000>
- 线上地址：<https://blog.lab3-blog.us.ci>
- 部署目标：腾讯云 EdgeOne Makers（海外区 + 自定义域名，免备案）

## 功能概览

- 文章列表：默认分页，每页 5 篇，可切换 5 / 10 / 20 篇
- 搜索：按标题、正文模糊匹配
- 分类过滤：分类按钮来自数据，不写死
- 排序：时间 / 点赞 / 浏览，支持升序、降序
- URL 状态：搜索、分类、分页、排序、每页篇数都写入 URL，刷新和分享不丢
- 文章详情：构建期预生成、局部预渲染（PPR）、加载骨架、错误边界
- 文章发布 / 编辑 / 删除：Server Actions + 服务端校验
- 点赞：乐观更新，按文章独立计数，浏览器 sessionStorage 记录已赞
- 浏览量：打开详情页自动 +1
- 评论：评论列表 + 表单，空昵称、空评论不写入
- 数据层：本地使用 Prisma + SQLite；EdgeOne 线上使用 EdgeOne Makers Blob 存储
- 404 页面、关于页、全站导航与页脚

## 技术栈

| 技术 | 版本 / 说明 |
| --- | --- |
| Next.js | 16.5.3（App Router、Server Components、Server Actions、Cache Components、PPR） |
| React / React DOM | 19.3.1 |
| TypeScript | 5.9.x |
| Tailwind CSS | 4.3.3 |
| TanStack Query | 5.108.7 |
| Prisma | 6.19.3 |
| SQLite | `prisma/dev.db` |
| EdgeOne Blob SDK | `@edgeone/pages-blob` 0.0.21 |
| 包管理器 | pnpm 12.5.1 |
| 运行环境 | Node.js 24.21.0（Windows 本地） |
| 部署 | 腾讯云 EdgeOne Makers + EdgeOne CLI 1.7.10 |

## 目录结构

```text
lab3-blog/
├── app/
│   ├── layout.tsx              # 全站外壳、metadata、导航、页脚、Query Provider
│   ├── page.tsx                # 首页
│   ├── about/page.tsx          # 关于页
│   ├── not-found.tsx           # 404
│   ├── Providers.tsx           # TanStack Query Provider
│   ├── actions.ts              # Server Actions：发布/编辑/删除/浏览/点赞/评论/评论校验
│   ├── api/posts/route.ts      # 文章列表接口（分类过滤）
│   ├── new/
│   │   ├── page.tsx
│   │   └── NewPostForm.tsx     # useActionState 发布表单
│   └── posts/
│       ├── layout.tsx          # 博客区子布局
│       └── [slug]/
│           ├── page.tsx        # 文章详情（PPR）
│           ├── loading.tsx     # 加载骨架
│           ├── error.tsx       # 错误边界
│           └── edit/page.tsx   # 编辑页
├── components/
│   ├── RemotePosts.tsx         # 客户端列表：分类、搜索、排序、分页、URL 同步
│   ├── LikeButton.tsx          # 点赞按钮（乐观更新）
│   ├── ViewCounter.tsx         # 详情页浏览量 +1
│   ├── Comments.tsx            # 评论列表（服务端组件）
│   └── CommentForm.tsx         # 评论表单（useActionState）
├── lib/
│   ├── types.ts                # Post / QueryOpts / Comment 类型
│   ├── posts.ts                # 文章数据层（Prisma / EdgeOne Blob 双实现）
│   ├── comments.ts             # 评论数据层（Prisma / EdgeOne Blob 双实现）
│   ├── db.ts                   # PrismaClient 单例（动态导入）
│   └── edgeone-blob.ts        # EdgeOne Blob 存储实现
├── prisma/
│   ├── schema.prisma           # Post / Comment 模型
│   ├── dev.db                  # 本地 SQLite 数据库
│   ├── seed.mjs                # 把 data/*.json 导入 SQLite
│   └── migrations/             # Prisma 迁移
├── scripts/
│   └── seed-edgeone.mjs        # 把 data/*.json 导入 EdgeOne Blob
├── data/                       # 本地文件数据库备份（已 .gitignore）
├── next.config.ts              # cacheComponents、partialPrefetching、Tailwind 配置
├── package.json
├── pnpm-workspace.yaml         # hoisted 布局 + Prisma 构建脚本放行
├── README.md
├── 实验报告.md
├── AI使用声明.md
└── ai-reviews.md
```

## 快速开始（本地）

### 1. 安装依赖

```bash
pnpm install
```

`postinstall` 会自动执行 `prisma generate`。

### 2. 初始化本地数据库

```bash
pnpm db:migrate
pnpm db:seed
```

- `db:migrate`：应用 `prisma/migrations`，生成 `prisma/dev.db`
- `db:seed`：读取 `data/posts.json`、`data/comments.json`，把数据补进 SQLite；已有记录不覆盖

如果 `data/` 目录不存在，种子脚本会使用内置的 6 篇初始文章。

### 3. 启动开发服务器

```bash
pnpm dev
```

打开 <http://localhost:3000>。

### 4. 生产构建

```bash
pnpm build
pnpm start
```

## 数据存储说明

项目同时支持两套数据实现，对外函数签名完全一致，页面和 Server Actions 不需要改：

| 环境 | 存储 | 启用条件 |
| --- | --- | --- |
| 本地 / 传统 Node 部署 | Prisma + SQLite（`prisma/dev.db`） | 未配置 EdgeOne 环境变量 |
| EdgeOne Makers 线上 | EdgeOne Makers Blob | 同时配置 `EDGEONE_PROJECT_ID` 与 `EDGEONE_API_TOKEN` |

EdgeOne Blob 的 key 设计：

```text
blog/posts/<slug>.json                     一篇文章一个 JSON
blog/comments/<slug>/<commentId>.json      一条评论一个 JSON
blog/meta/seeded.json                      初始化标记
```

## 部署到 EdgeOne Makers（海外区 + 自定义域名）

当前线上部署：

- 访问地址：<https://blog.lab3-blog.us.ci>
- 加速区域：全球可用区（不含中国大陆），自定义域名免 ICP 备案
- 数据存储：EdgeOne Blob（命名空间 `lab3-blog`）

> 说明：EdgeOne 的默认 `*.edgeone.cool` / `*.edgeone.dev` 域名只用于临时预览；绑定自定义域名后即可长期访问。若使用中国大陆加速区域，自定义域名需要 ICP 备案；海外区不需要。

### 1. 安装并登录 EdgeOne CLI

```bash
npm install -g edgeone@latest
edgeone -v
edgeone login --site china --browser
```

### 2. 关联项目

```bash
edgeone makers link -n <项目名> -a overseas
```

### 3. 配置 Blob 环境变量

在 EdgeOne 控制台创建 API Token，然后在项目里配置：

```bash
edgeone makers env set EDGEONE_PROJECT_ID <项目ID> -e production
edgeone makers env set EDGEONE_API_TOKEN <API_TOKEN> -e production
```

`EDGEONE_API_TOKEN` 是敏感信息，只配置在 EdgeOne 项目环境变量中，不要提交到 Git。

### 4. 把本地数据导入 Blob（可选，首次部署前执行一次）

```bash
$env:EDGEONE_PROJECT_ID="<项目ID>"
$env:EDGEONE_API_TOKEN="<API_TOKEN>"
node scripts/seed-edgeone.mjs
```

首次访问 Blob 时如果没有任何文章，`lib/edgeone-blob.ts` 还会自动用内置种子文章初始化，所以不执行这一步也能打开站点。

### 5. 部署

```bash
edgeone makers deploy -a overseas
```

或在本地修改后执行 `edgeone makers deploy -e preview` 部署预览环境。

### 6. 本地与 EdgeOne 存储的差异

- 本地 SQLite 是单文件数据库，重启 dev 后数据仍在。
- EdgeOne 线上没有可持久化的本地磁盘，数据统一写入 EdgeOne Blob。
- EdgeOne Blob 使用强一致模式（`consistency: "strong"`），写入后下一次读取立即可见。

### 7. 包体积处理（128 MiB 限制）

EdgeOne 的 Cloud SSR Node 函数包上限为 128 MiB。pnpm 安装的 sharp 各平台二进制（约 185 MiB）和 Prisma 引擎（约 80 MiB）会被 Next standalone 带进云函数包，导致线上部署报：

```text
Error: Cloud SSR Node functions package size exceeds 128MiB limit (339MiB)
```

项目增加了 `scripts/prune-edgeone.mjs`，并在 `package.json` 的 `postbuild` 中自动执行：只在存在 `.edgeone` 的部署构建里移除 `@img`、`sharp`、`@prisma`、`.prisma` 以及它们留下的嵌套链接。线上使用 Blob，不加载 Prisma；页面也没有使用 `next/image` 的优化能力，因此可以安全移除。清理后 `.edgeone/cloud-functions/ssr-node` 约 16.8 MiB。

### 8. 线上验收记录

使用无头 Edge 浏览器对线上地址执行了实际交互验证：

- 打开 `/posts/hello`：浏览量自动 +1，页面显示更新；
- 点击点赞：`点赞 0 → 1`；
- 提交评论：显示“评论（1）”并列出新评论；
- 刷新详情页后点赞数、评论仍在；
- 发布一篇测试文章：首页出现该文章；
- 删除测试文章：Blob 中已删除；
- 测试用的点赞、评论、文章随后已清理，保留原有数据。

> 说明：EdgeOne 的 Serverless 实例各自持有 Next.js `use cache` 缓存，`updateTag` 在单个实例内立即生效；跨实例的缓存刷新最多等待 `cacheLife` 的 1 分钟再验证周期。数据本身（Blob）是强一致的，刷新后在缓存过期时看到最新值。

## 常用 npm 脚本

| 命令 | 作用 |
| --- | --- |
| `pnpm dev` | 启动开发服务器（3000 端口） |
| `pnpm build` | 生产构建 |
| `pnpm start` | 启动生产服务器 |
| `pnpm lint` | ESLint 检查 |
| `pnpm db:migrate` | Prisma 迁移，生成/更新 `prisma/dev.db` |
| `pnpm db:seed` | 把 `data/*.json` 数据补进 SQLite |
| `pnpm exec tsc --noEmit` | TypeScript 类型检查 |

## 相关文档

- [实验报告.md](./实验报告.md)：实验目的、环境、任务实现、验收与思考题
- [AI使用声明.md](./AI使用声明.md)：AI 使用范围、人工复核与未由 AI 完成的工作
- [ai-reviews.md](./ai-reviews.md)：AI 生成代码的审查记录与问题修复对照

## Git 说明

- `data/` 目录是本地文件数据库备份，已在 `.gitignore` 中排除
- `.env`、`.edgeone/*`、`.tef_dist/*` 同样被忽略
- 部署时由 EdgeOne CLI 生成 `.edgeone/`，不会提交到仓库
