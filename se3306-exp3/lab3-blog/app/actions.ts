// app/actions.ts
"use server";
import { addPost, updatePost, deletePost, getPost, incGoodCount, incViewCount } from "@/lib/posts";
import { addComment } from "@/lib/comments";
import { revalidatePath, updateTag } from "next/cache";
import { redirect } from "next/navigation";
 
export type CreateState = { ok?: boolean; error?: string };
export type CommentState = { ok?: boolean; error?: string };
 
export async function createPost(
  prevState: CreateState,
  formData: FormData,
): Promise<CreateState> {
  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();
  const category = String(formData.get("category") || "技术");
  if (!title || !content) return { error: "标题和正文不能为空" };
  await addPost({ title, content, category });
  revalidatePath("/");
  updateTag("posts");
  return { ok: true };
}

export async function editPost(formData: FormData) {
  const slug = String(formData.get("slug"));
  const title = String(formData.get("title") || "").trim();
  const content = String(formData.get("content") || "").trim();
  await updatePost(slug, { title, content });
  revalidatePath("/");
  revalidatePath(`/posts/${slug}`);
  updateTag("posts");
  redirect("/");   // 保存后自动回首页
}
 
export async function removePost(formData: FormData) {
  const slug = String(formData.get("slug"));
  await deletePost(slug);
  revalidatePath("/");
  updateTag("posts");
  redirect("/");   // 删除后自动回首页
}

// 浏览计数动作
export async function addViewAction(slug:string) {
  await incViewCount(slug);
  updateTag("posts");
}

// 点赞计数动作
export async function toggleGoodAction(slug:string, isLike:boolean) {
  await incGoodCount(slug, isLike);
  updateTag("posts");
}

// 发表评论动作
export async function addCommentAction(
  prevState: CommentState,
  formData: FormData,
): Promise<CommentState> {
  const slug = String(formData.get("slug") || "").trim();
  const author = String(formData.get("author") || "").trim();
  const content = String(formData.get("content") || "").trim();
  if (!author || !content) return { error: "昵称和评论不能为空" };
  const post = await getPost(slug);
  if (!post) return { error: "文章不存在" };
  await addComment(slug, author, content);
  revalidatePath(`/posts/${slug}`);
  return { ok: true };
}