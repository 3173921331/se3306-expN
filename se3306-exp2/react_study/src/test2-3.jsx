import { useState } from "react";
// 1 计数器：点一次加1
function Count() {
  const [count, setCount] = useState(0);

  function HandleClick() {
    setCount(count + 1);
  }
  return (
    <>
    <h3>1.计数器</h3>
    <button onClick={HandleClick}>目前计数：{count}</button>
    </>
  )
}
// 2 受控输入：input输入什么，p就显示什么
function InputAndPrint() {
  const [text, setText] = useState("");

  function Input(e) {
    setText(e.target.value);
  }
  return (
    <>
    <h3>2.受控输入</h3>
      <input value={text} onChange={Input}></input>
      <p>你输入：{text}</p>
    </>
  )
}
// 3 开关：按钮切换 开/关
function OnOrOff() {
  const [isOn, setIsOn] = useState(false);

  function Switch() {
    setIsOn(!isOn);
  }
  return (
    <>
    <h3>3.开关</h3>
    <button onClick={Switch}>{isOn ? "开" : "关"}</button>
    </>
  )
}
// 4 数组增删改：列表能加一项、删一项、改一项，全用新数组
function Array() {
  const [list, setList] = useState([
    { id: 1, name: "A" },
    { id: 2, name: "B" },
  ])
  function AddItem() {
    const newId = Math.max(...list.map(i => i.id), 0) + 1;
    setList([...list, { id: newId, name: "新项" }]);
  }
  function DelItem(id) {
    setList(list.filter(item => item.id != id));
  }
  function EditItem(id) {
    setList(list.map(item => {
      if (item.id === id) {
        return { ...item, name: item.name + "（已改）" };
      }
      return item;
    }));
  }
  return (
    <>
    <h3>4.列表增删改</h3>
      <button onClick={AddItem}>新增</button>
      {list.map(item => (
        <div key={item.id}>
          {item.name}
          <button onClick={() => EditItem(item.id)}>修改</button>
          <button onClick={() => DelItem(item.id)}>删除</button>
        </div>
      ))}
    </>
  )
}

export default function App(){
  return (
    <div>
      <Count />
      <InputAndPrint />
      <OnOrOff />
      <Array />
    </div>
  );
}