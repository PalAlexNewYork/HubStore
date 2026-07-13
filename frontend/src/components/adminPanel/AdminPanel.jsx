import { useState } from "react";
import CategoryManager from "./CategoryManager";
import UserManager from "./UserManager";
import ProductManager from "./ProductManager";
import * as usersService from "../../services/usersService";
import * as productsService from "../../services/productsService";
import "../css/AdminPanel.css";

export default function AdminPanel({ categories, token, onProductAdded }) {
  const [currentTab, setCurrentTab] = useState("dashboard");
  const { usersCount } = usersService.useUsersWorks();
  const { productCount, products } = productsService.useProducts();

  // 1. Количество главных категорий
  const mainCategoriesCount = categories?.length || 0;
  // 2. Количество подкатегорий
  const subCategoriesCount =
    categories?.reduce((sum, category) => {
      return sum + (category.subCategories?.length || 0);
    }, 0) || 0;

  const adminLinks = [
    {
      id: 1,
      title: "Товары",
      slug: "products", // Добавили slug для переключения вкладки
      desc: "Управление каталогом и остатками",
      count: `${productCount} - товаров`,
      icon: "📦",
      badgeClass: "badge-blue",
    },
    {
      id: 2,
      title: "Категории",
      slug: "categories", // Добавили slug
      desc: "Редактирование категорий меню",
      count: `${mainCategoriesCount + subCategoriesCount || 0} групп`,
      icon: "📁",
      badgeClass: "badge-purple",
    },
    {
      id: 3,
      title: "Заказы",
      slug: "orders",
      desc: "Просмотр и обработка покупок",
      count: "+8 новых",
      icon: "🛒",
      badgeClass: "badge-orange",
    },
    {
      id: 4,
      title: "Пользователи",
      slug: "users",
      desc: "Управление правами доступа",
      count: `${usersCount} польз.`,
      icon: "👥",
      badgeClass: "badge-green",
    },
  ];

  return (
    <div className="admin-container">
      <div className="admin-header">
        <div className="admin-header-left">
          {currentTab !== "dashboard" ? (
            <button
              onClick={() => setCurrentTab("dashboard")}
              className="admin-back-btn"
            >
              ← Назад
            </button>
          ) : (
            <span className="admin-icon-shield" style={{ marginRight: "12px" }}>
              🛡️
            </span>
          )}
          <div>
            <h3 className="admin-title">Панель администратора</h3>
            <p className="admin-subtitle">
              {currentTab === "dashboard"
                ? "Управление магазином HubStore"
                : `Раздел: ${currentTab}`}
            </p>
          </div>
        </div>
        <span className="admin-status-badge">Режим редактирования</span>
      </div>
      {/* 1. Главный дашборд */}
      {currentTab === "dashboard" && (
        <div className="admin-grid">
          {adminLinks.map((link) => (
            <div
              key={link.id}
              className="admin-card"
              onClick={() => setCurrentTab(link.slug)}
            >
              <div className="card-header">
                <span className="card-icon">{link.icon}</span>
                <span className={`card-badge ${link.badgeClass}`}>
                  {link.count}
                </span>
              </div>
              <h4 className="card-title">{link.title}</h4>
              <p className="card-desc">{link.desc}</p>
              <div className="card-footer">
                <span>Управление</span>
                <span className="card-arrow">→</span>
              </div>
            </div>
          ))}
        </div>
      )}

      {/* 2. Менеджер категорий */}
      {currentTab === "categories" && (
        <CategoryManager onBack={() => setCurrentTab("dashboard")} />
      )}

      {/* 2. Менеджер пользователей */}
      {currentTab === "users" && <UserManager></UserManager>}

      {/* 2. Менеджер для работы с товарами */}
      {currentTab === "products" && <ProductManager></ProductManager>}

      {/* 3. Заглушка для остальных вкладок */}
      {currentTab !== "dashboard" &&
        currentTab !== "categories" &&
        currentTab !== "users" &&
        currentTab !== "products" && (
          <div class="admin-back-btn">
            <p style={{ color: "#6b7280", fontWeight: "500" }}>
              Этот контейнер управления находится в разработке.
            </p>
          </div>
        )}
    </div>
  );
}
