// lib/posts.ts　内存 + JSON 文件持久化，进阶换Prisma加SQLite
import type { Post, QueryOpts } from "./types";
import { cacheLife, cacheTag } from "next/cache";
import fs from "node:fs";
import path from "node:path";

const DATA_FILE = path.join(process.cwd(), "data", "posts.json");
 
const globalForPosts = globalThis as unknown as { __lab3Posts?: Post[] };
const seedPosts: Post[] = [
  { id: "1700000000001", slug: "hello", title: "我的第一篇博客", content: "从create-vite到create-next-app。", category: "技术", publishedAt: "2026-10-01" , viewCount: 0, goodCount:0},
  { id: "1700000000002", slug: "fullstack", title: "全栈是什么感觉", content: "后厨直接端菜，传菜员少跑一半路。", category: "随笔", publishedAt: "2026-10-02" , viewCount: 0, goodCount:0},
  { id: "1700000000003", slug: "rsc-notes", title: "RSC 学习笔记", content: "服务端组件省掉了多少浏览器JS。", category: "技术", publishedAt: "2026-09-28" , viewCount: 0, goodCount:0},
  { id: "1700000000004", slug: "tailwind-notes", title: "Tailwind 上手记录", content: "原子类写多了，改样式反而更快。", category: "技术", publishedAt: "2026-09-20" , viewCount: 0, goodCount:0},
  { id: "1700000000005", slug: "campus-life", title: "校园生活随笔", content: "图书馆的座位比食堂的饭难抢。", category: "生活", publishedAt: "2026-09-15" , viewCount: 0, goodCount:0},
  { id: "1700000000006", slug: "study-plan", title: "这个学期的学习计划", content: "每周留两个晚上写代码。", category: "随笔", publishedAt: "2026-09-10", viewCount: 0, goodCount:0 },
];
function normalizePost(p: Post): Post {
  return {
    ...p,
    viewCount: Number.isFinite(p.viewCount) ? p.viewCount : 0,
    goodCount: Number.isFinite(p.goodCount) ? p.goodCount : 0,
  };
}

// 启动时优先从 data/posts.json 读取，重启 dev 后数据仍在
function loadPosts(): Post[] {
  try {
    const parsed = JSON.parse(fs.readFileSync(DATA_FILE, "utf8"));
    if (Array.isArray(parsed)) return parsed.map(normalizePost);
  } catch {
    // 文件不存在或解析失败时退回种子数据
  }
  return seedPosts.map((p) => ({ ...p }));
}

function savePosts() {
  fs.mkdirSync(path.dirname(DATA_FILE), { recursive: true });
  fs.writeFileSync(DATA_FILE, JSON.stringify(posts, null, 2), "utf8");
}

const posts: Post[] = globalForPosts.__lab3Posts ?? (globalForPosts.__lab3Posts = loadPosts());
 
export async function getPosts(category?: string) {
  "use cache";                // 这份数据构建期生成并缓存  
  cacheLife("minutes");	// 1分钟后在后台重新生成，1小时过期
  cacheTag("posts");		// 打标签，写操作后可精准失效
  return category && category !== "全部" ? posts.filter(p => p.category === category) : posts;
}
export async function getPost(slug: string) {
  "use cache";
  cacheLife("minutes");
  cacheTag("posts");
  return posts.find(p => p.slug === slug);
}
export async function getCategories() {
  const all = await getPosts();
  return ["全部", ...Array.from(new Set(all.map(p => p.category)))];
}
export async function addPost(p: Omit<Post, "id" | "slug" | "publishedAt" | "viewCount" | "goodCount">) {
  const post: Post = { ...p, id: String(Date.now()), slug: "post-" + Date.now(), publishedAt: new Date().toISOString().slice(0, 10), viewCount: 0, goodCount: 0 };
  posts.unshift(post);
  savePosts();
  return post;
}
export async function updatePost(slug: string, patch: Partial<Post>) {
  const i = posts.findIndex(p => p.slug === slug);
  if (i >= 0) {
    posts[i] = { ...posts[i], ...patch };
    savePosts();
  }
  return posts[i];
}
export async function deletePost(slug: string) {
  const i = posts.findIndex(p => p.slug === slug);
  if (i >= 0) {
    posts.splice(i, 1);
    savePosts();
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
  const post = posts.find(p => p.slug === slug);
  if(post) {
    post.viewCount += 1;
    savePosts();
  }
}
export async function incGoodCount(slug: string, isLike: boolean) {
  const post = posts.find(p => p.slug === slug);
  if(post){
    if(isLike){
      post.goodCount += 1;
    }else{
      // 防止负数，最小0
      if(post.goodCount > 0){
        post.goodCount -= 1;
      }
    }
    savePosts();
  }
}
