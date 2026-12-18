// lib/db.ts　Prisma + SQLite 数据客户端（本地/传统 Node 部署使用）
// 用动态 import 延迟加载，部署到 EdgeOne 时如果走 Blob 存储就不会加载 Prisma 引擎
import type { PrismaClient } from "@prisma/client";

const globalForPrisma = globalThis as unknown as { prisma?: PrismaClient };

export async function getPrisma(): Promise<PrismaClient> {
  if (!globalForPrisma.prisma) {
    const { PrismaClient } = await import("@prisma/client");
    globalForPrisma.prisma = new PrismaClient({
      log: process.env.NODE_ENV === "development" ? ["error", "warn"] : ["error"],
    });
  }
  return globalForPrisma.prisma;
}
