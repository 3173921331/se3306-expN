// components/Comments.tsx　评论列表（服务端组件）+ 评论表单（客户端组件）
import { io } from "next/cache";
import { getComments } from "@/lib/comments";
import CommentForm from "./CommentForm";

export default async function Comments({ slug }: { slug: string }) {
  // Blob/数据库读取放在请求时执行，避免构建预渲染时读取动态数据
  await io();
  const comments = await getComments(slug);

  return (
    <section className="space-y-3 border-t pt-4">
      <h2 className="text-lg font-semibold">评论（{comments.length}）</h2>
      {comments.length === 0 ? (
        <p className="text-sm text-gray-500">还没有评论，来抢沙发吧。</p>
      ) : (
        <ul className="space-y-2">
          {comments.map((c) => (
            <li key={c.id} className="border-b pb-2">
              <p className="text-sm font-medium">
                {c.author}
                <span className="ml-2 text-xs text-gray-400">
                  {new Date(c.createdAt).toLocaleString("zh-CN")}
                </span>
              </p>
              <p className="whitespace-pre-wrap">{c.content}</p>
            </li>
          ))}
        </ul>
      )}
      <CommentForm slug={slug} />
    </section>
  );
}
