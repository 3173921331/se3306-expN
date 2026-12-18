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

export type QueryOpts = {
  q?: string;
  sort?: "publishedAt" | "goodCount" | "viewCount";
  isAsc?: boolean;
};

export type Comment = {
  id: string;
  postSlug: string;
  author: string;
  content: string;
  createdAt: string;
};