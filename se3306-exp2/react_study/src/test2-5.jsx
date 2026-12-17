import { useState, useEffect } from "react";

// 实验组件
function EffectDemo() {
  const [count, setCount] = useState(0);

  // 写法3：依赖 [count] → 挂载 + count变化时执行
  useEffect(() => {
    console.log("【依赖count】useEffect执行，count =", count);
    document.title = `当前计数：${count}`;
  }, [count]);


  useEffect(() => {
    const timer = setInterval(() => {
      // 函数式更新，避开闭包陷阱
      setCount(prev => prev + 1);
    }, 1000);

    // 卸载清理函数：注释掉这行即可复现报错
    return () => clearInterval(timer);
  }, []);


  // ========== 实验4：闭包陷阱 ==========
  // 陷阱版：快速连点3次，2秒后打印的都是点击时的旧值
  const trapClick = () => {
    setTimeout(() => {
      console.log("闭包陷阱打印count：", count);
    }, 2000);
  };

  // 修复版：函数式更新拿到最新状态
  const fixClick = () => {
    setCount(prev => {
      console.log("函数式更新拿到最新值：", prev);
      return prev + 1;
    });
  };


  return (
    <div style={{ padding: 20 }}>
      <h3>当前计数：{count}</h3>
      <button onClick={() => setCount(count + 1)}>手动+1</button>
      <br /><br />
      <button onClick={trapClick}>闭包陷阱测试（2s后打印）</button>
      <button onClick={fixClick}>函数式更新修复</button>
    </div>
  );
}

// 外层控制组件，用来测试卸载
export default function App() {
  const [show, setShow] = useState(true);
  return (
    <div>
      <button onClick={() => setShow(!show)}>
        {show ? "卸载组件" : "挂载组件"}
      </button>
      {show && <EffectDemo />}
    </div>
  );
}
