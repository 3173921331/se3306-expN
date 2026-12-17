// src/useLocalStorage.js 完整代码
import { useState, useEffect } from "react";

function useLocalStorage(key, initial) {
    const [value, setValue] = useState(() => {
    const saved = localStorage.getItem(key);
    return saved === null ? initial : JSON.parse(saved);  // 惰性读 + JSON还原
    });
    useEffect(() => {
        localStorage.setItem(key, JSON.stringify(value));     // 值变了JSON写入
    }, [key, value]);
    return [value, setValue];                               // 跟useState一样
}
export default useLocalStorage;