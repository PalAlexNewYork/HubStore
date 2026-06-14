import React, { useState, useEffect } from "react";
import "../css/CategoryManager.css";
import * as categoriesServiceModul from "../../services/categoriesService";

export default function CategoryManager({ onBack }) {
  // Храним ID раскрытых категорий (может быть раскрыто несколько сразу)
  const [expandedCategories, setExpandedCategories] = useState({});
  // Состояния для форм создания/редактирования
  const [categoryName, setCategoryName] = useState("");
  const [subCategoryName, setSubCategoryName] = useState("");
  const [selectedParentIds, setSelectedParentIds] = useState([]);
  // Режим редактирования (null если создаем, {id, name} если редактируем)
  const [editingItem, setEditingItem] = useState(null);
  //загрузка актуальных категорий
  const {
    categories,
    setCategories,
    addCategory,
    addSubCategory,
    updateCategoryName,
  } = categoriesServiceModul.useCategories();

  // Переключатель сворачивания/разворачивания строки
  const toggleCategory = (id) => {
    setExpandedCategories((prev) => ({
      ...prev,
      [id]: !prev[id],
    }));
  };

  const handleMainCategory = async (e) => {
    e.preventDefault();
    if (!categoryName.trim()) return;

    if (editingItem) {
      const success = await updateCategoryName(
        editingItem.id,
        categoryName,
        editingItem.isSub,
        selectedParentIds,
      );
      if (success) {
        setCategoryName("");
        setSelectedParentIds([]);
        setEditingItem(null);
        console.log("Название успешно изменено!");
      }
    } else {
      const success = await addCategory(categoryName);
      if (success) {
        setCategoryName("");
        console.log("-> Главная категория успешно добавлена!");
      }
    }
  };

  const handleSubCategory = async (e) => {
    e.preventDefault();
    if (!subCategoryName.trim() || selectedParentIds.length === 0) {
      console.warn("Заполните поле подкатегории и выберите главную категорию!");
      return;
    }
    if (editingItem && editingItem.isSub) {
      const success = await updateCategoryName(
        editingItem.id,
        subCategoryName,
        true,
        selectedParentIds,
      );
      if (success) {
        setSubCategoryName("");
        setSelectedParentIds([]); // Очищаем массив выбора в селекте
        setEditingItem(null);
        console.log("-> Подкатегория успешно добавлена!");
      }
    } else {
      console.log(
        "-> Отправка подкатегории:",
        subCategoryName,
        "для родителей с ID:",
        selectedParentIds,
      );
      const success = await addSubCategory(selectedParentIds, subCategoryName);
      if (success) {
        setSubCategoryName("");
        setSelectedParentIds([]);
        console.log("-> Подкатегория успешно добавлена!");
      }
    }
  };

  return (
    <div className="category-manager-layout">
      {/* ЛЕВАЯ КОЛОНКА: Формы создания и изменения */}
      <div className="category-form-section">
        <div className="admin-inner-card">
          <h4 className="form-section-title">
            {editingItem ? "✏️ Редактирование" : "✨ Создание элементов"}
          </h4>

          {/* Форма 1: Создание / Изменение Главной категории */}
          {(!editingItem || !editingItem.isSub) && (
            <form className="admin-panel-form" onSubmit={handleMainCategory}>
              <label className="form-label">
                {editingItem
                  ? "Изменить название категории"
                  : "Новая главная категория"}
              </label>
              <div className="form-row">
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Например, Обувь"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                />
                <button type="submit" className="admin-btn btn-primary">
                  {editingItem ? "Сохранить" : "Добавить"}
                </button>
              </div>
              {editingItem && (
                <button
                  type="button"
                  className="admin-link-btn"
                  onClick={() => {
                    setEditingItem(null);
                    setCategoryName("");
                  }}
                >
                  Отмена редактирования
                </button>
              )}
            </form>
          )}

          {/* Форма 2: Создание подкатегории (скрываем при редактировании главной) */}
          {(!editingItem || editingItem.isSub) && (
            <form
              className="admin-panel-form"
              style={{ marginTop: "24px" }}
              onSubmit={handleSubCategory}
            >
              <label className="form-label">Новая подкатегория</label>
              <label className="form-label">Родительские категории</label>
              <div className="admin-checkbox-list">
                {categories.map((cat) => {
                  const isChecked = selectedParentIds.includes(cat.id);
                  return (
                    <label
                      key={cat.id}
                      className={`checkbox-item ${isChecked ? "is-checked" : ""}`}
                    >
                      <input
                        type="checkbox"
                        className="admin-checkbox"
                        checked={isChecked}
                        onChange={(e) => {
                          if (e.target.checked) {
                            setSelectedParentIds([
                              ...selectedParentIds,
                              cat.id,
                            ]);
                          } else {
                            setSelectedParentIds(
                              selectedParentIds.filter((id) => id !== cat.id),
                            );
                          }
                        }}
                      />
                      <span className="checkbox-text">{cat.name}</span>
                    </label>
                  );
                })}
              </div>

              <div className="form-row" style={{ marginTop: "10px" }}>
                <input
                  type="text"
                  className="admin-input"
                  placeholder="Например, Кроссовки"
                  value={subCategoryName}
                  onChange={(e) => setSubCategoryName(e.target.value)}
                />
                <button type="submit" className="admin-btn btn-secondary">
                  {editingItem ? "Coхранить" : "Добавить"}
                </button>
              </div>
            </form>
          )}
        </div>
      </div>

      {/* ПРАВАЯ КОЛОНКА: Таблица категорий с раскрывающимися списками */}
      <div className="category-table-section">
        <div className="admin-inner-card">
          <h4 className="form-section-title">Существующие категории</h4>

          <div className="admin-table-wrapper">
            <table className="admin-table">
              <thead>
                <tr>
                  <th width="60">ID</th>
                  <th>Название категории / подкатегории</th>
                  <th width="120" style={{ textAlign: "center" }}>
                    Подгруппы
                  </th>
                  <th width="120" style={{ textAlign: "right" }}>
                    Действия
                  </th>
                </tr>
              </thead>
              <tbody>
                {categories.map((category) => {
                  const isExpanded = !!expandedCategories[category.id];
                  return (
                    <React.Fragment key={category.id}>
                      {/* Строка главной категории */}
                      <tr
                        className={`row-main-category ${isExpanded ? "is-expanded" : ""}`}
                        onClick={() => toggleCategory(category.id)}
                      >
                        <td>{category.id}</td>
                        <td className="cell-name">
                          <span className="table-arrow-icon">
                            {isExpanded ? "▼" : "▶"}
                          </span>
                          <span className="folder-icon">📁</span>
                          <strong>{category.name}</strong>
                        </td>
                        <td style={{ textAlign: "center" }}>
                          <span className="table-count-badge">
                            {category.subCategories?.length || 0}
                          </span>
                        </td>
                        <td
                          style={{ textAlign: "right" }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <div className="table-actions">
                            <button
                              className="action-btn edit"
                              onClick={() => {
                                setEditingItem({
                                  id: category.id,
                                  isSub: false,
                                });
                                setCategoryName(category.name);
                              }}
                            >
                              ✏️
                            </button>
                          </div>
                        </td>
                      </tr>

                      {/* Вложенные строки подкатегорий (появляются при раскрытии) */}
                      {isExpanded &&
                        category.subCategories?.map((sub) => (
                          <tr key={sub.id} className="row-subcategory">
                            <td>{sub.id}</td>
                            <td
                              className="cell-name"
                              style={{ paddingLeft: "40px" }}
                            >
                              <span className="sub-icon">🔹</span>
                              {sub.name}
                            </td>
                            <td></td>
                            <td style={{ textAlign: "right" }}>
                              <div className="table-actions">
                                <button
                                  className="action-btn edit"
                                  onClick={() => {
                                    const currentParentIds = categories
                                      .filter((cat) =>
                                        (
                                          cat.categories ||
                                          cat.subCategories ||
                                          []
                                        ).some((s) => s.id === sub.id),
                                      )
                                      .map((cat) => cat.id);
                                    setEditingItem({ id: sub.id, isSub: true });
                                    setSubCategoryName(sub.name);
                                    setSelectedParentIds(currentParentIds);
                                  }}
                                >
                                  ✏️
                                </button>
                              </div>
                            </td>
                          </tr>
                        ))}
                    </React.Fragment>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  );
}
