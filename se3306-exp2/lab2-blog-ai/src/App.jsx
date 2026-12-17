import { useState } from 'react'
import usePostStore from './usePostStore'
import Header from './Header'
import PostForm from './PostForm'
import CategoryFilter from './CategoryFilter'
import PostList from './PostList'
import PostDetail from './PostDetail'
import RemotePosts from './RemotePosts'
import './App.css'

function App() {
  const {posts,remove} = usePostStore();
  const [currentCategory, setCurrentCategory] = useState("全部");
  const [viewId, setViewId] = useState(null);

  const filteredPosts = currentCategory === "全部"
    ? posts
    : posts.filter(p=>p.category === currentCategory);

  const viewPost = posts.find(p=>p.id === viewId)

  return (
      <div className="container">
        <Header />
        <PostForm />
        <CategoryFilter currentCategory={currentCategory} onChange={setCurrentCategory}/>
        <PostList posts={filteredPosts} onItemClick={(id)=>setViewId(id)} onDelete={(id)=>remove(id)} />
        <PostDetail post={viewPost} onClose={()=>setViewId(null)} />
        <RemotePosts />
      </div>
    )


}

export default App
