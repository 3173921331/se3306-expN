# AI 代码审查记录（ai-reviews）

> 实验：实验三 Next.js 全栈博客站
> 项目：`se3306-exp3/lab3-blog`
> 审查对象：本项目开发过程中由 AI 生成或修改的关键代码，以及 AI 给出的部署/排错建议
> 审查日期：2026-12-19
> 审查依据：React 官方文档（Rules of Hooks、You Might Not Need an Effect）、Next.js 16 官方文档（Server Components、Server Actions、Cache Components、PPR）、Prisma 官方文档、EdgeOne Makers 文档与 EdgeOne Blob Skill

## 一、说明

本文件记录 AI 辅助过程中真实出现的问题、原因分析、修改前后对比和验证结果。文中“问题片段”是 AI 最初给出的写法或项目当时存在的风险代码；修复后的代码可以在当前仓库中找到对应实现。

## 二、检查点 1：组件职责与客户端边界

### 1.1 问题：服务端组件里直接写交互事件

AI 在讲解任务四时曾直接给出带 `onClick` 的组件，而没有在文件首行加 `"use client"`：

```tsx
// 错误示例：服务端组件中直接处理点击
export default function LikeButton({ slug }: { slug: string }) {
  const [liked, setLiked] = useState(false); // 也没有 use client
  return <button onClick={() => setLiked(!liked)}>点赞</button>;
}
```

### 1.2 违反的规则

- Server Component 不能使用 `useState`、`useEffect` 和事件处理函数。
- `onClick` 这类函数不能从服务端组件传给浏览器。

### 1.3 修改前后对比

```diff
+ "use client";                     // 必须有，表示这是客户端组件
  import { useState } from "react";
  export default function LikeButton({ slug, initGood }: Props) {
-   const [liked, setLiked] = useState(false);
+   const [goodCount, setGoodCount] = useState(initGood);
    ...
  }
```

### 1.4 运行结果

- 去掉 `"use client"` 后，Next.js/React 在开发环境直接报错，页面无法正常交互。
- 加上后，点赞按钮可以在浏览器中点击，同时 `RemotePosts`、`CommentForm`、`ViewCounter`、`NewPostForm` 都保留 `"use client"`；数据读取、页面渲染、评论列表仍保持为 Server Component。

### 1.5 组件职责审查

| 组件/文件 | 职责 | 是否客户端组件 |
| --- | --- | --- |
| `app/page.tsx` | 取数据并组合首页 | 否 |
| `components/RemotePosts.tsx` | 搜索、分类、排序、分页、URL 同步 | 是 |
| `components/LikeButton.tsx` | 点赞与乐观更新 | 是 |
| `components/ViewCounter.tsx` | 进入详情页调用浏览 +1 动作 | 是 |
| `components/Comments.tsx` | 读取并渲染评论列表 | 否 |
| `components/CommentForm.tsx` | 评论表单与提交状态 | 是 |
| `app/new/NewPostForm.tsx` | 发布表单与缓存失效 | 是 |
| `app/actions.ts` | 写操作校验与缓存刷新 | 服务端 |

## 三、检查点 2：Hook 调用顺序与状态更新

### 2.1 问题：隐式 `any` / `unknown[]` 引起的回调参数报错

在 Prisma 数据层改为动态导入后，VS Code 一度出现：

```text
page.tsx(15,29): 参数“p”隐式具有“any”类型。 ts(7006)
page.tsx(18,34): 不能将类型“unknown[]”分配给类型“string[]”。 ts(2322)
Comments.tsx(15,26): 参数“c”隐式具有“any”类型。 ts(7006)
lib/posts.ts(26,47): 参数“p”隐式具有“any”类型。 ts(7006)
```

### 2.2 原因

`@prisma/client` 的类型文件由 `prisma generate` 生成。依赖刚安装或生成前，编辑器中的 TypeScript 服务把 Prisma 客户端推断为 `any`，导致 `getPosts()` 返回值失去类型，进而出现回调参数隐式 `any`、`getCategories()` 被推断成 `unknown[]`。

### 2.3 修复

1. 数据层显式声明返回类型，不依赖编辑器的临时推断：

```ts
export async function getPosts(category?: string): Promise<Post[]> { ... }
export async function getPost(slug: string): Promise<Post | null> { ... }
export async function getCategories(): Promise<string[]> { ... }
export async function getComments(slug: string): Promise<Comment[]> { ... }
```

2. 执行 `pnpm exec prisma generate`，并在 VS Code 中执行 `TypeScript: Restart TS Server` / 重新加载窗口。
3. `package.json` 增加 `postinstall: prisma generate`，避免以后安装依赖后缺少生成结果。

### 2.4 验证

- `pnpm exec tsc --noEmit` 通过，0 个错误。
- `pnpm build` 通过，路由表正常生成。

## 四、检查点 3：`useEffect` 依赖与服务端/客户端边界

### 3.1 问题：`useSearchParams` 导致预渲染报错

任务九中把搜索、分类、分页、排序同步到 URL 时，最初直接在客户端组件中使用 `useSearchParams`，没有包 `Suspense`。Next.js 16 在构建期提示：

```text
useSearchParams() should be wrapped in a suspense boundary at page "/"
```

### 3.2 修复

```diff
  // app/page.tsx
+ import { Suspense } from "react";
  ...
- return <RemotePosts ... />;
+ return (
+   <Suspense fallback={<p>加载中…</p>}>
+     <RemotePosts ... />
+   </Suspense>
+ );
```

`RemotePosts` 内所有条件都从 URL 读取：

```tsx
const category = searchParams.get("category") || "全部";
const sort = ...;
const page = ...;
const pageSize = ...;
```

修改条件时用 `router.replace` 写回 URL，并把 `page` 清空，保证换分类/排序/搜索词后回到第一页。

### 3.3 验证

- `/?page=2&pageSize=5` 直接渲染第 2 页。
- `/?sort=goodCount&isAsc=true` 按点赞升序。
- 分类、搜索、每页篇数刷新后仍保持。

### 3.4 另一个 Effect 问题：浏览量重复计数

`ViewCounter` 的 `useEffect` 依赖 `[slug]`，切换文章时重新计数；开发环境 StrictMode 可能执行两次。按照课程要求，这里保留“客户端进入详情页调用 Server Action”的链路，同时在 `ViewCounter` 中仅依赖 `slug`，并在服务端用强一致读取后自增，避免把 `addViewAction` 直接放到渲染阶段。

## 五、检查点 4：列表 Key 与不可变更新

### 4.1 问题：用数组下标作 key

AI 初版列表示意中用 `key={index}` 渲染文章；分类过滤、删除后行位置变化，会复用错误的 DOM 节点。

### 4.2 修复

```diff
- {posts.map((p, index) => <li key={index}>...</li>)}
+ {posts.map((p: Post) => <li key={p.id}>...</li>)}
```

评论区同样使用评论 `id` 作为 key。

### 4.3 验证

- 分类切换、删除文章、刷新分页后，列表输入与展开状态不会串位。
- 评论新增后列表只追加新节点。

## 六、检查点 5：服务端校验与边界条件

### 6.1 问题：只在前端校验

评论表单最初只做界面提示，没有服务端校验。直接调用 Server Action 或绕过前端即可提交空内容。

### 6.2 修复

`app/actions.ts` 中 `addCommentAction` 在服务端重新 trim 并校验：

```ts
const author = String(formData.get("author") || "").trim();
const content = String(formData.get("content") || "").trim();
if (!author || !content) return { error: "昵称和评论不能为空" };
const post = await getPost(slug);
if (!post) return { error: "文章不存在" };
await addComment(slug, author, content);
revalidatePath(`/posts/${slug}`);
return { ok: true };
```

`lib/comments.ts` 的 `addComment` 再校验一次，避免其它调用方绕过。

### 6.3 验证

- 空昵称、空内容、只含空格的输入都返回错误，不写入数据库。
- 有效评论写入后刷新仍在。
- 点赞、浏览量同样通过 Server Action 在服务端累加，不接受客户端直接传入目标计数。

### 6.4 点赞数 NaN 问题

开发中曾出现“点赞 NaN”，原因是 `globalThis.__lab3Posts` 在 HMR 后保留了旧对象，旧对象没有 `viewCount`/`goodCount`，`undefined + 1` 变成 `NaN`，而 `NaN ?? 0` 仍为 `NaN`。修复方式：

- 种子数据补齐计数；
- 读取/累加前用 `Number.isFinite` 归一；
- 迁移到 Prisma 后由 SQLite 的默认值和整型字段避免该问题。

## 七、补充检查点 6：乐观更新与连续点击

### 6.1 问题：闭包旧值

```tsx
setGood(good + 1);   // 连续快速点击可能都基于同一个 good
```

### 6.2 修复

```tsx
setGoodCount(v => v + 1);
setGoodCount(v => Math.max(0, v - 1));
```

并结合 `sessionStorage` 记录已点赞文章，刷新后按钮状态与本地记录一致。服务端 `toggleGoodAction(slug, isLike)` 按布尔值加减，取消点赞不会减成负数。

### 6.3 验证

- 对同一篇文章连续点击，计数按实际点击次数变化。
- 两篇文章点赞数互不影响。
- 重启 dev 后点赞数仍在。

## 八、补充检查点 7：缓存与失效

### 8.1 问题：读缓存与写操作不同步

`getPosts`、`getPost` 使用：

```ts
"use cache";
cacheLife("minutes");
cacheTag("posts");
```

如果发布、编辑、删除、点赞、浏览后不主动失效缓存，首页/详情页会继续显示旧数据。

### 8.2 修复

- 所有写操作在 `app/actions.ts` 中调用 `updateTag("posts")`；
- 发布/编辑/删除另外调用 `revalidatePath("/")`；
- 评论使用 `revalidatePath(`/posts/${slug}`)`，评论读取不缓存；
- `Comments` 组件前加 `await io()`，避免构建预渲染时读取动态 Blob/数据库内容（Next.js 16 cacheComponents 会报 `Date.now()`/动态数据不能进入静态壳）。

### 8.3 验证

- 新增文章后首页立即出现。
- 编辑、删除后列表和详情同步。
- 评论提交后无需手动刷新即可看到新评论。
- 重启 dev 后数据库内容仍在。

## 九、补充检查点 8：本地 SQLite 迁移到 Prisma

### 9.1 原始实现风险

任务十最初用 `fs` 直接读写 `data/posts.json`、`data/comments.json`：

- 每次写整个数组，并发写入会互相覆盖；
- 文件损坏时数据会丢失；
- 手写解析逻辑容易把 `undefined/NaN` 写进数据；
- 数据层与业务代码耦合。

### 9.2 修改

- 新增 `prisma/schema.prisma`，定义 `Post`、`Comment` 两个模型；
- `prisma migrate dev --name init` 创建 `prisma/dev.db`；
- `lib/posts.ts`、`lib/comments.ts` 改为 Prisma 实现，对外函数签名保持不变；
- 旧数据通过 `prisma/seed.mjs` 从 `data/*.json` 导入；
- 访问量/点赞数使用数据库原子 `increment/decrement`（取消点赞先查当前值，避免负数）。

### 9.3 验证

- `pnpm exec prisma migrate status` 显示数据库与迁移一致。
- 重启 dev 后 `prisma/dev.db` 中的文章、评论、浏览、点赞仍在。
- 页面与 `app/actions.ts` 在任务十一期间没有任何改动。

### 9.4 SQLite 与 PostgreSQL 适用场景

| 维度 | SQLite | PostgreSQL |
| --- | --- | --- |
| 部署方式 | 嵌入式单文件，应用进程直接打开 | 独立数据库服务，需要服务器/云数据库 |
| 并发与事务 | 适合本地、单机、小并发；写操作会锁库 | 支持高并发、复杂事务、索引优化 |
| 运维 | 零安装、备份即复制文件 | 需要账号、备份、监控、升级 |
| 本项目定位 | 本地开发与课程演示、单机部署 | 多实例线上服务、生产环境 |

## 十、补充检查点 9：EdgeOne 部署适配

### 10.1 平台约束

- EdgeOne Makers 的 Next.js 运行在无状态函数中，没有可持久化的本地文件系统，Prisma + SQLite 无法在线上保存评论、点赞和浏览量；
- EdgeOne KV 仅适用于 Edge Functions，Next.js 服务端不能直接使用；
- EdgeOne Blob 提供分布式对象存储 SDK（`@edgeone/pages-blob`），可在服务端通过 API Token 访问。

### 10.2 修复方案

- 新增 `lib/edgeone-blob.ts`，按“文章一个 JSON、评论一条一个 JSON”存储；
- 用环境变量判断存储实现：

```ts
export function useEdgeOneStorage(): boolean {
  return Boolean(process.env.EDGEONE_PROJECT_ID && process.env.EDGEONE_API_TOKEN);
}
```

- 本地仍使用 Prisma + SQLite；线上配置环境变量后自动切换到 Blob；
- 初始化时如果 Blob 为空，会自动写入 6 篇种子文章；
- `scripts/seed-edgeone.mjs` 可把本地数据一次性导入 Blob；
- Blob 使用 `consistency: "strong"`，保证写入后立即读到新值。

### 10.3 审查结论与风险

- 功能链路不变：Server Component / Server Action 仍只调用 `getPosts`、`addComment`、`incViewCount` 等数据层函数。
- 风险：点赞/浏览是“读-改-写”，并发很高时可能丢失一次更新；课程规模可接受，真实项目应使用数据库事务或独立计数器 key。
- 部署问题 1：Windows 上 EdgeOne CLI 复制 pnpm 符号链接时报 `EPERM: operation is not allowed, symlink`；解决方式是在 `pnpm-workspace.yaml` 中设置 `nodeLinker: hoisted`，重新安装后使用扁平 `node_modules` 部署。
- 部署问题 2：EdgeOne CLI 登录国内站时曾报 `Makers zone creation failed`，需要在控制台开通 Makers 空间，再重新登录部署。
- 部署问题 3：线上部署报 `Cloud SSR Node functions package size exceeds 128MiB limit (339MiB)`；原因是 sharp 各平台二进制和 Prisma 引擎被打进云函数包。新增 `scripts/prune-edgeone.mjs` 在 `postbuild` 中移除 `@img`、`sharp`、`@prisma`、`.prisma` 及嵌套链接，压缩到约 17 MiB 后部署成功。该脚本只在存在 `.edgeone` 的部署构建中运行，本地开发不受影响。
- 部署问题 4：Next 16 在预渲染详情页时，评论读取 Blob 触发 `Date.now()` 动态值错误；在 `Comments` 中加 `await io()` 把评论读取推迟到请求时，问题解决。
- 线上验证：无头 Edge 浏览器实际验证了浏览量、点赞、评论、发布、删除；Blob 查询确认数据持久化。测试数据已清理。

## 十一、审查汇总

| 检查点 | 发现的问题 | 修复 | 状态 |
| --- | --- | --- | --- |
| 组件职责 | 服务端组件直接写交互 | 加 `"use client"`，拆分 4 个客户端组件 | 已修复 |
| Hook/类型 | Prisma 类型未生成导致隐式 any | 显式返回类型 + prisma generate + 重启 TS Server | 已修复 |
| 依赖/边界 | useSearchParams 未包 Suspense | `Suspense` 包裹列表，URL 状态集中读取 | 已修复 |
| Key | 使用 index 作 key | 使用 post.id / comment.id | 已修复 |
| 服务端校验 | 仅前端校验评论 | Action + 数据层双重 trim/校验 | 已修复 |
| 乐观更新 | 闭包旧值 | 函数式 setState | 已修复 |
| 缓存 | 写后未失效 | `updateTag` + `revalidatePath` + `io()` | 已修复 |
| 数据库 | JSON 手写覆盖、NaN | Prisma + SQLite，默认值与整型 | 已修复 |
| 部署 | 本地磁盘不可持久、包体积超限 | EdgeOne Blob 适配 + 构建后裁剪未使用二进制 | 已部署并线上验收 |

## 十二、人工复核记录

- 所有 AI 提供的命令均在 PowerShell 中实际执行过；`pnpm exec tsc --noEmit` 与 `pnpm build` 通过。
- 对 `/`、`/posts/hello`、`/posts/fullstack` 执行过实际请求验证。
- 对空评论、有效评论、点赞、浏览量执行过写入与重启 dev 验证。
- 对 AI 生成的部署配置逐项检查，`.env`、API Token 均未提交到仓库。
- 已删除验证用的临时接口文件与测试数据。

