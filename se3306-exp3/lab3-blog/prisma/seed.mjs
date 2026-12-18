// prisma/seed.mjs　把 data/*.json 中的现有数据导入 SQLite（prisma/dev.db）
// 用法：node prisma/seed.mjs
import { PrismaClient } from "@prisma/client";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(projectRoot, "data");
const prisma = new PrismaClient();

const fallbackPosts = [
  { id: "1700000000001", slug: "hello", title: "我的第一篇博客", content: "从create-vite到create-next-app。", category: "技术", publishedAt: "2026-10-01", viewCount: 0, goodCount: 0 },
  { id: "1700000000002", slug: "fullstack", title: "全栈是什么感觉", content: "后厨直接端菜，传菜员少跑一半路。", category: "随笔", publishedAt: "2026-10-02", viewCount: 0, goodCount: 0 },
  { id: "1700000000003", slug: "rsc-notes", title: "RSC 学习笔记", content: "服务端组件省掉了多少浏览器JS。", category: "技术", publishedAt: "2026-09-28", viewCount: 0, goodCount: 0 },
  { id: "1700000000004", slug: "tailwind-notes", title: "Tailwind 上手记录", content: "原子类写多了，改样式反而更快。", category: "技术", publishedAt: "2026-09-20", viewCount: 0, goodCount: 0 },
  { id: "1700000000005", slug: "campus-life", title: "校园生活随笔", content: "图书馆的座位比食堂的饭难抢。", category: "生活", publishedAt: "2026-09-15", viewCount: 0, goodCount: 0 },
  { id: "1700000000006", slug: "study-plan", title: "这个学期的学习计划", content: "每周留两个晚上写代码。", category: "随笔", publishedAt: "2026-09-10", viewCount: 0, goodCount: 0 },
];

function readJson(fileName, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(dataDir, fileName), "utf8"));
  } catch {
    return fallback;
  }
}

async function main() {
  const posts = readJson("posts.json", fallbackPosts);
  let createdPosts = 0;
  for (const p of posts) {
    // 只补建数据库里没有的文章，不覆盖已有数据（例如之后新增的浏览量、点赞数）
    const existing = await prisma.post.findUnique({ where: { slug: p.slug } });
    if (existing) continue;
    await prisma.post.create({
      data: {
        id: p.id,
        slug: p.slug,
        title: p.title,
        content: p.content,
        category: p.category,
        publishedAt: p.publishedAt,
        viewCount: Number.isFinite(p.viewCount) ? p.viewCount : 0,
        goodCount: Number.isFinite(p.goodCount) ? p.goodCount : 0,
      },
    });
    createdPosts++;
  }

  const comments = readJson("comments.json", []);
  let createdComments = 0;
  for (const c of comments) {
    const existing = await prisma.comment.findUnique({ where: { id: c.id } });
    if (existing) continue;
    await prisma.comment.create({
      data: {
        id: c.id,
        postSlug: c.postSlug,
        author: c.author,
        content: c.content,
        createdAt: c.createdAt,
      },
    });
    createdComments++;
  }

  console.log(`已向 prisma/dev.db 补建 ${createdPosts} 篇文章、${createdComments} 条评论（已有数据不覆盖）`);
}

main()
  .catch((e) => {
    console.error(e);
    process.exitCode = 1;
  })
  .finally(async () => {
    await prisma.$disconnect();
  });
