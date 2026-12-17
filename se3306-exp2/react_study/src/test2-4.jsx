import { useState } from "react";

export default function KeyDemo() {
  const [list, setList] = useState([
    { id: 1, text: "第一项" },
    { id: 2, text: "第二项" },
    { id: 3, text: "第三项" },
  ]);

  // 删除第一项
  const delFirst = () => {
    setList(list.slice(1));
  };

  // 修改对应下标的内容
  const handleChange = (index, value) => {
    const newList = [...list];
    newList[index].text = value;
    setList(newList);
  };

  return (
    <div>
      <button onClick={delFirst}>删除第一项</button>
      {list.map((item, index) => (
        <div key={index}>
          <span>index{index}：</span>
          <input
            value={item.text}
            onChange={(e) => handleChange(index, e.target.value)}
          />
        </div>
      ))}
    </div>
  );
}




// import { useState } from "react";

// export default function KeyDemo() {
//   const [list, setList] = useState([
//     { id: 1, text: "第一项" },
//     { id: 2, text: "第二项" },
//     { id: 3, text: "第三项" },
//   ]);

//   const delFirst = () => {
//     setList(list.slice(1));
//   };

//   // 按 id 匹配修改，不依赖下标
//   const handleChange = (id, value) => {
//     setList(list.map(item => 
//       item.id === id ? { ...item, text: value } : item
//     ));
//   };

//   return (
//     <div>
//       <button onClick={delFirst}>删除第一项</button>
//       {list.map((item) => (
//         <div key={item.id}>
//           <span>id{item.id}：</span>
//           <input
//             value={item.text}
//             onChange={(e) => handleChange(item.id, e.target.value)}
//           />
//         </div>
//       ))}
//     </div>
//   );
// }
