"use client";
import { useState, useEffect } from "react";
import { toggleGoodAction } from "@/app/actions";

export default function LikeButton({ slug, initGood }: { slug: string , initGood:number}) {
  const [goodCount, setGoodCount] = useState(initGood);
  const [isLiked, setIsLiked] = useState(false);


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
    const nextLikeStatus = !isLiked;
    // 乐观更新
    if(nextLikeStatus){
      setGoodCount(v=>v+1);
    }else{
      setGoodCount(v=> Math.max(0, v-1));
    }
    // 调用服务端
    await toggleGoodAction(slug, nextLikeStatus);

    // 保存浏览器本地状态
    saveLocalLiked(slug, nextLikeStatus);
    setIsLiked(nextLikeStatus);
  }
  return (
    <button
      onClick={handleClick}
      aria-label={`给文章 ${slug} 点赞`}
      className="border px-3 py-1 rounded cursor-pointer hover:bg-gray-100"
    >
      点赞 {goodCount}
    </button>
  );
}
