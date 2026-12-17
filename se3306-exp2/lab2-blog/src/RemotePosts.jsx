import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { mockRequest } from "./api/mock";

export default function RemotePosts() {
  const { data, isPending, isError, error } = useQuery({
    queryKey: ["posts"],
    queryFn: import.meta.env.PROD
      ? async () => {
          const res = await mockRequest("/posts");
          return res.data;
        }
      : async () => {
          const res = await fetch("http://localhost:3000/posts?_limit=10");
          return res.json();
        },
  });

  const qc = useQueryClient();

  const addPost = useMutation({
    mutationFn: import.meta.env.PROD
      ? async (post) => {
          const ret = await mockRequest("/posts", {
            method: "POST",
            body: JSON.stringify(post),
          });
          return ret.data;
        }
      : async (post) => {
          const r = await fetch("http://localhost:3000/posts", {
            method: "POST",
            body: JSON.stringify(post),
            headers: { "Content‑type": "application/json; charset=UTF‑8" },
          });
          return r.json();
        },

    onMutate: async (post) => {
      await qc.cancelQueries({ queryKey: ["posts"] });
      const prev = qc.getQueryData(["posts"]);
      const tempPost = { ...post, id: "temp_" + Date.now() };
      qc.setQueryData(["posts"], (old) => [tempPost, ...(old ?? [])]);
      return { prev };
    },
    onError: (_e, _t, ctx) => qc.setQueryData(["posts"], ctx.prev),
    onSettled: () => qc.invalidateQueries({ queryKey: ["posts"] }),
  });

  function handleClickAdd() {
    addPost.mutate({
      title: "测试新增文章",
      category: "技术",
      summary: "乐观更新测试",
      content: "内容测试",
      publishedAt: "2026‑12‑18",
    });
  }

  if (isPending) return <p>加载中…</p>;
  if (isError) return <p>出错了：{error.message}</p>;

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
