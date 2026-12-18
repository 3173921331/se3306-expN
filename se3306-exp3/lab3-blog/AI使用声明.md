# AI 使用声明

> 实验：实验三 Next.js 全栈博客站
> 项目：`se3306-exp3/lab3-blog`
> 日期：2026-12-19

## 一、使用的 AI 工具

本实验使用 **DeepSeek**（通过 DSH 编程助手）作为辅助工具，主要用于概念解释、报错定位、代码修改建议、命令执行与实验文档整理。

## 二、AI 辅助完成的内容

1. **实验任务一至任务七**
   - 按实验指导书完成 Next.js 项目初始化、路由结构、布局外壳、`use client` 组件、数据层、Server Actions、加载骨架与错误边界等练习。
   - 这部分代码与运行结果由本人在本地逐项验证，AI 主要用于解释 Next.js App Router、RSC、缓存与 Server Actions 的机制。

2. **任务九：分页、搜索、分类、排序、浏览量**
   - AI 协助实现/修改了：
     - `components/RemotePosts.tsx`：分页（每页 5/10/20 篇）、搜索、分类、三种排序、升降序切换、页码按钮；
     - 把搜索、分类、排序、分页、每页篇数同步到 URL 查询参数（`useSearchParams` + `router.replace`），刷新不丢条件；
     - `useEffect` 调用 Server Action 打开详情页时自动浏览 +1；
     - 列表每行显示发布时间、浏览量和点赞数。
   - 验证方式：运行 `pnpm exec tsc --noEmit`、`pnpm build`，并通过本地请求/页面检查确认分页、URL 参数和排序生效。

3. **任务十：评论功能与文件模拟数据库**
   - AI 协助新增/修改：
     - `lib/db.ts`：JSON 文件读写工具（后改为支持 Prisma 与 Blob 的适配）；
     - `lib/comments.ts`：评论读取、写入与空值校验；
     - `app/actions.ts`：`addCommentAction` 服务端校验与 `revalidatePath`；
     - `components/Comments.tsx`、`components/CommentForm.tsx`：评论列表与 `useActionState` 表单；
     - `.gitignore`：排除 `data/` 目录。
   - 验证方式：实际提交空昵称/空评论被拒绝；有效评论写入文件；重启 dev 后数据仍在。

4. **任务十一：Prisma + SQLite 升级**
   - AI 协助新增/修改：
     - `prisma/schema.prisma`、`prisma/migrations/`、`prisma/seed.mjs`；
     - `lib/posts.ts`、`lib/comments.ts` 改为 Prisma 数据层，函数签名保持不变；
     - 为页面与 Server Actions 保持零改动提供类型兼容；
     - 排查 VS Code 中 `@prisma/client` 类型未生成导致的隐式 `any` 报错。
   - 验证方式：`pnpm db:migrate`、`node prisma/seed.mjs`、`pnpm build`、重启 dev 后查询 `prisma/dev.db` 数据仍在。

5. **EdgeOne 线上部署适配**
   - AI 协助分析 EdgeOne 平台限制（无持久化本地磁盘、无 SQLite，KV 仅用于边缘函数，Blob 可作为业务数据存储），并新增：
     - `lib/edgeone-blob.ts`：EdgeOne Blob 数据层实现；
     - `paths` 判断：有 `EDGEONE_PROJECT_ID` 与 `EDGEONE_API_TOKEN` 时走 Blob，否则走本地 Prisma；
     - `scripts/seed-edgeone.mjs`：把本地数据导入 Blob；
     - `README.md` 中的部署说明与命令。
   - AI 说明了 EdgeOne CLI 登录、项目关联、环境变量配置和部署命令。
   - 在本人完成 EdgeOne 控制台 Makers 空间开通后，AI 执行了国内站登录、项目关联、Blob 数据导入和部署，并排查了云函数包体积超限（339 MiB > 128 MiB）问题：新增 `scripts/prune-edgeone.mjs`，构建后移除未使用的 sharp/Prisma 二进制，最终部署成功。

6. **实验文档**
   - `README.md`、`实验报告.md`、`AI使用声明.md`、`ai-reviews.md` 由 AI 根据项目代码与实验指导书整理生成，本人负责核对事实、补充实验截图/个人理解并最终提交。

## 三、未交由 AI 完成 / 必须由本人确认的内容

1. 本人独立完成实验任务一至任务七的基础代码编写与本地运行验证（AI 仅提供解释与排错建议）。
2. 本人负责在 EdgeOne 控制台登录、开通 Makers 空间、授权项目部署；账号凭证和 API Token 由本人保管。国内站 CLI 登录与部署由 AI 在本人授权后执行。
3. 页面截图、浏览器实际操作、线上环境最终验收由本人完成。
4. 所有部署链接、线上数据、实验结论均由本人复核后提交，未使用 AI 虚构截图或运行数据。

## 四、AI 输出校验方式

1. AI 给出的命令均在本地 PowerShell 中实际执行，查看退出码与输出后才继续。
2. 代码修改后执行 `pnpm exec tsc --noEmit` 和 `pnpm build`，确认类型检查与生产构建通过。
3. 运行本地 dev 服务器，实际访问 `/`、`/posts/hello` 等页面，检查分页、URL 参数、评论、点赞、浏览量。
4. 重启 dev 服务器后再次查询数据，确认 SQLite/文件数据库中的数据没有丢失。
5. 对 AI 生成的评论/文章等写操作执行边界输入测试（空昵称、空内容），确认不会写入数据库。
6. 对 AI 生成的代码逐文件阅读，删除无用导入、修正类型与空值处理后再提交。

## 五、密钥与仓库安全

- `.env`、`.edgeone/*`、`.tef_dist/*` 已加入 `.gitignore`。
- EdgeOne API Token 仅保存在本机 CLI 配置和 EdgeOne 项目环境变量中，不写入仓库。
- `data/` 目录为本地数据备份，已排除在版本控制之外。

## 六、已知限制

- 本地 Prisma + SQLite 适用于单机；部署到无持久化磁盘的 Serverless 平台时需要改用 EdgeOne Blob 或其他数据库。
- EdgeOne Blob 的点赞/浏览量采用“读-改-写”，高并发下存在很小的覆盖窗口，课程演示规模下可接受。
- EdgeOne 国内站部署需要账号先开通 Makers 空间；若 CLI 报 `Makers zone creation failed`，需在控制台开通后重试。
