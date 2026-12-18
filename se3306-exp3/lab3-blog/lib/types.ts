// lib/types.ts
export type Post = {
  id: string;
  slug: string;
  title: string;
  content: string;
  category: string;
  publishedAt: string;

  viewCount: number;
  goodCount: number;
};