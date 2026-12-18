// app/posts/layout.tsx
export default function PostsLayout({ children }: { children: React.ReactNode }) {
  return <section className="border-l-4 pl-4">{children}</section>;
}