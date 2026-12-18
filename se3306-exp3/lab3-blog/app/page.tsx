// app/page.tsx　替换 5.2 的版本：全站只留这一个列表
import { Suspense } from "react";
import { getPosts, getCategories } from "@/lib/posts";
import RemotePosts from "../components/RemotePosts";
import { QueryOpts } from "../lib/types"
 
export default async function HomePage() {
  const posts = await getPosts();
  const categories = await getCategories();
  const queryOpt: QueryOpts = {
    q: "",
    sort: "publishedAt",
    isAsc: false,
  };
  const listKey = posts.map(p => p.id).join("-");   // 数据变了就重新挂载列表
  return (
    <Suspense fallback={<p>加载中…</p>}>
      <RemotePosts key={listKey} categories={categories} initialPosts={posts} queryOpt={queryOpt}/>
    </Suspense>
  );
}