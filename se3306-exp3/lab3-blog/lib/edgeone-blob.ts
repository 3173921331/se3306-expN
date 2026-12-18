// lib/edgeone-blob.ts　EdgeOne Makers Blob 存储实现（线上全栈部署使用）
// 配置环境变量 EDGEONE_PROJECT_ID 和 EDGEONE_API_TOKEN 后启用；
// 未配置时由 lib/posts.ts 和 lib/comments.ts 走本地 Prisma + SQLite。
import { getStore, type Store } from "@edgeone/pages-blob";
import type { Post, Comment } from "./types";

const POST_PREFIX = "blog/posts/";
const COMMENT_PREFIX = "blog/comments/";
const SEED_MARKER = "blog/meta/seeded.json";

// 云函数没有本地数据库文件时，用这份种子数据初始化 Blob
const fallbackPosts: Post[] = [
  { id: "1700000000001", slug: "hello", title: "我的第一篇博客", content: "从create-vite到create-next-app。", category: "技术", publishedAt: "2026-10-01", viewCount: 0, goodCount: 0 },
  { id: "1700000000002", slug: "fullstack", title: "全栈是什么感觉", content: "后厨直接端菜，传菜员少跑一半路。", category: "随笔", publishedAt: "2026-10-02", viewCount: 0, goodCount: 0 },
  { id: "1700000000003", slug: "rsc-notes", title: "RSC 学习笔记", content: "服务端组件省掉了多少浏览器JS。", category: "技术", publishedAt: "2026-09-28", viewCount: 0, goodCount: 0 },
  { id: "1700000000004", slug: "tailwind-notes", title: "Tailwind 上手记录", content: "原子类写多了，改样式反而更快。", category: "技术", publishedAt: "2026-09-20", viewCount: 0, goodCount: 0 },
  { id: "1700000000005", slug: "campus-life", title: "校园生活随笔", content: "图书馆的座位比食堂的饭难抢。", category: "生活", publishedAt: "2026-09-15", viewCount: 0, goodCount: 0 },
  { id: "1700000000006", slug: "study-plan", title: "这个学期的学习计划", content: "每周留两个晚上写代码。", category: "随笔", publishedAt: "2026-09-10", viewCount: 0, goodCount: 0 },
];

export function useEdgeOneStorage(): boolean {
  return Boolean(process.env.EDGEONE_PROJECT_ID && process.env.EDGEONE_API_TOKEN);
}

let blobStore: Store | null = null;

function getBlobStore(): Store {
  const projectId = process.env.EDGEONE_PROJECT_ID;
  const token = process.env.EDGEONE_API_TOKEN;
  if (!projectId || !token) throw new Error("EdgeOne Blob 环境变量未配置");
  if (!blobStore) {
    blobStore = getStore({
      name: "lab3-blog",
      projectId,
      token,
      consistency: "strong",
    });
  }
  return blobStore;
}

let seeded = false;

async function ensureSeeded(): Promise<Store> {
  const store = getBlobStore();
  if (seeded) return store;

  const marker = await store.get(SEED_MARKER, { type: "json" });
  if (!marker) {
    const { blobs } = await store.list({ prefix: POST_PREFIX });
    if (blobs.length === 0) {
      await Promise.all(
        fallbackPosts.map((p) =>
          store.setJSON(`${POST_PREFIX}${p.slug}.json`, p)
        )
      );
    }
    await store.setJSON(SEED_MARKER, { seededAt: new Date().toISOString() });
  }
  seeded = true;
  return store;
}

async function readJson<T>(store: Store, key: string): Promise<T | null> {
  const value = await store.get(key, { type: "json" });
  return (value as T | null) ?? null;
}

// ---------- 文章 ----------

export async function blobGetPosts(category?: string): Promise<Post[]> {
  const store = await ensureSeeded();
  const { blobs } = await store.list({ prefix: POST_PREFIX });
  const all = await Promise.all(blobs.map((b) => readJson<Post>(store, b.key)));
  let posts = all.filter((p): p is Post => Boolean(p));
  if (category && category !== "全部") {
    posts = posts.filter((p) => p.category === category);
  }
  return posts.sort((a, b) => a.id.localeCompare(b.id));
}

export async function blobGetPost(slug: string): Promise<Post | null> {
  const store = await ensureSeeded();
  return readJson<Post>(store, `${POST_PREFIX}${slug}.json`);
}

export async function blobAddPost(
  p: Omit<Post, "id" | "slug" | "publishedAt" | "viewCount" | "goodCount">
): Promise<Post> {
  const store = await ensureSeeded();
  const post: Post = {
    ...p,
    id: String(Date.now()),
    slug: "post-" + Date.now(),
    publishedAt: new Date().toISOString().slice(0, 10),
    viewCount: 0,
    goodCount: 0,
  };
  await store.setJSON(`${POST_PREFIX}${post.slug}.json`, post);
  return post;
}

export async function blobUpdatePost(
  slug: string,
  patch: Partial<Post>
): Promise<Post | undefined> {
  const store = await ensureSeeded();
  const current = await readJson<Post>(store, `${POST_PREFIX}${slug}.json`);
  if (!current) return undefined;
  const next = { ...current, ...patch };
  await store.setJSON(`${POST_PREFIX}${slug}.json`, next);
  return next;
}

export async function blobDeletePost(slug: string): Promise<void> {
  const store = await ensureSeeded();
  await store.delete(`${POST_PREFIX}${slug}.json`);
}

export async function blobIncViewCount(slug: string): Promise<void> {
  const store = await ensureSeeded();
  const key = `${POST_PREFIX}${slug}.json`;
  const post = await readJson<Post>(store, key);
  if (!post) return;
  post.viewCount = (Number.isFinite(post.viewCount) ? post.viewCount : 0) + 1;
  await store.setJSON(key, post);
}

export async function blobIncGoodCount(slug: string, isLike: boolean): Promise<void> {
  const store = await ensureSeeded();
  const key = `${POST_PREFIX}${slug}.json`;
  const post = await readJson<Post>(store, key);
  if (!post) return;
  const current = Number.isFinite(post.goodCount) ? post.goodCount : 0;
  post.goodCount = isLike ? current + 1 : Math.max(0, current - 1);
  await store.setJSON(key, post);
}

// ---------- 评论 ----------

export async function blobGetComments(slug: string): Promise<Comment[]> {
  const store = await ensureSeeded();
  const { blobs } = await store.list({ prefix: `${COMMENT_PREFIX}${slug}/` });
  const all = await Promise.all(blobs.map((b) => readJson<Comment>(store, b.key)));
  return all
    .filter((c): c is Comment => Boolean(c))
    .sort((a, b) => a.createdAt.localeCompare(b.createdAt));
}

export async function blobAddComment(
  slug: string,
  author: string,
  content: string
): Promise<Comment | null> {
  const store = await ensureSeeded();
  const comment: Comment = {
    id: Date.now().toString() + Math.random().toString(36).slice(2, 8),
    postSlug: slug,
    author,
    content,
    createdAt: new Date().toISOString(),
  };
  await store.setJSON(`${COMMENT_PREFIX}${slug}/${comment.id}.json`, comment);
  return comment;
}
