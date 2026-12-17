// PostForm.jsx
import { useState } from "react"

export default function PostForm({onAddPost}) {
    const [title, setTitle] = useState("");
    const [category, setCategory] = useState("");
    const [summary, setSummary] = useState("");
    const [content, setContent] = useState("");

    function handleSubmit(e) {
        e.preventDefault();

        const newPost = {
            title,
            category,
            summary,
            content,
            id: String(Date.now()),
            publishedAt: new Date().toISOString().slice(0, 10),
        };
        

        onAddPost(newPost);

        setTitle("");
        setCategory("");
        setSummary("");
        setContent("");
    }
    return (
        <div className="post-form">
            <h3>写新文章</h3>
            <form onSubmit={handleSubmit}>
                <div>
                    <label>标题：
                    <input type="text" value={title} onChange={(e) => setTitle(e.target.value)} placeholder="请输入标题"
                        />
                    </label>
                </div>
                <div>
                    <label>分类：
                        <input
                            type="text"
                            value={category}
                            onChange={(e) => setCategory(e.target.value)}
                            placeholder="例如：技术 / 随笔"
                            />
                    </label>
                </div>
                <div>
                    <label>摘要：
                        <input
                            type="text"
                            value={summary}
                            onChange={(e) => setSummary(e.target.value)}
                            placeholder="文章摘要"
                            />
                    </label>
                </div>
                <div>
                    <label>正文：
                        <textarea
                            value={content}
                            onChange={(e) => setContent(e.target.value)}
                            placeholder="写下正文内容"
                        ></textarea>
                    </label>
                </div>
                <button type="submit">发布文章</button>
            </form>
        </div>
    )
}