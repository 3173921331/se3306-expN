export default function CategoryFilter({ currentCategory, onChange }) {
  return (
    <div className="filter-area">
      <span>分类筛选：</span>
      {["全部","技术","随笔","生活"].map(cat=>(
        <button
          key={cat}
          onClick={()=>onChange(cat)}
          className={currentCategory === cat ? "active" : ""}
        >
          {cat}
        </button>
      ))}
    </div>
  )
}
