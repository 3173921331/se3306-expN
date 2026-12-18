import { getPost, getPosts } from "@/lib/posts";
import LikeButton from "@/components/LikeButton";
import { removePost } from "@/app/actions";

import { Suspense } from "react";
import Comments from "@/components/Comments";
import ViewCounter from "@/components/ViewCounter";

// Next16 需要，消除 URL data outside of Suspense 警告
export const instant = false;

// 构建阶段预生成哪些slug的详情页面
export async function generateStaticParams() {
  const posts = await getPosts();
  return posts.map((p) => ({ slug: p.slug }));
}

// params 是 Promise，一定要 await params
export default async function PostPage({
  params,
}: {
  params: Promise<{ slug: string }>;
}) {
  const { slug } = await params;
  const post = await getPost(slug);

  if (!post) {
    return <p>文章不存在</p>;
  }

  return (
      <article className="space-y-4">
        <ViewCounter slug={post.slug} />
          
        <h1 className="text-2xl font-bold">{post.title}</h1>
        <p className="text-sm text-gray-500">
            {post.category} · {post.publishedAt} · {post.viewCount}
        </p>
        <p>{post.content}</p>
        {/* 点赞按钮，客户端交互组件 */}
        <LikeButton slug={post.slug} initGood={post.goodCount}/>
        <form action={removePost}>
        <input type="hidden" name="slug" value={post.slug} />
        <button className="text-red-600 cursor-pointer hover:underline">删除本文</button>
        </form>
        <a href={`/posts/${post.slug}/edit`}>编辑本文</a>
        <Suspense fallback={<p>评论加载中…</p>}>
            <Comments slug={post.slug} />
        </Suspense>
    </article>
  );
}
