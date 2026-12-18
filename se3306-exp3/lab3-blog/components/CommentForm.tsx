// components/CommentForm.tsx　评论提交表单（客户端组件）
"use client";
import { useActionState, useEffect, useRef } from "react";
import { addCommentAction, type CommentState } from "@/app/actions";

const initialState: CommentState = {};

export default function CommentForm({ slug }: { slug: string }) {
  const [state, formAction, isPending] = useActionState(addCommentAction, initialState);
  const formRef = useRef<HTMLFormElement>(null);

  // 提交成功后清空输入框
  useEffect(() => {
    if (state.ok) formRef.current?.reset();
  }, [state]);

  return (
    <form ref={formRef} action={formAction} className="space-y-2">
      <input type="hidden" name="slug" value={slug} />
      <input
        name="author"
        placeholder="昵称"
        className="border p-2 block w-full rounded"
      />
      <textarea
        name="content"
        placeholder="写下你的评论"
        rows={3}
        className="border p-2 block w-full rounded"
      />
      {state.error && <p className="text-red-600 text-sm">{state.error}</p>}
      <button
        disabled={isPending}
        className="bg-blue-500 text-white px-4 py-2 rounded cursor-pointer hover:bg-blue-600 disabled:opacity-50 disabled:cursor-not-allowed"
      >
        {isPending ? "发布中..." : "发表评论"}
      </button>
    </form>
  );
}
