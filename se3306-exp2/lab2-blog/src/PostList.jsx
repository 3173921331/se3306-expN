import PostItem from "./PostItem";

export default function PostList({ posts, onDeletePost, currentCategory }) {
    let currentPosts;
    if (currentCategory === "全部") {
        currentPosts = posts;
    }
    else {
        currentPosts = posts.filter(p => p.category === currentCategory);
    }
    return (
        <div className="post-list">
            <h3>文章列表</h3>
            {
                currentPosts.length === 0 ? (<p>还没有文章，写下第一篇吧</p>) : (
                    currentPosts.map(currentPosts => {
                        return <PostItem key={currentPosts.id} post={currentPosts} onDeletePost={onDeletePost}/>
                    })
                )
            }
        </div>
    );
}