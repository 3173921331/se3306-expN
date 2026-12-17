// PostDetail.jsx
import { useState } from "react";

export default function PostDetail({ post }) {
  const [show, setShow] = useState(false);

  function handleClick(p) {
    setShow(!show);
    console.log(p.content);
  }

  return (
    <div>
      <button onClick={() => handleClick(post)}>文章详细</button>
      {show && <span>{post.content}</span>}
    </div>
  );
}
