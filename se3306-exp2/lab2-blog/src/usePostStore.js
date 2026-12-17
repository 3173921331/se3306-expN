// src/usePostStore.js
import { create } from "zustand";
import { persist } from "zustand/middleware";
const usePostStore = create(persist((set) => ({
  posts: [],
  publish: (post) => set(s => ({ posts: [{ ...post, id: crypto.randomUUID(), publishedAt: new Date().toISOString() }, ...s.posts] })),
  update: (id, patch) => set(s => ({ posts: s.posts.map(p => p.id === id ? { ...p, ...patch } : p) })),
  remove: (id) => set(s => ({ posts: s.posts.filter(p => p.id !== id) })),
}), { name: "posts" }));   // persist：自动存 localStorage

export default usePostStore;