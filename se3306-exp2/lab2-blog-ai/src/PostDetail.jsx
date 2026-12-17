export default function PostDetail({post,onClose}){
  if(!post) return null;
  return (
    <div className="post-detail">
      <h2>{post.title}</h2>
      <div className="post-meta">分类:{post.category} 日期:{post.publishedAt}</div>
      <p>{post.content}</p>
      <button className="btn btn-normal" onClick={onClose}>关闭详情</button>
    </div>
  )
}
