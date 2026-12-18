// scripts/prune-edgeone.mjs
// EdgeOne 云函数包上限 128MiB。线上数据已改用 EdgeOne Blob，不需要 Prisma 引擎；
// 项目也没有使用 next/image 的优化功能，可以移除各平台的 sharp/libvips 二进制。
import fs from "node:fs";
import path from "node:path";

const projectRoot = process.cwd();
const standaloneModules = path.join(projectRoot, ".next", "standalone", "node_modules");

if (!fs.existsSync(path.join(projectRoot, ".edgeone"))) {
  console.log("[prune-edgeone] 非 EdgeOne 构建，跳过");
  process.exit(0);
}

if (!fs.existsSync(standaloneModules)) {
  console.log("[prune-edgeone] 没有 standalone/node_modules，跳过");
  process.exit(0);
}

const targets = ["@img", "@prisma", ".prisma", "sharp"];
for (const name of targets) {
  const target = path.join(standaloneModules, name);
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
    console.log(`[prune-edgeone] 已移除 ${name}`);
  }
}

// Next standalone 会在 .next/node_modules 下生成指向 @prisma/client 的链接，
// 上面的目标被移除后这里会变成断链，打包时会报 ENOENT，需要一并删除。
const nested = path.join(projectRoot, ".next", "standalone", ".next", "node_modules");
for (const name of ["@prisma", "@img", "sharp"]) {
  const target = path.join(nested, name);
  if (fs.existsSync(target)) {
    fs.rmSync(target, { recursive: true, force: true });
    console.log(`[prune-edgeone] 已移除嵌套链接 ${name}`);
  }
}

let total = 0;
function walk(dir) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, entry.name);
    if (entry.isDirectory()) walk(p);
    else total += fs.statSync(p).size;
  }
}
walk(standaloneModules);
console.log(`[prune-edgeone] standalone/node_modules 剩余 ${(total / 1024 / 1024).toFixed(1)} MiB`);
