// CategoryFilter.jsx
export default function CategoryFilter({ currentCategory, onChangeCategory }) {
    return (
        <div style={{ margin: "10px 0" }}>
            <span>分类筛选：</span>
            <button onClick={() => onChangeCategory("全部")} style={{ margin: "0 4px" }}>全部</button>
            <button onClick={() => onChangeCategory("技术")} style={{ margin: "0 4px" }}>技术</button>
            <button onClick={() => onChangeCategory("随笔")} style={{ margin: "0 4px" }}>随笔</button>
            <p>当前筛选：{currentCategory}</p>
        </div>
    )
}