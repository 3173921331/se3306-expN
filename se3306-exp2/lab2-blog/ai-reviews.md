# AI 代码审查与 AI 使用声明

> 实验：实验二 React 项目实战与 Zustand 状态管理
> 审查对象：任务 6 中 AI 在“不加约束”前提下生成的博客代码（AI 首版回答），以及仓库中的最终 AI 对照项目 `lab2-blog-ai`
> 人工修正版本：当前项目 `lab2-blog`
> 审查日期：2026-12-18
> 审查依据：React 官方文档 Rules of Hooks、Thinking in React、Choosing the Structure of State、Zustand 官方文档及实验指导书五检查点

## 一、AI 使用声明

1. 本实验业务代码按指导书与官方文档分段编写，AI 主要用于概念解释、报错翻译、官方文档对照和实验文档整理。
2. 任务 6 按指导书要求，让 AI 在不附加约束的情况下生成一版博客组件代码，形成对照项目 `lab2-blog-ai`；该版本仅作为审查对象，不直接作为主项目提交。
3. AI 输出的代码片段必须经过人工阅读、修改、本地运行验证后才能进入主项目。本文件中的“修改后”代码均能在当前 `lab2-blog` 或基础训练工程 `react_study` 中找到对应实现。
4. 实验截图、构建结果、部署链接均来自本机真实操作，没有使用 AI 虚构运行结果。
5. 本文件同时也是实验二根目录要求的 AI 使用声明与审查留痕文件。

## 二、审查方法

按以下五检查点逐项检查，每条记录包含三件套：

1. AI 代码原文（问题片段）及违反的官方规则；
2. 修改前后代码对比（diff 片段）；
3. 修改后的运行时行为说明（文字描述或截图）。

额外补充两项本次实验中真实遇到的专项检查：

- 补充检查点 6：乐观更新的临时对象 key 与缓存兜底；
- 补充检查点 7：Zustand selector 精确订阅。

## 三、检查点 1：组件职责

### 1.1 AI 原始问题片段

AI 首版回答把表单、列表、详情、删除、过滤全部写在同一个 `App` 组件中，组件超过 400 行，一个组件承担了太多职责。问题代码结构（节选，省略了与问题无关的 JSX）：

```jsx
// AI 首版：所有逻辑集中在 App
export default function App() {
  const [posts, setPosts] = useState([]);
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("");
  const [viewId, setViewId] = useState(null);
  const [currentCategory, setCurrentCategory] = useState("全部");

  function handleSubmit(e) { /* 表单提交 */ }
  function handleDelete(id) { /* 删除 */ }
  function handleEdit(id) { /* 编辑 */ }
  function handleFilter(cat) { /* 过滤 */ }

  return (
    <div>
      {/* 表单 JSX、过滤按钮、列表 map、详情 UI 全部写在同一个 return 中 */}
    </div>
  );
}
```

### 1.2 违反的官方规则

React 官方“Thinking in React”强调：一个组件只承担一个职责，复杂界面应拆成组件树；组件如果同时负责查询、表单、列表和详情展示，任何一处修改都可能影响整个组件，难以测试和复用。

### 1.3 修改前后对比

```diff
- export default function App() {
-   // 表单 state、文章 state、过滤 state、详情 state 全部写在这里
-   // handleSubmit / handleDelete / handleEdit / handleFilter 全部写在这里
-   return ( /* 表单、过滤、列表、详情全部在一个 return 中 */ );
- }
+ // App.jsx：只负责组合页面、当前分类和文章统计
+ <Header />
+ <PostForm />
+ <CategoryFilter currentCategory={currentCategory} onChangeCategory={onChangeCategory} />
+ <PostList posts={posts} currentCategory={currentCategory} />
+ <RemotePosts />
+
+ // 表单逻辑拆到 PostForm.jsx，列表拆到 PostList.jsx
+ // 单条文章拆到 PostItem.jsx，详情拆到 PostDetail.jsx
```

修改后主项目的组件职责：

| 组件 | 职责 | 行数量级 |
| --- | --- | --- |
| `App.jsx` | 组合页面、当前分类、文章统计 | 约 55 行 |
| `PostForm.jsx` | 四个受控字段、提交与清空 | 约 68 行 |
| `PostList.jsx` | 按分类过滤、渲染列表/空态 | 约 23 行 |
| `PostItem.jsx` | 单篇文章卡片、删除 | 约 30 行 |
| `PostDetail.jsx` | 展开/收起正文 | 约 18 行 |
| `RemotePosts.jsx` | 服务端列表三态与乐观更新 UI | 约 80 行 |

### 1.4 修改后的运行时行为

- 所有组件均未超过 200 行，单个组件职责单一。
- 修改 `PostForm` 的输入逻辑不会影响 `PostList`、`PostItem` 的渲染逻辑。
- `PostItem` 可以在列表之外单独复用，`PostDetail` 可以独立控制展开状态。
- 审查中另发现 `PostItem` 最初只显示 `post.summary`，摘要为空时卡片会出现空白；主项目改为 `post.summary || post.content.slice(0, 60)`，无摘要文章能显示正文前 60 字。

## 四、检查点 2：Hook 调用顺序

### 2.1 AI 原始问题片段

AI 首版曾把 `useState` 写在 `if` 条件分支内：

```jsx
export default function Demo() {
  const flag = true;

  if (flag) {
    const [count, setCount] = useState(0); // ❌ 在 if 中调用 Hook
  }

  return <div></div>;
}
```

### 2.2 违反的官方规则

React 官方 Rules of Hooks：“不要在循环、条件或嵌套函数中调用 Hook”。React 通过调用顺序为 Hook 分配槽位（`hookIndex`），条件分支会改变 Hook 的调用数量和顺序，导致 state 错配或直接报错。

### 2.3 修改前后对比

```diff
 export default function Demo() {
   const flag = true;
-
-  if (flag) {
-    const [count, setCount] = useState(0);
-  }
+
+  // 所有 Hook 都放在组件顶层，顺序固定
+  const [count, setCount] = useState(0);
+
+  if (!flag) return <div>不可见</div>;
 
-  return <div></div>;
+  return <div>{count}</div>;
 }
```

修改后在主项目中检查了所有 Hook 调用位置：

- `App.jsx`：`useState`、`usePostStore(selector)` 均在顶层；
- `PostForm.jsx`：五个 Hook 均在顶层；
- `RemotePosts.jsx`：`useQueryClient`、`useQuery`、`useMutation` 均在 `if (isPending) return ...` 之前调用；
- `PostDetail.jsx`：`useState` 在顶层。

### 2.4 修改后的运行时行为

- Hook 调用顺序在每次渲染中保持一致，不再出现 “Rendered more hooks than during the previous render” 一类错误。
- 条件控制只影响 JSX 返回结果，不影响 state 槽位；`count` 始终对应同一个 `useState`。

## 五、检查点 3：`useEffect` 依赖数组

### 3.1 AI 原始问题片段

AI 首版中的计数器把 `count` 写进 `setInterval`，却使用空依赖数组，也没有清理定时器：

```jsx
function Counter() {
  const [count, setCount] = useState(0);

  useEffect(() => {
    setInterval(() => {
      console.log(count);
    }, 1000);
  }, []); // ❌ 缺少 count 依赖，且没有清理函数

  return <div>{count}</div>;
}
```

### 3.2 违反的官方规则

React 官方“Synchronizing with Effects”和“Lifecycle of Reactive Effects”要求：Effect 中读取的 props/state 等响应式值应进入依赖数组；Effect 使用的定时器、订阅、事件监听必须有清理函数，否则会造成旧闭包和重复定时器。

### 3.3 修改前后对比

```diff
 function Counter() {
   const [count, setCount] = useState(0);
 
   useEffect(() => {
-    setInterval(() => {
-      console.log(count);
-    }, 1000);
-  }, []);
+    const timer = setInterval(() => {
+      // 函数式更新基于最新值，不捕获旧 count
+      setCount(prev => prev + 1);
+    }, 1000);
+
+    return () => clearInterval(timer); // 卸载时清理
+  }, []);
 
   return <div>{count}</div>;
 }
```

基础训练 `../react_study/src/test2-5.jsx` 中另外保留了依赖数组对比练习：

```jsx
useEffect(() => {
  console.log("【依赖count】useEffect执行，count =", count);
  document.title = `当前计数：${count}`;
}, [count]); // ✅ count 变化时重新执行

useEffect(() => {
  const timer = setInterval(() => {
    setCount(prev => prev + 1);
  }, 1000);
  return () => clearInterval(timer); // ✅ 清理
}, []);
```

闭包陷阱的修复：

```diff
- const trapClick = () => {
-   setTimeout(() => {
-     console.log("闭包陷阱打印count：", count); // 旧快照
-   }, 2000);
- };
+ const fixClick = () => {
+   setCount(prev => {
+     console.log("函数式更新拿到最新值：", prev);
+     return prev + 1;
+   });
+ };
```

### 3.4 修改后的运行时行为

训练 5 的实测截图显示：快速连续点击后，闭包陷阱版打印的是点击时的旧值（截图中为 `闭包陷阱打印count：2`，而页面当前计数已为 10）；函数式更新版每次都能拿到最新值。定时器组件卸载后不再继续执行，控制台没有残留的重复定时器输出。完整截图见 `screenshots/任务2_训练5.png`。

## 六、检查点 4：状态最小化

### 4.1 AI 原始问题片段

AI 首版把可以直接计算的文章总数又设成了 state，并用 Effect 同步：

```jsx
function PostView({ posts }) {
  const [total, setTotal] = useState(0); // ❌ 可由 posts.length 计算

  useEffect(() => {
    setTotal(posts.length);
  }, [posts]);

  return <div>文章总数：{total}</div>;
}
```

### 4.2 违反的官方规则

React 官方“Choosing the State Structure”指出：如果某个值可以由已有 state 或 props 计算得到，就不要为它单独设置 state；否则会出现两份数据不同步、额外的渲染和 Effect。

### 4.3 修改前后对比

```diff
 function PostView({ posts }) {
-  const [total, setTotal] = useState(0);
-
-  useEffect(() => {
-    setTotal(posts.length);
-  }, [posts]);
-
-  return <div>文章总数：{total}</div>;
+  const total = posts.length;
+
+  return <div>文章总数：{total}</div>;
 }
```

主项目 `App.jsx` 中三个统计值都由 `posts` 在渲染时计算：

```jsx
const totalCount = posts.length;
const techCount = posts.filter(post => post.category === "技术").length;
const essayCount = posts.filter(post => post.category === "随笔").length;
```

### 4.4 修改后的运行时行为

- 发布或删除文章后，文章总数和分类数量自动随之更新，不需要额外调用 `setTotal`。
- 不会出现 `posts` 已变化但 `total` 仍为旧值的中间状态。
- 少了一个 state 和一个 Effect，组件逻辑更简单。

### 4.5 补充：selector 精确订阅

AI 对照项目 `../lab2-blog-ai/src/App.jsx` 中使用了整店订阅：

```jsx
const { posts, remove } = usePostStore(); // 订阅整个 store
```

主项目改为按字段订阅：

```jsx
const posts = usePostStore(state => state.posts);        // App.jsx
const publish = usePostStore(state => state.publish);    // PostForm.jsx
const remove = usePostStore(state => state.remove);      // PostItem.jsx
```

修改后，组件只在自己的订阅字段变化时重渲染；表单输入等与文章列表无关的更新不会让文章列表组件跟着重渲染。对应指导书自查项“selector 精确订阅：只订阅用到的字段”。

## 七、检查点 5：AI 使用声明与审查留痕

### 7.1 AI 原始状态

AI 对照项目 `lab2-blog-ai` 的 `README.md` 仍是 Vite 默认模板，没有 AI 使用声明；项目根目录也没有 `ai-reviews.md`，无法说明哪些代码由 AI 生成、哪些经过人工修改、修改依据是什么。

### 7.2 修改前后对比

```diff
+ # ai-reviews.md
+ ## 一、AI 使用声明
+ - 任务 6 的 AI 对照项目为 lab2-blog-ai
+ - 业务代码与文档的 AI 使用边界
+ - 所有运行结果均经本机复现
+ ## 二、审查方法
+ ## 三～七、五检查点与补充检查
+   - AI 原文 / 违反规则 / 修改前后 diff / 运行行为
```

最终文件即本文件。AI 对照项目保留在 `lab2-blog-ai`，主项目保留修正后的实现，二者可以对照查看。

### 7.3 修改后的运行时行为

- 审查记录可复查：每个问题都能定位到原始片段、修改后代码和运行现象。
- AI 生成代码不再以“直接复制”的方式进入主项目；主项目中的关键代码均经过本地运行。

## 八、补充检查点 6：乐观更新临时对象与缓存兜底

### 8.1 AI 原始问题片段

AI 首版乐观更新直接插入原始 `post`，没有临时 id，且没有对 `old` 做兜底：

```jsx
onMutate: async (post) => {
  await qc.cancelQueries({ queryKey: ["posts"] });
  const prev = qc.getQueryData(["posts"]);
  qc.setQueryData(["posts"], old => [...old, post]); // ❌ old 可能 undefined；post 无 id
  return { prev };
},
```

AI 对照项目 `../lab2-blog-ai/src/RemotePosts.jsx` 的最终版本已经加入 `old ?? []`，但乐观插入对象仍然没有 `id`：

```jsx
qc.setQueryData(["posts"], old => [...(old ?? []), post]);
```

列表中 `data.map(p => <div key={p.id}>...)` 的 `key` 会变成 `undefined`，触发 React key 警告。

### 8.2 违反的规则

- React 列表规则：列表项必须有稳定、唯一的 `key`；缺少 key 或 key 为 `undefined` 会导致节点识别错误。
- 防御性编程：缓存快照可能是 `undefined`，直接展开会抛出类型错误。

### 8.3 修改前后对比

```diff
 onMutate: async (post) => {
   await qc.cancelQueries({ queryKey: ["posts"] });
   const prev = qc.getQueryData(["posts"]);
-  qc.setQueryData(["posts"], old => [...old, post]);
+  const tempPost = { ...post, id: "temp_" + Date.now() };
+  qc.setQueryData(["posts"], old => [tempPost, ...(old ?? [])]);
   return { prev };
 },
 onError: (_e, _t, ctx) => qc.setQueryData(["posts"], ctx.prev),
 onSettled: () => qc.invalidateQueries({ queryKey: ["posts"] }),
```

主项目最终实现见 `src/RemotePosts.jsx`。

### 8.4 修改后的运行时行为

- 点击“新增文章”后，新文章先以 `temp_时间戳` 的 id 出现在列表顶部，React 不再报 key 为 `undefined` 的警告。
- `onMutate` 返回旧缓存，请求失败时 `onError` 可以正确回滚；`onSettled` 重新拉取后，临时 id 被服务端/mock 返回的真实 id 替换。
- 线上测试截图（`screenshots/任务5_服务端列表与乐观更新.png`）中可以看到，点击后临时项 “测试新增文章 | 技术” 已经出现在列表首位。

## 九、审查结论

| 检查点 | AI 首版问题 | 是否修改 | 修改后结果 |
| --- | --- | --- | --- |
| 1 组件职责 | 表单/列表/详情/过滤集中在一个 400+ 行 App | 是 | 拆分为 7 个职责单一的组件 |
| 2 Hook 调用顺序 | 存在把 useState 写进 if 的写法 | 是 | 所有 Hook 移到组件顶层 |
| 3 依赖数组 | 缺 count 依赖、定时器不清理 | 是 | 补全依赖、清理定时器、函数式更新 |
| 4 状态最小化 | total 等派生值单独设 state | 是 | 渲染时由 posts 计算 |
| 5 AI 留痕 | 无 AI 使用声明和审查文件 | 是 | 新增本文件，记录三件套 |
| 6 乐观更新 key | 临时对象缺 id，旧缓存可能 undefined | 是 | 临时 id + `old ?? []` 兜底 |
| 7 selector 订阅 | 使用整个 store | 是 | 改为按字段 selector 订阅 |

### 复核结果

- `pnpm build`：主项目构建通过，产出 `dist` 静态文件。
- `pnpm lint`：当前还剩 1 项未使用变量提示（`src/App.jsx` 中的 `initialPosts` 未使用），不影响构建和运行，属于提交前的清理项；建议删除该变量或把它接入初始数据逻辑。
- 任务 1～5 的运行结果与截图已对照实验报告，页面可正常渲染和交互；两个线上部署地址均可访问。

### 遗留与说明

- `useLocalStorage.js` 是任务 4 学习阶段的自定义 Hook；任务 5 迁移到 Zustand persist 后，主页面不再使用它，但文件保留作为训练记录。
- AI 首版代码中的问题片段是开发过程中的真实对照材料，最终提交代码不保留这些问题；表中“是否修改”均以当前主项目为准。
