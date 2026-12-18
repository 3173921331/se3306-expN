// app/new/page.tsx　服务端页：先把分类取出来
import { getCategories } from "@/lib/posts";
import NewPostForm from "./NewPostForm";
 
export default async function NewPostPage() {
  const categories = await getCategories();
  return <NewPostForm categories={categories} />;
}