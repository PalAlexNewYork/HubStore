export default function Sidebar({ categories, selectedSub, onSelectSub }) {
  return (
    <aside className="sidebar">
      <h3>Каталог товаров</h3>
      <button
        className={`category-btn ${selectedSub === null ? "active" : ""}`}
        onClick={() => onSelectSub(null)}
      >
        🔥 Все категории
      </button>
      {categories.map((cat) => (
        <div key={cat.id} className="category-block">
          <div className="root-category">{cat.name}</div>
          <div className="subcategory-list">
            {cat.subCategories?.map((sub) => (
              <div
                key={sub.id}
                className={`sub-category ${selectedSub === sub.id ? "active" : ""}`}
                onClick={() => onSelectSub(sub.id)}
              >
                — {sub.name}
              </div>
            ))}
          </div>
        </div>
      ))}
    </aside>
  );
}
