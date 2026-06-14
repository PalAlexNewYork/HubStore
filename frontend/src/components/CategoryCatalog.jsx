import { useState, useRef, useEffect } from "react";
import "./css/CategoryCatalog.css";

function CategoryCatalog({ categories, selectedSub, onSelectSub }) {
  const [isOpenDropdown, setIsOpenDropdown] = useState(false); // Открыт ли весь каталог
  const [activeCategory, setActiveCategory] = useState(null); // Какая основная категория выбрана для показа подкатегорий
  const catalogRef = useRef(null);

  // Закрываем меню, если кликнули в любое другое место экрана (вне каталога)
  useEffect(() => {
    const handleClickOutside = (event) => {
      if (catalogRef.current && !catalogRef.current.contains(event.target)) {
        setIsOpenDropdown(false);
        setActiveCategory(null);
      }
    };
    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, []);

  const handleSubSelect = (subId) => {
    onSelectSub(subId);
    setIsOpenDropdown(false); // Закрываем каталог после выбора подкатегории
    setActiveCategory(null);
  };

  return (
    <div className="catalog-wrapper" ref={catalogRef}>
      {/* Главная кнопка-триггер, которую можно вставить в Шапку или Сайдбар */}
      <button
        className={`catalog-trigger-btn ${isOpenDropdown ? "active" : ""}`}
        onClick={() => setIsOpenDropdown(!isOpenDropdown)}
      >
        ☰ Каталог товаров
      </button>

      {/* Двухуровневое выпадающее окно */}
      {isOpenDropdown && (
        <div className="catalog-dropdown-container">
          {/* ЛЕВАЯ ПАНЕЛЬ: Основные категории */}
          <div className="catalog-main-categories">
            <button
              className={`catalog-main-btn ${selectedSub === null ? "current" : ""}`}
              onClick={() => handleSubSelect(null)}
            >
              🌐 Все товары
            </button>

            {categories.map((cat) => (
              <button
                key={cat.id}
                className={`catalog-main-btn ${activeCategory?.id === cat.id ? "focused" : ""}`}
                onMouseEnter={() => setActiveCategory(cat)} // Показываем подкатегории при наведении
                onClick={() => setActiveCategory(cat)} // Или при клике (для мобильных)
              >
                <span>📦 {cat.name}</span>
                {cat.subCategories?.length > 0 && (
                  <span className="arrow-right">▶</span>
                )}
              </button>
            ))}
          </div>

          {/* ПРАВАЯ ПАНЕЛЬ: Подкатегории со скроллом */}
          {activeCategory && (
            <div className="catalog-sub-categories">
              <h4 className="sub-panel-title">{activeCategory.name}</h4>

              {activeCategory.subCategories?.length > 0 ? (
                <div className="sub-scroll-box">
                  {activeCategory.subCategories.map((sub) => (
                    <button
                      key={sub.id}
                      className={`catalog-sub-btn ${selectedSub === sub.id ? "current-sub" : ""}`}
                      onClick={() => handleSubSelect(sub.id)}
                    >
                      🔹 {sub.name}
                    </button>
                  ))}
                </div>
              ) : (
                <div className="catalog-empty-text">
                  В этой категории пока нет подразделов
                </div>
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}

export default CategoryCatalog;
