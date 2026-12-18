// lib/comments.ts　评论数据层：本地 Prisma + SQLite；EdgeOne 部署时走 Blob 存储
// 对外函数签名不变，Comments 组件与 Server Action 不需要改动
import { getPrisma } from "./db";
import { useEdgeOneStorage, blobGetComments, blobAddComment } from "./edgeone-blob";
import type { Comment } from "./types";

// 读取某篇文章的评论，按时间正序
export async function getComments(slug: string): Promise<Comment[]> {
  if (useEdgeOneStorage()) return blobGetComments(slug);
  const prisma = await getPrisma();
  return prisma.comment.findMany({
    where: { postSlug: slug },
    orderBy: { createdAt: "asc" },
  });
}

// 新增评论；昵称或内容为空时返回 null，不写入任何存储
export async function addComment(slug: string, author: string, content: string): Promise<Comment | null> {
  const name = author.trim();
  const text = content.trim();
  if (!name || !text) return null;

  if (useEdgeOneStorage()) return blobAddComment(slug, name, text);

  const prisma = await getPrisma();
  return prisma.comment.create({
    data: {
      id: Date.now().toString() + Math.random().toString(36).slice(2, 8),
      postSlug: slug,
      author: name,
      content: text,
      createdAt: new Date().toISOString(),
    },
  });
}
