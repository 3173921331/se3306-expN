// src/RemotePosts.jsx —— 三态渲染（数据来自本地 mock 后台）
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";

export default function RemotePosts() {
  // 查询获取文章列表
  const { data, isPending, isError, error } = useQuery({
    queryKey: ["posts"],
    queryFn: import.meta.env.PROD
      ? async () => {
          // 生产环境：使用内存mock
          const res = await mockRequest("/posts");
          return res.data;
        }
      : async () => {
          // 开发环境：访问本地 json‑server
          const res = await fetch("http://localhost:3000/posts?_limit=10");
          return res.json();
        },
  });

  const qc = useQueryClient();

  // 乐观更新（添加一条：先秒出、失败回滚）：
  const addPost = useMutation({
    mutationFn: import.meta.env.PROD
      ? async (post) => {
          // 生产环境调用mock
          const ret = await mockRequest("/posts", {
            method: "POST",
            body: JSON.stringify(post),
          });
          return ret.data;
        }
      : async (post) => {
          // 开发环境调用json‑server
          const r = await fetch("http://localhost:3000/posts", {
            method: "POST",
            body: JSON.stringify(post),
            headers: { "Content‑type": "application/json; charset=UTF‑8" },
          });
          return r.json();
        },

    onMutate: async (post) => {                       // ① 先取消旧查询、保存旧列表
      await qc.cancelQueries({ queryKey: ["posts"] });
      const prev = qc.getQueryData(["posts"]);
      // 修复：增加临时id，兜底 old 为 undefined
      const tempPost = { ...post, id: "temp_" + Date.now() };
      qc.setQueryData(["posts"], old => [tempPost, ...(old ?? [])]);  // ② 乐观插入（界面秒出）
      return { prev };
    },
    onError: (_e, _t, ctx) => qc.setQueryData(["posts"], ctx.prev),  // ③ 失败回滚
    onSettled: () => qc.invalidateQueries({ queryKey: ["posts"] }),   // ④ 重新拉取对齐
  });

  // 按钮点击触发新增
  function handleClickAdd() {
    addPost.mutate({
      title: "测试新增文章",
      category: "技术",
      summary: "乐观更新测试",
      content: "来自json‑server模拟后台",
      publishedAt: "2026‑12‑18"
    })
  }

  // --------三态渲染--------
  if (isPending) return <p>加载中…</p>;            // 三态之一：pending
  if (isError)   return <p>出错了：{error.message}</p>;  // 三态之二：error
  // 三态之三：success → 渲染 data

  return (
    <div>
      <h3>服务端文章列表</h3>
      <p>
        {import.meta.env.PROD
          ? "【生产环境】使用mock内存数据（刷新数据丢失）"
          : "【开发环境】使用json‑server本地后台"}
      </p>
      <button onClick={handleClickAdd}>新增文章</button>
      <ul>
        {data.map((item) => (
          <li key={item.id}>
            {item.title} | {item.category}
          </li>
        ))}
      </ul>
    </div>
  );
}
