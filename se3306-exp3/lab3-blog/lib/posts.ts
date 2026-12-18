// lib/posts.ts　数据层：Prisma + SQLite（prisma/dev.db）
// 对外函数签名不变，页面与 Server Actions 不需要改动
import type { Post } from "./types";
import { cacheLife, cacheTag } from "next/cache";
import { prisma } from "./db";

export async function getPosts(category?: string): Promise<Post[]> {
  "use cache";                // 这份数据构建期生成并缓存
  cacheLife("minutes");	// 1分钟后在后台重新生成，1小时过期
  cacheTag("posts");		// 打标签，写操作后可精准失效
  return prisma.post.findMany({
    where: category && category !== "全部" ? { category } : undefined,
    orderBy: { id: "asc" },
  });
}

export async function getPost(slug: string): Promise<Post | null> {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");
  return prisma.post.findUnique({ where: { slug } });
}

export async function getCategories(): Promise<string[]> {
  const all = await getPosts();
  return ["全部", ...Array.from(new Set(all.map(p => p.category)))];
}

export async function addPost(p: Omit<Post, "id" | "slug" | "publishedAt" | "viewCount" | "goodCount">): Promise<Post> {
  const post = await prisma.post.create({
    data: {
      ...p,
      id: String(Date.now()),
      slug: "post-" + Date.now(),
      publishedAt: new Date().toISOString().slice(0, 10),
      viewCount: 0,
      goodCount: 0,
    },
  });
  return post;
}

export async function updatePost(slug: string, patch: Partial<Post>): Promise<Post | undefined> {
  const existing = await prisma.post.findUnique({ where: { slug } });
  if (!existing) return undefined;
  return prisma.post.update({ where: { slug }, data: patch });
}

export async function deletePost(slug: string) {
  try {
    await prisma.post.delete({ where: { slug } });
  } catch {
    // 文章不存在时保持与旧实现一致的静默返回
  }
}

export async function getViewCount(slug: string): Promise<number> {
  const post = await getPost(slug);
  return post?.viewCount ?? 0;
}

export async function getGoodCount(slug: string): Promise<number> {
  const post = await getPost(slug);
  return post?.goodCount ?? 0;
}

export async function incViewCount(slug: string) {
  try {
    await prisma.post.update({
      where: { slug },
      data: { viewCount: { increment: 1 } },
    });
  } catch {
    // 文章不存在时忽略
  }
}

export async function incGoodCount(slug: string, isLike: boolean) {
  try {
    if (isLike) {
      await prisma.post.update({
        where: { slug },
        data: { goodCount: { increment: 1 } },
      });
      return;
    }
    // 取消点赞：不允许减到负数
    const post = await prisma.post.findUnique({ where: { slug } });
    if (post && post.goodCount > 0) {
      await prisma.post.update({
        where: { slug },
        data: { goodCount: { decrement: 1 } },
      });
    }
  } catch {
    // 文章不存在时忽略
  }
}
