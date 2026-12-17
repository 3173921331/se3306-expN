import { useState, useEffect } from "react";

function useWindowSize() {
  const [size, setSize] = useState({
    width: window.innerWidth,
    height: window.innerHeight,
  });

  useEffect(() => {
    function handleResize() {
      setSize({
        width: window.innerWidth,
        height: window.innerHeight,
      });
    }
    window.addEventListener("resize", handleResize);
    // 清理：卸载时移除监听
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  return size;
}

// 使用示例
export default function Demo() {
  const { width, height } = useWindowSize();
  return (
    <div>
      窗口宽：{width}，窗口高：{height}
    </div>
  );
}
