import { useState } from "react";
import Header from "./Header";
import PostForm from "./PostForm";
import CategoryFilter from "./CategoryFilter";
import PostList from "./PostList";
import useLocalStorage from "./useLocalStorage"

// 初始模拟数据
const initialPosts = [
  {
    id:"1",
    title:"第一篇React博客",
    category:"技术",
    summary:"学习JSX语法",
    content:"JSX会编译成React.createElement调用",
    publishedAt:"2026-09-01"
  },
  {
    id:"2",
    title:"自定义Hook",
    category:"随笔",
    summary:"复用组件逻辑",
    content:"自定义Hook以use开头",
    publishedAt:"2026-09-02"
  }
];

export default function App() {
  const [posts, setPosts] = useLocalStorage("blog_posts", initialPosts);
  const [currentCategory, setCurrentCategory] = useState("全部");

  function handleAddPost(newPostData) {
    setPosts([newPostData, ...posts]);
  }
  function handleDeletePost(removeId) {
    setPosts(prevPosts => prevPosts.filter(posts => posts.id !== removeId));
  }
  function onChangeCategory(cat) {
    setCurrentCategory(cat);
  }

  const totalCount = posts.length;
  const techCount = posts.filter(post => post.category === "技术").length;
  const essayCount = posts.filter(post => post.category === "随笔").length;
  return (
    <>
      <Header />
      <div style={{ margin: "8px 0" }}>
        <p>文章总数：{totalCount}</p>
        <p>技术：{techCount}篇 | 随笔：{essayCount}篇</p>
      </div>
      <PostForm onAddPost={handleAddPost} />
      <CategoryFilter currentCategory={currentCategory} onChangeCategory={onChangeCategory}/>
      <PostList posts={posts} onDeletePost={handleDeletePost} currentCategory={currentCategory}/>
    </>
  )
}