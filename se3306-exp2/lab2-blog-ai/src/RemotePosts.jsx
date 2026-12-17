import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';

export default function RemotePosts() {
  const qc = useQueryClient();

  // =====这里就是 useQuery！页面加载自动GET /posts=====
  const { data, isPending, isError, error } = useQuery({
    queryKey: ["posts"],
    queryFn: async () => {
      const res = await fetch("http://localhost:3000/posts");
      if(!res.ok) throw new Error("请求失败");
      const list = await res.json();
      console.log("拿到后端数据", list); // F12控制台可以打印看到
      return list;
    }
  });

  // useMutation：点击按钮新增（POST）
  const addPost = useMutation({
    mutationFn: (post) => fetch("http://localhost:3000/posts", {
      method: "POST",
      body: JSON.stringify(post),
      headers: { "Content-type": "application/json; charset=UTF-8" },
    }).then(r => r.json()),

    onMutate: async (post) => {
      await qc.cancelQueries({ queryKey: ["posts"] });
      const prev = qc.getQueryData(["posts"]);
      qc.setQueryData(["posts"], old => [...(old ?? []), post]);
      return { prev };
    },
    onError: (_e, _t, ctx) => qc.setQueryData(["posts"], ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });

  if (isPending) return <div className="remote-block"><h3>服务端文章列表</h3><p>加载中…</p></div>;
  if (isError) return <div className="remote-block"><h3>服务端文章列表</h3><p>出错：{error.message}</p></div>;

  return (
    <div className="remote-block">
      <h3>json‑server服务端文章列表</h3>
      <button className="btn btn-primary" onClick={()=>addPost.mutate({title:"新远程文章",category:"随笔",summary:"测试乐观更新",content:"内容……"})}>添加远程文章</button>
      {/* 兜底 data可能undefined，用??[] */}
      {(data ?? []).map(p=>(
        <div key={p.id} style={{padding:"4px 0"}}>{p.title}</div>
      ))}
    </div>
  )
}
