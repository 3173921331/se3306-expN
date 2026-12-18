// components/RemotePosts.tsx
"use client";
import { useEffect, useState } from "react";
import Link from "next/link";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import type { Post,QueryOpts } from "@/lib/types";

const PAGE_SIZE_OPTIONS = [5, 10, 20];
const DEFAULT_PAGE_SIZE = 5;
 
export default function RemotePosts({
  categories,
  initialPosts,
  queryOpt,
}: {
  categories: string[];
  initialPosts: Post[];
  queryOpt: QueryOpts;
}) {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  // 过滤/排序/分页条件全部从 URL 读取，刷新或分享链接时不丢
  const category = searchParams.get("category") || "全部";
  const rawSort = searchParams.get("sort");
  const sort: NonNullable<QueryOpts["sort"]> =
    rawSort === "publishedAt" || rawSort === "goodCount" || rawSort === "viewCount"
      ? rawSort
      : queryOpt.sort ?? "publishedAt";
  const isAsc = searchParams.has("isAsc")
    ? searchParams.get("isAsc") === "true"
    : queryOpt.isAsc ?? false;
  const q = searchParams.get("q") ?? queryOpt.q ?? "";
  const pageParam = Number(searchParams.get("page"));
  const page = Number.isInteger(pageParam) && pageParam >= 1 ? pageParam : 1;
  const sizeParam = Number(searchParams.get("pageSize"));
  const pageSize = PAGE_SIZE_OPTIONS.includes(sizeParam) ? sizeParam : DEFAULT_PAGE_SIZE;

  const [inputValue, setInputValue] = useState(q);
  useEffect(() => {
    setInputValue(q);
  }, [q]);

  // 把条件写回 URL；值为 null 的参数会被删除
  function updateQuery(patch: Record<string, string | null>) {
    const next = new URLSearchParams(searchParams.toString());
    for (const [key, value] of Object.entries(patch)) {
      if (value === null || value === "") next.delete(key);
      else next.set(key, value);
    }
    const qs = next.toString();
    router.replace(qs ? `${pathname}?${qs}` : pathname, { scroll: false });
  }

  const { data, isPending, isError } = useQuery({
    queryKey: ["posts", category, sort, isAsc, q],
    queryFn: async () => {
      const params = new URLSearchParams();
      params.set("category", category);
      if (sort) params.set("sort", sort);;
      if (isAsc) params.set("isAsc", String(isAsc));
      if (q.trim()) params.set("q", q.trim());
      return fetch(`/api/posts?${params.toString()}`).then(r => r.json());
    },
    enabled: category !== "全部",   // 首屏用服务端数据，切分类才请求接口
  });
 
  let posts: Post[] = category === "全部" ? initialPosts : (data ?? []);

  // 搜索过滤：标题、正文模糊匹配，忽略大小写
  const keyword = q.trim().toLowerCase();
  if (keyword) {
    posts = posts.filter(
      (p) =>
        p.title.toLowerCase().includes(keyword) ||
        p.content.toLowerCase().includes(keyword)
    );
  }

  if (sort) {
    posts = [...posts].sort((a, b) => {
      let cmp = 0;
      switch (sort) {
        case "publishedAt":
          cmp = a.publishedAt.localeCompare(b.publishedAt);
          break;
        case "goodCount":
          cmp = a.goodCount - b.goodCount;
          break;
        case "viewCount":
          cmp = a.viewCount - b.viewCount;
          break;
      }
      return isAsc ? cmp : -cmp;
    });
  }

  const totalPages = Math.max(1, Math.ceil(posts.length / pageSize));
  const safePage = Math.min(page, totalPages);
  const pagedPosts = posts.slice((safePage - 1) * pageSize, safePage * pageSize);

  // 点击搜索（改 URL 并回到第一页）
  const handleSearch = () => {
    updateQuery({ q: inputValue.trim() || null, page: null });
  };
  // 回车也触发搜索
  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Enter") handleSearch();
  };
 
  return (
    <div className="space-y-4">
    <div className="flex items-center gap-2 w-full">
      <input
        type="text"
        onChange={(e) => setInputValue(e.target.value)}
        onKeyDown={handleKeyDown}
        placeholder="搜索标题或正文"
        value={inputValue}
        className="border px-3 py-1 rounded h-10 flex-1"
      />
      <button
        onClick={handleSearch}
        className="border px-4 py-1 rounded h-8 bg-blue-500 text-white cursor-pointer"
      >
        搜索
      </button>
    </div>
      <div className="flex gap-2">
        {categories.map(c => (
          <button
            key={c}
            onClick={() => updateQuery({ category: c === "全部" ? null : c, page: null })}
            className={"border px-3 py-1 rounded cursor-pointer " + (c === category ? "bg-blue-500 text-white" : "")}
          >
            {c}
          </button>
        ))}
      </div>
      <div className="flex items-center gap-2">
        排序：
        <button
            key={"publishedAt"}
            onClick={() => updateQuery({ sort: "publishedAt", page: null })}
          className={"border px-3 py-1 rounded cursor-pointer " + ("publishedAt" === sort ? "bg-blue-500 text-white" : "")}
          >
            时间
        </button>
        <button
            key={"goodCount"}
            onClick={() => updateQuery({ sort: "goodCount", page: null })}
          className={"border px-3 py-1 rounded cursor-pointer " + ("goodCount" === sort ? "bg-blue-500 text-white" : "")}
          >
            点赞
        </button>
        <button
            key={"viewCount"}
            onClick={() => updateQuery({ sort: "viewCount", page: null })}
          className={"border px-3 py-1 rounded cursor-pointer " + ("viewCount" === sort ? "bg-blue-500 text-white" : "")}
          >
            浏览
        </button>
        <button
            key={"order"}
            onClick={() => updateQuery({ isAsc: String(!isAsc), page: null })}
          className={"border px-3 py-1 rounded cursor-pointer "}
          >
            {isAsc ? "升序↑" : "降序↓"}
          </button>
        
      </div>
      {category !== "全部" && isPending ? (
        <p>加载中...</p>
      ) : category !== "全部" && isError ? (
        <p>出错了</p>
      ) : posts.length === 0 ? (
        <p>这个分类还没有文章。</p>
      ) : (
        <>
          <ul className="space-y-2">
            {pagedPosts.map((p: Post) => (
                  <li key={p.id} className="flex items-center justify-between border-b pb-1">
                  <Link href={`/posts/${p.slug}`} className="text-blue-600 hover:underline">
                  {p.title}
                  </Link>
                  <span className="text-sm text-gray-500">{p.publishedAt} · 浏览{p.viewCount} · 点赞{p.goodCount} · 
                      <Link href={`/posts/${p.slug}/edit`} className="text-sm text-gray-500 hover:underline">
                      编辑
                      </Link>
                  </span>
                
              </li>
            ))}
          </ul>
          <div className="flex items-center gap-2 pt-2 flex-wrap">
            <button
              onClick={() => updateQuery({ page: String(safePage - 1) })}
              disabled={safePage <= 1}
              className="border px-3 py-1 rounded cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              上一页
            </button>
            {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
              <button
                key={n}
                onClick={() => updateQuery({ page: String(n) })}
                className={
                  "border px-3 py-1 rounded cursor-pointer " +
                  (n === safePage ? "bg-blue-500 text-white border-blue-500" : "")
                }
              >
                {n}
              </button>
            ))}
            <button
              onClick={() => updateQuery({ page: String(safePage + 1) })}
              disabled={safePage >= totalPages}
              className="border px-3 py-1 rounded cursor-pointer disabled:opacity-40 disabled:cursor-not-allowed"
            >
              下一页
            </button>
            <span className="text-sm text-gray-600 flex items-center gap-1">
              共 {posts.length} 篇 · 每页
              <select
                value={pageSize}
                onChange={(e) => updateQuery({ pageSize: e.target.value, page: null })}
                className="border rounded px-1 py-0.5 cursor-pointer"
                aria-label="每页显示篇数"
              >
                {PAGE_SIZE_OPTIONS.map((n) => (
                  <option key={n} value={n}>{n}</option>
                ))}
              </select>
              篇 · 第 {safePage}/{totalPages} 页
            </span>
          </div>
        </>
      )}
    </div>
  );
}