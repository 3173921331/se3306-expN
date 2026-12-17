export default function PostItem({post,onClick,onDelete}){
  return (
    <article className="post-item">
      <h3 onClick={onClick}>{post.title}</h3>
      <div className="post-meta">[{post.category}] {post.publishedAt}</div>
      <p>{post.summary}</p>
      <button className="btn btn-danger" onClick={onDelete}>删除</button>
    </article>
  )
}
