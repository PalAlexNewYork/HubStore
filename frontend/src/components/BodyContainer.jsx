import React, { useState, useEffect } from "react";
import * as productsServiceManager from "../services/productsService";
import { API_BASE_URL } from "../services/apiClient";
import { FontAwesomeIcon } from "@fortawesome/react-fontawesome";
import { faBasketShopping } from "@fortawesome/free-solid-svg-icons";
import "../components/css/BodyContainer.css";

const BodyContainer = ({ selectedSubCategory, searchQuery, onAddToCart }) => {
  const {
    products,
    productCount,
    currentPage,
    totalPages,
    pageSize,
    changePage,
    changePageSize,
  } = productsServiceManager.useProducts(selectedSubCategory, searchQuery);
  console.log(selectedSubCategory);
  console.log(searchQuery);

  const pathImg = API_BASE_URL.replace("/api", "");

  return (
    <div className="catalog-wrapper">
      {/* Сетка товаров */}
      <div className="products-container">
        {products.map((p) => (
          // 1. ИСПРАВЛЕНО: Добавлен обязательный уникальный key
          <div className="product-card" key={p.id}>
            <div>
              <img
                src={
                  p.imageUrls && p.imageUrls[0]
                    ? `${pathImg}/${p.imageUrls[0]}`
                    : `${pathImg}/images/noImage.jpeg`
                }
                alt={p.name}
              />
              {/* 2. ИСПРАВЛЕНО: Заменен невалидный атрибут на className */}
              <h3 className="product-title">{p.name}</h3>
              <p className="product-desc">{p.description}</p>
            </div>
            <div className="product-price">{p.price} рублей</div>
            <div className="product-stock">
              В наличии: {p.stockQuantity} шт.
            </div>
            <div className="product-basket">
              <button
                className="prd-btn"
                disabled={p.stockQuantity <= 0}
                onClick={() => onAddToCart(p)}
              >
                <FontAwesomeIcon
                  icon={faBasketShopping}
                  style={{ marginRight: `8px` }}
                />
                {p.stockQuantity > 0 ? "В корзину" : "Нет в наличии"}
              </button>
            </div>
          </div>
        ))}
      </div>

      {/* КОРРЕКТНОЕ МЕСТО ДЛЯ ПАГИНАЦИИ (Строго под сеткой товаров) */}
      {totalPages > 1 && (
        <div className="pagination-panel">
          <div className="page-size-selector">
            <label
              style={{ marginRight: "8px", fontSize: "0.9rem", color: "#555" }}
            >
              Показывать по:
            </label>
            <select
              className="selectPagesCount"
              value={pageSize}
              onChange={(e) => changePageSize(parseInt(e.target.value, 10))}
            >
              <option value={4}>4</option>
              <option value={8}>8</option>
              <option value={12}>12</option>
              <option value={16}>16</option>
              <option value={20}>20</option>
            </select>
          </div>

          <button
            className="pag-btn"
            onClick={() => changePage(currentPage - 1)}
            disabled={currentPage === 1}
            style={{
              padding: "6px 12px",
              cursor: currentPage === 1 ? "not-allowed" : "pointer",
            }}
          >
            Предыдущая
          </button>

          {/* Информация о странице */}
          <span
            className="pag-info"
            style={{
              fontWeight: "bold",
              minWidth: "120px",
              textAlign: "center",
            }}
          >
            Страница {currentPage} из {totalPages}
          </span>

          {/* Кнопка Следующая */}
          <button
            className="pag-btn"
            onClick={() => changePage(currentPage + 1)}
            disabled={currentPage === totalPages}
            style={{
              padding: "8px 16px",
              cursor: currentPage === totalPages ? "not-allowed" : "pointer",
            }}
          >
            Следующая
          </button>
        </div>
      )}
    </div>
  );
};
export default BodyContainer;
