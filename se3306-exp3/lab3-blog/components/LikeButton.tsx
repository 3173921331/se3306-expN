"use client";
import { useState, useEffect, useRef } from "react";
import { toggleGoodAction } from "@/app/actions";

export default function LikeButton({ slug, initGood }: { slug: string , initGood:number}) {
  const [goodCount, setGoodCount] = useState(initGood);
  const [isLiked, setIsLiked] = useState(false);
  const [pending, setPending] = useState(false);
  const pendingRef = useRef(false);


  useEffect(() => {
    const raw = sessionStorage.getItem("liked_slugs");
    const likedSet: string[] = raw ? JSON.parse(raw) : [];
    setIsLiked(likedSet.includes(slug));
  }, [slug]);

  // 更新本地storage
  function saveLocalLiked(slugVal:string, liked:boolean){
    const raw = sessionStorage.getItem("liked_slugs");
    const arr: string[] = raw ? JSON.parse(raw) : [];
    if(liked){
      if(!arr.includes(slugVal)) arr.push(slugVal);
    }else{
      const idx = arr.indexOf(slugVal);
      if(idx > -1) arr.splice(idx,1);
    }
    sessionStorage.setItem("liked_slugs", JSON.stringify(arr));
  }

  async function handleClick() {
    // 用 ref 立即拦截同一事件循环内的连续点击，避免重复加减
    if (pendingRef.current) return;
    pendingRef.current = true;

    const nextLikeStatus = !isLiked;
    const prevGoodCount = goodCount;
    const prevLiked = isLiked;

    setPending(true);
    // 先把状态和 sessionStorage 一起更新，
    // 这样即使 Server Action 触发页面重渲染，按钮状态也不会被重置成“未点赞”
    setGoodCount(v => (nextLikeStatus ? v + 1 : Math.max(0, v - 1)));
    setIsLiked(nextLikeStatus);
    saveLocalLiked(slug, nextLikeStatus);

    try {
      // 调用服务端
      await toggleGoodAction(slug, nextLikeStatus);
    } catch (error) {
      // 服务端失败时回滚，避免界面和数据库不一致
      setGoodCount(prevGoodCount);
      setIsLiked(prevLiked);
      saveLocalLiked(slug, prevLiked);
      console.error("点赞失败", error);
    } finally {
      pendingRef.current = false;
      setPending(false);
    }
  }
  return (
    <button
      onClick={handleClick}
      disabled={pending}
      aria-label={`给文章 ${slug} 点赞`}
      className="border px-3 py-1 rounded cursor-pointer hover:bg-gray-100 disabled:opacity-50 disabled:cursor-not-allowed"
    >
      点赞 {goodCount}
    </button>
  );
}
