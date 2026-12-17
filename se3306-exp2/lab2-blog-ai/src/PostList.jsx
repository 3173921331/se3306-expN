import PostItem from "./PostItem";

export default function PostList({posts,onItemClick,onDelete}){
  if(posts.length === 0){
    return <p className="empty-tip">还没有文章，写下第一篇吧</p>
  }
  return <>
    {posts.map(p=>(
      <PostItem key={p.id} post={p} onClick={()=>onItemClick(p.id)} onDelete={()=>onDelete(p.id)} />
    ))}
  </>
}
