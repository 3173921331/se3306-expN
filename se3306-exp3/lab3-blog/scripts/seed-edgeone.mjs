// scripts/seed-edgeone.mjs　把本地 data/*.json 的数据导入 EdgeOne Blob 存储
// 用法（本地执行）：
//   $env:EDGEONE_PROJECT_ID="pages-xxxx"
//   $env:EDGEONE_API_TOKEN="xxxx"
//   node scripts/seed-edgeone.mjs
import { getStore } from "@edgeone/pages-blob";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const projectRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const dataDir = path.join(projectRoot, "data");

const projectId = process.env.EDGEONE_PROJECT_ID;
const token = process.env.EDGEONE_API_TOKEN;
if (!projectId || !token) {
  console.error("缺少环境变量 EDGEONE_PROJECT_ID 或 EDGEONE_API_TOKEN");
  process.exit(1);
}

function readJson(fileName, fallback) {
  try {
    return JSON.parse(fs.readFileSync(path.join(dataDir, fileName), "utf8"));
  } catch {
    return fallback;
  }
}

const store = getStore({
  name: "lab3-blog",
  projectId,
  token,
  consistency: "strong",
});

const posts = readJson("posts.json", []);
const comments = readJson("comments.json", []);

for (const p of posts) {
  await store.setJSON(`blog/posts/${p.slug}.json`, p);
}
for (const c of comments) {
  await store.setJSON(`blog/comments/${c.postSlug}/${c.id}.json`, c);
}
await store.setJSON("blog/meta/seeded.json", { seededAt: new Date().toISOString() });

console.log(`已导入 ${posts.length} 篇文章、${comments.length} 条评论到 EdgeOne Blob`);
