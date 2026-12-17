// PostItem.jsx
import PostDetail from "./PostDetail";
import usePostStore from "./usePostStore";

export default function PostItem({ post }) {
    const remove = usePostStore(state => state.remove);
    function handleDeleteClick() {
        remove(post.id);
    }
    return (
        <div className="post‑item">
            <h4>{post.title}</h4>
            <span style={{
                background: "green",
                color: "white",
                padding: "2px 6px",
                borderRadius: "4px",
                fontSize:"16px"
            }}>
                {post.category}
            </span>
            <p>
                {post.summary || post.content.slice(0, 60)}
            </p>
            <time>{post.publishedAt}</time>
            <PostDetail post={post} />
            <button onClick={handleDeleteClick}>删除文章</button>
        </div>
  )
}
