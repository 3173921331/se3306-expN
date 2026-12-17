import { useState } from "react";
import usePostStore from "./usePostStore";

export default function PostForm() {
  const { publish } = usePostStore();
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("技术");
  const [summary, setSummary] = useState("");
  const [content, setContent] = useState("");

  const handleSubmit = (e) => {
    e.preventDefault();
    if(!title) return;
    publish({title,category,summary,content});
    setTitle("");setSummary("");setContent("");
  }

  return (
    <form className="post-form" onSubmit={handleSubmit}>
      <h3>发布新文章</h3>
      <div className="form-row">
        <label>标题</label>
        <input value={title} onChange={e=>setTitle(e.target.value)} />
      </div>
      <div className="form-row">
        <label>分类</label>
        <select value={category} onChange={e=>setCategory(e.target.value)}>
          <option>技术</option>
          <option>随笔</option>
          <option>生活</option>
        </select>
      </div>
      <div className="form-row">
        <label>摘要</label>
        <input value={summary} onChange={e=>setSummary(e.target.value)} />
      </div>
      <div className="form-row">
        <label>正文</label>
        <textarea value={content} onChange={e=>setContent(e.target.value)}></textarea>
      </div>
      <button className="btn btn-primary" type="submit">发布</button>
    </form>
  )
}
